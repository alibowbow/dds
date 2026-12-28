// Small orthographic triangle renderer for the 3D teaching model. Also works
// on clinic PCs without WebGL. Only repaint when the pose or camera changes.
const {min,max,cos,sin,sqrt,floor,ceil,abs} = Math;
const palette = {
  enamel:[255,251,232,29], gingiva:[240,132,139,55], tongue:[205,92,104,25],
  lip:[222,102,108,39], root:[240,206,155,19],
  active:[17,141,239,102], resin:[20,117,218,124],
  cobalt:[4,104,197,100], slice:[77,199,244,63], bead:[41,163,236,124], accent:[9,166,202,90]
};
const CH = 7;

// Project vertices and shade their surface normals in view space.
function project(part, view, out) {
  const {x=0,y=0,z=0,pitch=0,yaw=0,flip=1,mirror=1,material,mesh:{points}}=part;
  const {az,el,zoom,cx,cy}=view;
  const H=sin(az), C=cos(az), V=sin(el), D=cos(el);
  const tx=C*x-H*(z-12), tz=H*x+C*(z-12), ty=D*y-V*tz, depth=V*y+D*tz;
  const a=cos(yaw-az), b=sin(yaw-az), c=cos(pitch), d=sin(pitch);
  const m00=a*mirror, m01=b*d*flip, m02=b*c;
  const m10=V*b*mirror, m11=(D*c-V*a*d)*flip, m12=-D*d-V*a*c;
  const m20=-D*b*mirror, m21=(V*c+D*a*d)*flip, m22=-V*d+D*a*c;
  const [r,g,bl,gloss]=palette[material];
  const tooth=material==='enamel';
  const glossResin=material==='cobalt'||material==='accent'||material==='bead';
  for(let i=0;i<points.length;i+=7){
    const X=points[i],Y=points[i+1],Z=points[i+2];
    const U=points[i+3],W=points[i+4],T=points[i+5];
    const px=m00*X+m01*Y+m02*Z+tx;
    const py=m10*X+m11*Y+m12*Z+ty;
    const pz=m20*X+m21*Y+m22*Z+depth;
    out[i]=cx+zoom*px; out[i+1]=cy-zoom*py; out[i+2]=pz;
    let nx=m00*U+m01*W+m02*T, ny=m10*U+m11*W+m12*T, nz=m20*U+m21*W+m22*T;
    if(nz<0){nx=-nx;ny=-ny;nz=-nz}
    const key=max(0,-.45*nx+.59*ny+.67*nz);
    const softbox=max(0,-.23*nx+.32*ny+.918*nz);
    const side=max(0,.8*nx+.42*ny+.424*nz);
    const ao=points[i+6]*min(1,.892+.0063*pz);
    const light=(.53+.26*key+.245*nz+.085*side)*ao;
    const sheen=gloss*(softbox**36+.55*side**22)+14*(1-nz)**4;
    if(glossResin){
      const fresnel=(1-nz)**3;
      const shine=(softbox**64*.62+side**42*.5+
        max(0,.91*ny+.415*nz)**26*.38)*gloss;
      // Reflections from a long strip light and a broad overhead softbox.
      const streak=max(0,1-abs(ny-.12+.13*nx)*11)**2*
        max(0,1-abs(nx+.24))**2;
      const band=max(0,1-abs(nx-.34+.08*ny)*7)**2*max(0,1-abs(ny+.24)*1.2);
      const white=shine+61*fresnel+47*streak+29*band;
      const glow=light*(.65+.49*key+.14*ny)+.09*nz;
      out[i+3]=r*glow+white;
      out[i+4]=g*glow+white+14*key+8;
      out[i+5]=bl*(.32+.79*glow)+white*.9;
      out[i+6]=nz;
      continue;
    }
    const ivory=tooth?max(0,1-Y/8):0;
    out[i+3]=r*light+sheen+8*ivory;
    out[i+4]=g*light+sheen+3-6*ivory;
    out[i+5]=bl*light+sheen+11-12*ivory+9*(1-nz);
    out[i+6]=part.reveal?max(0,min(1,(14.7-Z)/5.9)):nz;
  }
}

function raster(faces,p,w,h,zbuf,pixels,alpha,base,reveal) {
  for(let f=0;f<faces.length;f+=3) {
    const a=faces[f]*CH,b=faces[f+1]*CH,c=faces[f+2]*CH;
    const x=p[a],y=p[a+1], bx=p[b],by=p[b+1],cx=p[c],cy=p[c+1];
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
        if(z<=zbuf[pos])continue;
        zbuf[pos]=z;
        const k=pos*4;
        let opacity=alpha, under=0;
        if(alpha<1) {
          const factor=t*p[a+6]+u*p[b+6]+v*p[c+6];
          const coverage=reveal ? 1-reveal*factor : min(1,alpha*(1+1.34*(1-factor)**2));
          under=(1-coverage)*base[k+3]/255;
          opacity=coverage+under;
          under/=opacity;
        }
        for(let j=0;j<3;j++) {
          const color=t*p[a+3+j]+u*p[b+3+j]+v*p[c+3+j];
          pixels[k+j]=under?color*(1-under)+base[k+j]*under:color;
        }
        pixels[k+3]=255*opacity;
      }
    }
  }
}

