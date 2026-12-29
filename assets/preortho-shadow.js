import {transform} from './preortho-light.js?v=6';
import {previewFaces} from './preortho-mesh.js?v=6';

// Orthographic light-space depth in model units. Neither a viewport crop nor
// a zoom changes the cast shadows. Never feed this mesh to a contact solver.
const {min,max,abs,ceil,floor,round}=Math;
const side=448,scale=4.5,half=side/2,buffer=new Float32Array(side*side);
const taps=[];
for(let i=0;i<20;i++){
  const angle=i*2.399963, radius=.57+.35*i;
  const x=round(Math.cos(angle)*radius),y=round(Math.sin(angle)*radius);
  taps.push({offset:x+y*side,bias:.17+.093*radius});
}
function depthPass(p,faces) {
  for(let t=0;t<faces.length;t+=3) {
    const a=faces[t]*3,b=faces[t+1]*3,c=faces[t+2]*3;
    const x=p[a],y=p[a+1],z=p[a+2];
    const dx=p[b]-x,dy=p[b+1]-y,dz=p[b+2]-z;
    const ex=p[c]-x,ey=p[c+1]-y,ez=p[c+2]-z;
    const x0=max(0,ceil(min(x,p[b],p[c]))),x1=min(side-1,floor(max(x,p[b],p[c])));
    const y0=max(0,ceil(min(y,p[b+1],p[c+1]))),y1=min(side-1,floor(max(y,p[b+1],p[c+1])));
    const det=dx*ey-dy*ex;
    if(x1<x0||y1<y0||abs(det)<.00001)continue;
    const du=ey/det,dv=-dy/det;
    for(let j=y0;j<=y1;j++){
      let u=((x0-x)*ey-(j-y)*ex)/det,v=((j-y)*dx-(x0-x)*dy)/det;
      let k=j*side+x0;
      for(let i=x0;i<=x1;i++,k++,u+=du,v+=dv){
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        buffer[k]=max(buffer[k],z+dz*u+ez*v);
      }
    }
  }
}
function project(part,view){
  const q=part.mesh.points,p=new Float32Array(q.length/7*3);
  const [a,d,g,b,e,h,c,f,j,tx,ty,tz]=transform(part,view);
  for(let i=0,k=0;i<q.length;i+=7,k+=3){
    const x=q[i],y=q[i+1],z=q[i+2];
    const X=a*x+b*y+c*z+tx,Y=d*x+e*y+f*z+ty,Z=g*x+h*y+j*z+tz;
    p[k]=half+scale*(.8*X+.6*Z);
    p[k+1]=half+scale*(.36*X+.8*Y-.48*Z);
    p[k+2]=-.48*X+.6*Y+.64*Z;
  }
  // Let the teeth show through a fitted shell. A detached opaque appliance
  // casts its own shadows between the guide, rim and outer shield.
  if(!(part.alpha<1))depthPass(p,previewFaces(part.mesh));
  return p;
}
function shade(part,p){
  const mesh=part.mesh,points=mesh.points.slice();
  const strength=part.alpha<1?.10:part.part?.37:part.material==='enamel'?.28:.255;
  for(let i=0,k=6;i<p.length;i+=3,k+=7){
    const x=round(p[i]),y=round(p[i+1]),z=p[i+2],pos=x+y*side;
    if(x<8||y<8||x>=side-8||y>=side-8){p[i]=0;continue}
    let sum=0;
    for(let j=0;j<taps.length;j++){
      const tap=taps[j],d=buffer[pos+tap.offset]-z-tap.bias;
      if(d>0)sum+=min(1,d*.87);
    }
    p[i]=sum/taps.length;
  }
  // Diffuse the visibility term across the parametric mesh only. Do not
  // blur across tooth boundaries, material edges or planes of section.
  const cols=mesh.cols;
  for(let i=0,k=6;i<p.length;i+=3,k+=7){
    let value=p[i];
    if(mesh.ring&&i>=3*cols&&i<p.length-3*cols){
      const a=i%(3*cols);
      const left=i+(a?-3:3*cols-3),right=i+(a<3*cols-3?3:3-3*cols);
      value=.32*value+.17*(p[left]+p[right]+p[i-3*cols]+p[i+3*cols]);
    }
    points[k]*=1-strength*value;
  }
  return {...part,mesh:{...mesh,points}};
}
export function studioShadows(){
  let last,az,el,lit;
  return (parts,view)=>{
    if(view.fast)return parts;
    if(parts===last&&az===view.az&&el===view.el)return lit;
    buffer.fill(-Infinity);
    const projections=parts.map(part=>project(part,view));
    lit=parts.map((part,i)=>shade(part,projections[i]));
    last=parts;az=view.az;el=view.el;
    return lit;
  };
}
