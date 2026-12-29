import {size,studio,materialId,transform,grain,grainSize,horizon} from './preortho-light.js?v=6';
import {previewFaces} from './preortho-mesh.js?v=6';

const {min,max,abs,ceil,floor,sqrt}=Math;
const CH=10;
const roll=v=>v>224?224+(v-224)/(1+(v-224)/39):v;
const mask=grainSize-1;

function project(part,view,p){
  const [a,d,g,b,e,h,c,f,j,tx,ty,tz]=transform(part,view);
  const {cx,cy,zoom}=view;
  const q=part.mesh.points,tone=part.mesh.tone;
  for(let i=0,l=0;i<q.length;i+=7,l+=CH) {
    const x=q[i],y=q[i+1],z=q[i+2],u=q[i+3],v=q[i+4],w=q[i+5];
    p[l]=cx-.5+zoom*(a*x+b*y+c*z+tx);
    p[l+1]=cy-.5-zoom*(d*x+e*y+f*z+ty);
    p[l+2]=g*x+h*y+j*z+tz;
    p[l+3]=a*u+b*v+c*w;p[l+4]=d*u+e*v+f*w;p[l+5]=g*u+h*v+j*w;
    p[l+6]=q[i+6];
    p[l+7]=part.reveal?min(1,max(0,(14.7-z)/5.9)):tone?tone[i/7]:min(1,abs(y)*.123);
    p[l+8]=(x+.69*z+.14*y)*11.8;
    p[l+9]=(y-.41*z-.19*x)*11.8;
  }
}

// A z-buffer and a single visible surface per translucent layer make the
// software path independent of triangle order, even inside a curved shield.
function raster(faces,p,w,h,depth,out,part,base,light,texture,detail) {
  const id=materialId[part.material],alpha=part.alpha??1;
  const offset=(id%4)*size+(id>>2)*4*size*size;
  const K=(size-1)*.5,plastic=id>=5&&id<=10;
  const bump=detail*(id===1?.038:id===2?.029:id===3?.015:id===0?.008:id===4?.011:0);
  const grainGain=detail*(id===1||id===2||id===3?.094:id===0?.031:id===4?.036:id>=11?.064:0);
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
        let nx=t*p[a+3]+u*p[b+3]+v*p[c+3],ny=t*p[a+4]+u*p[b+4]+v*p[c+4];
        const nz=t*p[a+5]+u*p[b+5]+v*p[c+5];
        let grainValue=0;
        if(grainGain){
          const gx=floor(t*p[a+8]+u*p[b+8]+v*p[c+8])&mask;
          const gy=floor(t*p[a+9]+u*p[b+9]+v*p[c+9])&mask;
          const sample=4*(gx+gy*grainSize),s=nz<0?-1:1;
          nx+=s*bump*(texture[sample]-128)/128;
          ny+=s*bump*(texture[sample+1]-128)/128;
          grainValue=(texture[sample+2]-128)/128;
        }
        const L=sqrt(nx*nx+ny*ny+nz*nz+.0000001);
        const inv=(nz<0?-K:K)/sqrt(L*(L+abs(nz)));
        const sxMap=K+nx*inv,syMap=K+ny*inv;
        const ix=floor(sxMap),iy=floor(syMap),fx=sxMap-ix,fy=syMap-iy;
        const m=4*(offset+ix+iy*size*4),n=m+16*size;
        const ao=t*p[a+6]+u*p[b+6]+v*p[c+6];
        const lightness=1.25*min(1.012,.926+.0052*z)*ao*(1+grainGain*grainValue);
        const A=lightness*(1-fx)*(1-fy),B=lightness*fx*(1-fy),
          C=lightness*(1-fx)*fy,D=lightness*fx*fy;
        const spec=.8*(A*light[m+3]+B*light[m+7]+C*light[n+3]+D*light[n+7]);
        let r=A*light[m]+B*light[m+4]+C*light[n]+D*light[n+4]+.966*spec,
          g=A*light[m+1]+B*light[m+5]+C*light[n+1]+D*light[n+5]+spec,
          bl=A*light[m+2]+B*light[m+6]+C*light[n+2]+D*light[n+6]+1.035*spec;
        const k=pos*4;
        const height=t*p[a+7]+u*p[b+7]+v*p[c+7];
        if(id===0){
          const cervical=max(0,1-1.85*height),edge=max(0,(height-.74)/.26);
          const band=edge*edge*(3-2*edge),halo=max(0,1-abs(height-.985)*55);
          r+=7*cervical-10*band+6*halo;
          g+=-5*cervical-3*band+5*halo;
          bl+=-22*cervical+9*band+2*halo;
        }
        const glaze=min(.63,spec*(id===0?.0053:plastic?.0014:.0024));
        r=roll(r);g=roll(g);bl=roll(bl);
        r+=glaze*(255-r);g+=glaze*(255-g);bl+=glaze*(255-bl);
        let opacity=alpha,under=0;
        if(alpha<1) {
          const fresnel=1-abs(nz)/L;
          const coverage=part.reveal?1-part.reveal*height:min(1,alpha*(1+1.93*fresnel*fresnel+(plastic?spec*.0062:0)));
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

// Estimate the angular horizon on both sides of each pixel. Opposite
// slopes cancel. Fade distant blockers smoothly to avoid triangle-shaped
// bands at the edges of highly magnified teeth and cut surfaces.
function occlusion(data,depth,w,h,zoom,fast) {
  const count=fast?4:horizon.length,delta=[],radius=[],distance=[];
  for(let j=0;j<count;j++){
    const [x,y]=horizon[j],u=Math.round(x*zoom),v=Math.round(y*zoom);
    delta.push(u-v*w);radius.push(max(abs(u),abs(v),1));
    distance.push(max(1,Math.hypot(u,v))/zoom);
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,z=depth[i];
    if(z===-Infinity)continue;
    const border=min(x,y,w-1-x,h-1-y);
    let shade=0;
    for(let j=0;j<count;j++){
      const r=radius[j];
      if(border<=r)continue;
      const a=depth[i-delta[j]]-z,b=depth[i+delta[j]]-z;
      const d=distance[j];
      const limit=d*4+4;
      const ha=abs(a)<limit?a/(d+abs(a))*(1-a*a/(limit*limit)):0;
      const hb=abs(b)<limit?b/(d+abs(b))*(1-b*b/(limit*limit)):0;
      shade+=min(1,max(0,ha+hb-.048))*min(1,(border-r)/r);
    }
    const m=i*4,amount=shade*(fast?.089:.05);
    data[m]*=1-.88*amount;data[m+1]*=1-amount;data[m+2]*=1-1.04*amount;
  }
}

export function software(ctx){
  const light=studio(),texture=grain();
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
      raster(view.fast?previewFaces(mesh):mesh.faces,projected,w,h,depth,frame.data,part,base,light,texture,view.fast?0:min(1,view.zoom/16));
    }
    if(!pass)occlusion(frame.data,depth,w,h,view.zoom,view.fast);
    ctx.putImageData(frame,0,0);
  };
}