// Bound the full path, not a single pose. This keeps the two sides of a
// comparison at equal magnification, including while orbiting a cutaway.
const envelope=[[0,-25],[33,-25],[34,-6],[32,2],[28,12],[19,20],[11,24],[0,26]];
export function camera(width,height,az,el,archOnly,cut=false,roots=false,deep=false,lowerOnly=false) {
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const [l,z] of envelope.concat(cut?[[0,36],[14,32]]:[])) {
    for(const x of cut?[-l]:[-l,l]){
      const u=cos(az)*x-sin(az)*z, v=sin(az)*x+cos(az)*z;
      x0=min(x0,u);x1=max(x1,u);z0=min(z0,v);z1=max(z1,v);
    }
  }
  const top=lowerOnly?7:roots?28.4:18.3;
  const bottom=lowerOnly?(roots?-24:-16):archOnly?-13.4:deep?(roots?-33:-25):-top;
  const spanX=x1-x0+4, spanY=(top-bottom)*abs(cos(el))+(z1-z0)*abs(sin(el))+3;
  const zoom=min(width/spanX,height/spanY);
  return {az,el,zoom,cx:width/2-.5*zoom*(x0+x1),
    cy:height/2+.5*zoom*((top+bottom)*cos(el)-(z1+z0)*sin(el))};
}

// A short-range depth pass darkens crevices at the gingival margin, between
// neighbouring crowns and under overhangs before blending transparent parts.
function shadeContact(data,depth,w,h,zoom) {
  const radius=max(1,Math.round(zoom*.42)), far=radius*2;
  const deltas=[-radius,radius,-radius*w,radius*w,-far*(w+1),far*(w+1),-far*(w-1),far*(w-1)];
  for(let y=far;y<h-far;y++)for(let x=far;x<w-far;x++){
    const i=y*w+x, z=depth[i];
    if(z===-Infinity)continue;
    let shade=0;
    for(let j=0;j<8;j++) {
      const d=depth[i+deltas[j]]-z;
      if(d>.19 && d<9) shade+=min(1,d*.95)*(1-d/10);
    }
    const a=1-.057*shade;
    data[4*i]*=a;data[4*i+1]*=a;data[4*i+2]*=a;
  }
}

export function renderer(canvas) {
  const ctx=canvas.getContext('2d');
  let frame, depth, base, projected=new Float32Array(0);
  return function draw(parts,view) {
    const w=canvas.width,h=canvas.height;
    if(!frame||frame.width!==w||frame.height!==h) {
      frame=ctx.createImageData(w,h);
      depth=new Float32Array(w*h);
      base=new Uint8ClampedArray(w*h*4);
    }
    depth.fill(-Infinity);
    frame.data.fill(0);
    let resin=false,shield=false;
    for(const part of parts) {
      if(part.alpha<1&&(!resin||part.part==='shield'&&!shield||part.reveal)){
        if(!resin&&!view.fast)shadeContact(frame.data,depth,w,h,view.zoom);
        base.set(frame.data);
        resin=true;
        if(part.part==='shield')shield=true;
      }
      const {mesh}=part;
      if(projected.length<mesh.points.length)projected=new Float32Array(mesh.points.length);
      project(part,view,projected);
      raster(mesh.faces,projected,w,h,depth,frame.data,part.alpha??1,base,part.reveal);
    }
    if(!resin&&!view.fast)shadeContact(frame.data,depth,w,h,view.zoom);
    ctx.putImageData(frame,0,0);
  };
}

// Frame a detached appliance from its actual silhouette. Use the same fixed
// magnification for posterior comparisons, including when the cheeks move.
export function detailCamera(w,h,az,el,parts,posterior=false,roots=false){
  if(posterior) {
    const v=camera(w,h,az,el,false,false,roots);
    v.zoom=min(w/85,h/((roots?58:40)+24*abs(sin(el))));
    v.cx=w*.5-v.zoom*11*sin(az);
    v.cy=h*.5+v.zoom*11*sin(el)*cos(az);
    return v;
  }
  let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  const a=cos(az),b=sin(az),c=cos(el),d=sin(el);
  for(const {mesh:{points:p}} of parts)for(let i=0;i<p.length;i+=7){
    const z=p[i+2]-12;
    const x=a*p[i]-b*z,y=c*p[i+1]-d*(b*p[i]+a*z);
    x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);
  }
  const zoom=.882*min(w/(x1-x0),h/(y1-y0));
  return {az,el,zoom,cx:w*.5-zoom*.5*(x0+x1),cy:h*.5+zoom*.5*(y0+y1)};
}
