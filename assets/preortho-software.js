import {size,studio,materialId,transform} from './preortho-light.js?v=4';
import {previewFaces} from './preortho-mesh.js?v=4';

const {min,max,abs,ceil,floor,sqrt}=Math;
const CH=8;

function project(part,view,p){
  const [a,d,g,b,e,h,c,f,j,tx,ty,tz]=transform(part,view);
  const {cx,cy,zoom}=view;
  const q=part.mesh.points;
  for(let i=0,l=0;i<q.length;i+=7,l+=8) {
    const x=q[i],y=q[i+1],z=q[i+2],u=q[i+3],v=q[i+4],w=q[i+5];
    p[l]=cx-.5+zoom*(a*x+b*y+c*z+tx);
    p[l+1]=cy-.5-zoom*(d*x+e*y+f*z+ty);
    p[l+2]=g*x+h*y+j*z+tz;
    p[l+3]=a*u+b*v+c*w;p[l+4]=d*u+e*v+f*w;p[l+5]=g*u+h*v+j*w;
    p[l+6]=q[i+6];
    p[l+7]=part.reveal?min(1,max(0,(14.7-z)/5.9)):min(1,abs(y)*.123);
  }
}

// A z-buffer and a single visible surface per translucent layer make the
// software path independent of triangle order, even inside a curved shield.
function raster(faces,p,w,h,depth,out,part,base,light) {
  const id=materialId[part.material],alpha=part.alpha??1;
  const offset=(id%4)*size+(id>>2)*4*size*size;
  const K=(size-1)*.5;
  for(let f=0;f<faces.length;f+=3) {
    const a=faces[f]*CH,b=faces[f+1]*CH,c=faces[f+2]*CH;
    const x=p[a],y=p[a+1],bx=p[b],by=p[b+1],cx=p[c],cy=p[c+1];
    const x0=max(0,ceil(min(x,bx,cx))),x1=min(w-1,floor(max(x,bx,cx)));
    const y0=max(0,ceil(min(y,by,cy))),y1=min(h-1,floor(max(y,by,cy)));
    if(x1<x0||y1<y0)continue;
    const dx=bx-x,dy=by-y,ex=cx-x,ey=cy-y,det=dx*ey-dy*ex;
    if(abs(det)<.000001)continue;
    const du=ey/det,dv=-dy/det;
    for(let sy=y0;sy<=y1;sy++){
      let u=((x0-x)*ey-(sy-y)*ex)/det, v=((sy-y)*dx-(x0-x)*dy)/det;
      let pos=sy*w+x0;
      for(let sx=x0;sx<=x1;sx++,pos++,u+=du,v+=dv) {
        const t=1-u-v;
        if(u<-.00001||v<-.00001||t<-.00001)continue;
        const z=t*p[a+2]+u*p[b+2]+v*p[c+2];
        if(z<=depth[pos])continue;
        depth[pos]=z;
        const nx=t*p[a+3]+u*p[b+3]+v*p[c+3],ny=t*p[a+4]+u*p[b+4]+v*p[c+4];
        const nz=t*p[a+5]+u*p[b+5]+v*p[c+5];
        const L=sqrt(nx*nx+ny*ny+nz*nz+.0000001);
        const inv=(nz<0?-K:K)/sqrt(L*(L+abs(nz)));
        const sxMap=K+nx*inv,syMap=K+ny*inv;
        const ix=floor(sxMap),iy=floor(syMap),fx=sxMap-ix,fy=syMap-iy;
        const m=4*(offset+ix+iy*size*4),n=m+16*size;
        const lightness=1.25*min(1.01,.929+.0053*z)*(t*p[a+6]+u*p[b+6]+v*p[c+6]);
        const A=lightness*(1-fx)*(1-fy),B=lightness*fx*(1-fy),
          C=lightness*(1-fx)*fy,D=lightness*fx*fy;
        let r=A*light[m]+B*light[m+4]+C*light[n]+D*light[n+4],
          g=A*light[m+1]+B*light[m+5]+C*light[n+1]+D*light[n+5],
          bl=A*light[m+2]+B*light[m+6]+C*light[n+2]+D*light[n+6];
        const k=pos*4;
        const height=t*p[a+7]+u*p[b+7]+v*p[c+7];
        if(id===0){
          const edge=max(0,height*3.1-2.1);
          r+=6-7*height-10*edge;
          g+=-7+8*height-3*edge;
          bl+=-18+22*height+6*edge;
        }
        let opacity=alpha,under=0;
        if(alpha<1) {
          const fresnel=1-abs(nz)/L;
          const coverage=part.reveal?1-part.reveal*height:min(1,alpha*(1+1.72*fresnel*fresnel));
          under=(1-coverage)*base[k+3]/255;
          opacity=coverage+under;
          under/=max(opacity,.000001);
        }
        out[k]=r+under*(base[k]-r);
        out[k+1]=g+under*(base[k+1]-g);
        out[k+2]=bl+under*(base[k+2]-bl);
        out[k+3]=255*opacity;
      }
    }
  }
}

// Opposed taps subtract a local slope. A broad smooth tooth stays bright,
// while nearby overhangs along the papillae and cusp grooves cast shadows.
function occlusion(data,depth,w,h,zoom,fast) {
  const radius=max(1,Math.round(zoom*.33)),far=max(2,Math.round(zoom*.92));
  const delta=[radius,radius*w,radius*(w-1),radius*(w+1),
    far,far*w,far*(w-1),far*(w+1)];
  const count=fast?4:8;
  for(let y=far;y<h-far;y++)for(let x=far;x<w-far;x++){
    const i=y*w+x,z=depth[i];
    if(z===-Infinity)continue;
    let shade=0;
    for(let j=0;j<count;j++) {
      const left=depth[i-delta[j]]-z,right=depth[i+delta[j]]-z;
      const range=j<4?4:9;
      const a=left>range||left< -range?0:left;
      const b=right>range||right< -range?0:right;
      const d=max(a,b);
      if(d>.05){
        const slope=min(a,b);
        shade+=min(1,max(0,(d+min(0,slope)-.04)*(j<4?3:1.8)))*(1-d/range);
      }
    }
    const m=i*4,amount=1-shade*(fast?.08:.053);
    data[m]*=amount;data[m+1]*=amount;data[m+2]*=amount;
  }
}

export function software(ctx){
  const light=studio();
  let frame,depth,base,projected=new Float32Array(0);
  return function draw(parts,view,w,h) {
    if(!frame||frame.width!==w||frame.height!==h) {
      frame=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
      base=new Uint8ClampedArray(w*h*4);
    }
    depth.fill(-Infinity);
    frame.data.fill(0);
    let pass=0;
    for(const part of parts) {
      const layer=part.alpha<1?(part.reveal?3:part.part==='shield'?2:1):0;
      if(layer>pass){
        if(!pass)occlusion(frame.data,depth,w,h,view.zoom,view.fast);
        base.set(frame.data);
        pass=layer;
      }
      const {mesh}=part;
      const length=mesh.points.length/7*CH;
      if(projected.length<length)projected=new Float32Array(length);
      project(part,view,projected);
      raster(view.fast?previewFaces(mesh):mesh.faces,projected,w,h,depth,frame.data,part,base,light);
    }
    if(!pass)occlusion(frame.data,depth,w,h,view.zoom,view.fast);
    ctx.putImageData(frame,0,0);
  };
}
