// Deep bite. Coordinates are illustrative. Only the first three intervals
// describe inserting, biting on and removing Type I. The last interval is a
// counterfactual comparison of dental changes, never treatment elapsed time.
const {sin,cos,min,max}=Math;
const ease=(v,a,b)=>{const f=min(1,max(0,(v-a)/(b-a)));return f*f*(3-2*f)};
const hingeY=12,hingeZ=-32.5;
const startU=.116,startL=-.018;
const upperCover=1.153,lowerCover=4.297;
export const deepPaths=['combined','eruption','angle','intrusion'];

// A projected hinge plus a small sliding component for appliance seating.
// The same transformation is used for crowns, roots, gingiva and annotations.
export function mandibular(p,y,z) {
  const c=cos(p.jaw),s=sin(p.jaw);
  return [hingeY+(y-hingeY)*c-(z-hingeZ)*s,
          hingeZ+(z-hingeZ)*c+(y-hingeY)*s+p.slide];
}

export function deepPose(step,mode='combined'){
  const route=max(0,deepPaths.indexOf(mode));
  const open=ease(step,.08,.76)*(1-ease(step,2.47,2.97));
  const appliance=ease(step,.74,.99)*(1-ease(step,2.16,2.46));
  const guide=ease(step,1.08,1.93)*(1-ease(step,2.05,2.23));
  const load=ease(step,1.88,1.99)*(1-ease(step,2.01,2.09));
  const change=ease(step,3.03,3.97);
  // Eruption is measured in the lower arch frame. The closing position
  // changes with the taller posterior segment. Tipping is rotation about
  // the cervical region, whereas true intrusion translates apex and edge.
  const growth=[.77,1,0,0][route]*change;
  const inclination=[.69,0,1,0][route]*change;
  const intrusion=[0,0,0,1][route]*change;
  const jaw=open*(.181-.0477*guide)+.044*growth;
  const slide=2.48*open;
  const tipU=startU+.191*inclination,tipL=startL+.198*inclination;
  const resting=open;
  const p={id:'deep',step,route,revised:0,open,appliance,guide,load,change,
    growth,inclination,intrusion,jaw,slide,tipU,tipL,resting,
    protrusion:0,crowd:0,lipTrap:0,tongueFront:0};
  const {upper,lower}=deepLandmarks(p);
  const overlap=step<=3?upperCover+lowerCover:lower[0]-upper[0];
  const space=step<=3?overlap-(lower[0]-upper[0]):0;
  const posterior=-mandibular(p,0,6.8)[0]-posteriorRise(p,4);
  return {...p,overlap,space,posterior};
}

// Relative vertical development of the posterior segment in a mixed
// dentition. Canine and posterior teeth follow a smooth transition.
// No incisor translation is used in the eruption or combined examples.
export function posteriorRise(p,i) {
  return p.growth*[0,0,.78,1.922,1.713,1.429][i];
}
export function deepNeck(p,s,i,front,h,uncovered) {
  const base=s>0?startU:startL;
  const cover=s>0?upperCover:lowerCover;
  return s*(h*cos(base*front)+uncovered-front*cover)+
    (s<0?posteriorRise(p,i)-2.12*front*p.intrusion:0);
}

// Landmarks in sagittal projection. Use the same cervical pivots as
// the 3D crowns, including the incisal edge's vertical arc during torque.
export function deepLandmarks(p) {
  const yu=deepNeck(p,1,0,1,10.6,0),yl=deepNeck(p,-1,0,1,9.4,0);
  const upper=[yu-10.6*cos(p.tipU),28.39+10.6*sin(p.tipU)*cos(.19)];
  const lower=mandibular(p,yl+9.4*cos(p.tipL),25.45+9.4*sin(p.tipL)*cos(.14));
  const gingiva=mandibular(p,yl,25.45);
  const molars=[14.96,6.74,-3.8].map((z,j)=>{
    const h=posteriorRise(p,j+3);
    return {tip:mandibular(p,h,z),base:mandibular(p,-13,z),
      original:mandibular(p,0,z),neck:mandibular(p,h-7,z)};
  });
  return {upper,lower,gingiva,molars};
}

// Formation example: a taller anterior segment and a closing arc with
// posterior clearance. It contains no appliance and no treatment phase.
export function deepOrigin(step){
  const p=deepPose(0);
  const close=ease(step,1.93,3);
  p.step=step;p.cause=true;
  p.intrusion=1.06*(1-ease(step,.15,1.87));
  p.jaw=.058*(1-close);
  const {upper,lower}=deepLandmarks(p);
  p.space=upperCover+lowerCover-(lower[0]-upper[0]);
  p.posterior=-mandibular(p,0,6.8)[0];
  return p;
}

export const seatOffset=-1.88,seatPitch=.013;
export const rimMid=z=>seatOffset-z*Math.tan(seatPitch);

// Bake the existing yaw into each tooth before applying a single global
// x-axis rotation. Adding pitch in local axes would roll the molars inward.
const oriented=new WeakMap();
function orient(part){
  let map=oriented.get(part.mesh);
  if(!map){map=new Map();oriented.set(part.mesh,map)}
  const {yaw,pitch,mirror,flip}=part;
  const key=[yaw,pitch,mirror,flip].join('/');
  if(map.has(key))return map.get(key);
  const {points:q,faces}=part.mesh, points=new Float32Array(q.length);
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
  for(let i=0;i<q.length;i+=7) {
    for(let j=i;j<i+6;j+=3) {
      const X=q[j]*mirror,Y=q[j+1]*flip,Z=q[j+2],D=d*Y+c*Z;
      points[j]=a*X+b*D;points[j+1]=c*Y-d*Z;points[j+2]=-b*X+a*D;
    }
    points[i+6]=q[i+6];
  }
  const mesh={...part.mesh,points,faces};
  if(map.size>=6)map.delete(map.keys().next().value);
  map.set(key,mesh);
  return mesh;
}
export function moveMandible(part,p){
  const [y,z]=mandibular(p,part.y||0,part.z||0);
  const mesh=part.yaw===undefined?part.mesh:orient(part);
  return {...part,mesh,y,z,yaw:0,mirror:1,flip:1,pitch:p.jaw};
}
