import {toothSurface,seatZ} from './preortho-model.js?v=6';
import {profile,bead,planeZ} from './preortho-appliance.js?v=6';
import {seatOffset,seatPitch} from './preortho-deep.js?v=6';

// Lengths here are internal model coordinates. A small envelope accounts
// for discretisation of the two surfaces. It is not a clinical threshold.
const {cos,sin,abs,min,max}=Math;
export const near=.205;
const memo=new WeakMap();

function visit(p,s,tooth,side,each,local=false){
  const {mesh,x,y,z,mirror,yaw,pitch,flip}=toothSurface(p,s,tooth,side,local);
  const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch),q=mesh.points;
  for(let j=0;j<q.length;j+=7){
    const A=mirror*q[j],B=flip*q[j+1],C=q[j+2],D=B*d+C*c;
    each(x+A*a+D*b,y+B*c-C*d,z-A*b+D*a,j/7);
  }
}

export function edge(p,s,side=-1,tooth=0,local=false){
  let point,score=Infinity;
  visit(p,s,tooth,side,(x,y,z)=>{
    const v=s*y+.006*abs(abs(x)-(tooth?10:3));
    if(v<score){score=v;point=[x,y,z]}
  },local);
  return point;
}

// Labial and lingual crown landmarks, local to the incisal third.
export function incisorFace(p,s,side){
  const a=edge(p,s,side);
  let best=Infinity,result;
  visit(p,s,0,side,(x,y,z)=>{
    const cost=2.8*abs(y-(a[1]+s*1.6))+abs(abs(x)-3)*.6+s*z;
    if(cost<best){best=cost;result=[x,y,z]}
  });
  return result;
}

// Intersect a closed profile with the sampling line. The same rounded
// outline is used for the optical model, cut faces and force anchors.
function bound(poly,axis,value,out,sign){
  let best=-Infinity,prev=poly.at(-1);
  for(const next of poly){
    if((prev[axis]<value)!==(next[axis]<value)){
      const f=(value-prev[axis])/(next[axis]-prev[axis]);
      best=max(best,sign*(prev[out]+f*(next[out]-prev[out])));
    }
    prev=next;
  }
  return best*sign;
}
// The second view shows the in-plane normal, under the simplifying
// assumption of frictionless contact. Chords are averaged over a small
// interval so individual vertices of a faceted bead do not steer the cue.
function normalAt(poly,i,j,v,dir){
  const d=.135;
  const a=bound(poly,i,v-d,j,dir),b=bound(poly,i,v+d,j,dir);
  const center=bound(poly,i,v,j,dir);
  const slope=Number.isFinite(a)&&Number.isFinite(b)?(b-a)/(2*d):
    Number.isFinite(a)?(center-a)/d:Number.isFinite(b)?(b-center)/d:0;
  const n=[0,0,0];
  n[j]=dir/Math.hypot(1,slope);n[i]=-slope*n[j];
  return n;
}
export function reaction(site,normalMode=false){
  return normalMode?site.normal:site.axis;
}
function seat(p,v){
  if(p.id==='deep')return [v[0],seatOffset+v[1]*cos(seatPitch)-v[2]*sin(seatPitch),v[1]*sin(seatPitch)+v[2]*cos(seatPitch)];
  return [v[0],v[1],v[2]+seatZ(p)];
}
function vertex(poly,axis,sign,target){
  let best=Infinity,v;
  for(const a of poly){
    const cost=abs(a[1]-target)-.75*a[axis]*sign;
    if(cost<best){best=cost;v=a}
  }
  return v;
}

// Buccolingual section through the second primary molar. Intersect the
// crown triangles, not the tooth centre, with the displayed cutting plane.
function section(p,s,station){
  const faces=toothSurface(p,s,4,1).mesh.faces;
  const coords=new Float32Array(toothSurface(p,s,4,1).mesh.points.length/7*3);
  visit(p,s,4,1,(x,y,z,i)=>{coords[i*3]=x;coords[i*3+1]=y;coords[i*3+2]=z});
  let gap=Infinity,tip,stop,outer=-Infinity,height;
  const rim=station.rim.map(q=>seat(p,q));
  for(let k=0;k<faces.length;k+=3){
    let a=faces[k+2]*3;
    for(let j=0;j<3;j++){
      const b=3*faces[k+j],za=coords[a+2],zb=coords[b+2];
      if((za<=planeZ)!==(zb<=planeZ)){
        const t=(planeZ-za)/(zb-za);
        const x=coords[a]+t*(coords[b]-coords[a]),y=coords[a+1]+t*(coords[b+1]-coords[a+1]);
        if(x>outer){outer=x;height=y}
        const h=bound(rim,0,x,1,s);
        if((y-h)*s<gap){gap=(y-h)*s;tip=[x,y,planeZ];stop=[x,h,planeZ]}
      }
      a=b;
    }
  }
  const inside=bound(station.shield.map(q=>seat(p,q)),1,height,0,-1);
  return {gap,tip,stop,outer,height,inside,axis:[0,s,0],
    normal:tip?normalAt(rim,0,1,tip[0],s):null};
}

function anterior(p,s){
  const palatal=p.id==='cross'&&s===1;
  const dir=palatal?1:-1;
  const station=profile(p,.53);
  const walls=palatal?Array.from({length:3},(_,i)=>bead(station.axis,.53,i,p.revised)):
    [station.shield];
  const surfaces=walls.map(w=>w.map(pt=>seat(p,pt)));
  let gap=Infinity,tip,stop,wall;
  visit(p,s,0,1,(x,y,z)=>{
    if(x<1.7||x>4.5||s*y<1.92||s*y>6.3)return;
    for(const outline of surfaces){
      const h=bound(outline,1,y,2,dir);
      if(dir*(z-h)<gap){gap=dir*(z-h);tip=[x,y,z];stop=[x,y,h];wall=outline}
    }
  });
  return {gap,tip,stop,dir,axis:[0,0,dir],normal:wall?normalAt(wall,1,2,tip[1],dir):null};
}

function incisalStop(p,s){
  const tip=edge(p,s,1);
  const rim=profile(p,.55).rim.map(q=>seat(p,q));
  const y=bound(rim,2,tip[2],1,s);
  return {tip,stop:[tip[0],y,tip[2]],gap:s*(tip[1]-y),axis:[0,s,0],normal:normalAt(rim,2,1,tip[2],s)};
}

export function contactMap(p){
  if(memo.has(p))return memo.get(p);
  const back=profile(p,8),front=profile(p,.58);
  const cheek=seat(p,vertex(back.shield,0,1,4));
  const lip=seat(p,vertex(front.shield,2,1,p.id==='cross'?5:-3.3));
  const molars=[1,-1].map(s=>section(p,s,back));
  const incisors=p.id==='deep'?[1,-1].map(s=>incisalStop(p,s)):
    p.id==='cross'?[1,-1].map(s=>anterior(p,s)):p.id==='overjet'?[anterior(p,1)]:[];
  const result={cheek,lip,molars,incisors};
  memo.set(p,result);
  return result;
}

export const bearing=(p,site)=>Boolean(p.appliance>.95&&p.load>.025&&site?.tip&&abs(site.gap)<=near);
