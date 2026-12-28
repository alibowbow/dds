import {accelerated} from './preortho-gpu.js?v=4';
import {software} from './preortho-software.js?v=4';
const {min,max,abs,cos,sin}=Math;
export function renderer(canvas) {
  const ctx=canvas.getContext('2d');
  let fallback;
  return function draw(parts,view){
    const {width:w,height:h}=canvas;
    if(accelerated(ctx,parts,view,w,h)){
      if(canvas.dataset.engine!=='webgl2')canvas.dataset.engine='webgl2';
      return;
    }
    if(canvas.dataset&&canvas.dataset.engine!=='cpu')canvas.dataset.engine='cpu';
    fallback??=software(ctx);
    fallback(parts,view,w,h);
  };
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
  const top=lowerOnly?6:roots?28.4:deep?15.7:18.8;
  const bottom=lowerOnly?(roots?-24:-16):archOnly?-13.4:deep?(roots?-33:-24.8):-top;
  const spanX=x1-x0+4, spanY=(top-bottom)*abs(cos(el))+(z1-z0)*abs(sin(el))+3;
  const zoom=min(width/spanX,height/spanY);
  return {az,el,zoom,cx:width/2-.5*zoom*(x0+x1),
    cy:height/2+.5*zoom*((top+bottom)*cos(el)-(z1+z0)*sin(el))};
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
