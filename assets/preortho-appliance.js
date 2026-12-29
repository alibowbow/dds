import {patch} from './preortho-mesh.js?v=6';

// Coordinates are a teaching reconstruction from the M-size plan and frontal
// plates (Team PreOrtho, pp. 3–6), not a mould, scan or fitting prescription.
// +z faces the lip. Each station records outer waist, lingual wall, free edge
// of the tongue plate, and upper/lower heights of the outer apron.
const standard=[
  [0,33.6, 0,23.55, 0,19.1, 10.5,5.73],
  [5.8,33.28, 4.5,23.18, 1.97,18.6, 11.9,8.54],
  [11.5,31.8, 8.45,21.6, 2.29,17.5, 12.65,8.65],
  [16.35,29.2, 11.18,19.42, 2.35,15.7, 11.95,5.08],
  [20.38,25.88, 13.3,16.9, 2.4,13.12, 11.03,7.8],
  [24.12,21.86, 14.6,14.15, 2.51,10.86, 12.52,11.88],
  [27.12,17.06, 15.5,11, 2.64,9.07, 12.9,12.87],
  [29.58,11.82, 16.1,8.6, 2.73,7.86, 12.3,12.88],
  [31.15,6.8, 16.48,6.8, 2.85,6.8, 11.15,12.65],
  [31.92,.07, 16.77,.6, 5.18,1.5, 9.32,11.82],
  [31.93,-5.04, 16.7,-5.04, 8.85,-5.04, 6.25,8.58]
];
const reverse=[
  [0,33.56, 0,23.3, 0,17.95, 13.42,10.2],
  [5.73,33.1, 4.46,23, 1.35,17.65, 17.08,10.57],
  [11.5,31.63, 8.22,21.4, 1.7,16.24, 17.24,10.23],
  [16.88,28.87, 11.06,19.25, 1.73,14.19, 16.76,9.53],
  [21.23,25.15, 13.18,16.63, 2.28,12.09, 14.68,8.67],
  [24.31,20.71, 14.79,13.8, 2.4,10.46, 11.46,7.7],
  [26.91,16.04, 15.54,10.78, 2.44,9.1, 10.92,7.51],
  [28.85,11.36, 16.21,8.6, 2.45,7.72, 11.16,7.78],
  [29.91,6.8, 16.44,6.8, 2.65,6.8, 11.27,8.3],
  [30.04,-.45, 16.56,-.38, 4.87,-.51, 10.65,8.38],
  [30.05,-7.96, 16.56,-7.96, 9.7,-7.96, 7.5,6.09]
];
const {min,max,abs,sqrt,hypot,exp,cos,PI}=Math;
const clamp=x=>min(1,max(x,0));
const blend=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const gauss=t=>exp(-t*t);
export const family=p=>p.id==='open'?'II':p.id==='cross'?(p.revised?'III-R':'III'):'I';
export const planeZ=6.8;
export const rimHalf=p=>p.id==='open'?1.96:p.id==='cross'?1.02:.93;

function station(list,t) {
  const j=Math.floor(t), s=t-j;
  return list[j].map((v,k)=>{
    const a=j?list[j-1][k]:([0,2,4].includes(k)?-1:1)*list[1][k];
    const b=list[min(10,j+1)][k],c=list[min(10,j+2)][k];
    return v+.5*s*(b-a+s*(2*a-5*v+4*b-c+s*(3*(v-b)+c-a)));
  });
}

// Quadratic subdivision rounds all moulded margins. Face outlines for the
// diagrams are taken from exactly these profiles, including the open slot.
function round(points) {
  for(let k=0;k<2;k++) {
    const next=[];
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      next.push(a.map((v,j)=>blend(v,b[j],.25)),a.map((v,j)=>blend(v,b[j],.75)));
    }
    points=next;
  }
  return points;
}
const slotEnd=3.92;
export function profile(p,t) {
  const cross=p.id==='cross', newer=cross&&p.revised, slot=p.id==='open';
  const a=station(standard,t),b=station(reverse,t);
  const [ox,oz,ix,iz,fx,fz,high,low]=newer?
    b.map((v,j)=>blend(v,a[j],ease(2.6,5.9,t))):cross?b:a;
  const w=hypot(ox-ix,oz-iz), nx=(ox-ix)/w,nz=(oz-iz)/w;
  const O=(d,y,c=1)=>[ox+d*nx,y,oz+d*nz,c];
  const I=(d,y,c=1)=>[ix+d*nx,y,iz+d*nz,c];
  const H=(f,y,c=1)=>[blend(ix,fx,f),y,blend(iz,fz,f),c];
  const front=1-ease(2.15,5.95,t),back=ease(3.7,8,t);
  const flange=newer?ease(2.65,4.44,t):1;
  const hi=high*(cross&&!newer?.969:.99);
  const lo=low*(cross&&!newer?1:.991);
  const flare=(cross&&!newer?1.25:1.49)-.3*back;
  const central=gauss(t/.37);
  const lip=front*(1-.56*central);
  const h=rimHalf(p);
  const recess=cross?3.08*front:1.78*front;
  const slope=newer?(1-flange):0;
  // The lower half of Type III is a solid ramp on the labial side.
  // On the 2026 Japanese revision the high anterior labial wall is absent.
  const body=[
    O(-1.24-recess,-lo*.64),O(-.86-recess*.63,-lo*.965),
    O(.43+lip*.72,-lo*1.02),O(flare+lip*.68,-lo*.92),
    O(1.22+(cross&&!newer?.2:0)+lip*.53,-lo*.54),O(.84+.54*front,-lo*.24),
    O(.84+.89*front,-.3-2.7*slope),O(1.1+.52*front,hi*.43),
    O(flare+.17*lip,hi*.88),O(flare*.76,hi*1.014),
    O(-.58,hi*1.01),O(-1.08+.35*back,hi*.83),
    O(-1.06+.49*back,hi*.54,.94),O(-.91+.32*back,hi*.27,.88),
    O(-1.15-.75*front,h*.68,.78),O(-1.36-recess,-h*.88,.78),
    O(-1.53-recess,-h*1.55,.88),O(-1.66-recess,-max(h*1.59,lo*.46),.96)
  ];
  if(slope>0) {
    const lipless=[[1.8,-3.9],[1.87,-3.2],[1.8,-2.9],[1.2,-2.48],[.3,-1.9],[-.35,-1.38],
      [-1.38,-.97],[-2.53,-.57],[-3.6,-.18],[-4.71,-.96]];
    lipless.forEach(([d,y],index)=>{
      const target=O(d,y);
      body[index+5]=body[index+5].map((v,j)=>blend(v,target[j],slope));
    });
  }
  // The cheek shield flares away from both dental arches. Keep an
  // inward waist near the rim and round off the distal corners in plan.
  const distal=ease(9.56,10,t);
  const side=ease(3.15,6.35,t);
  for(const [i,pt] of body.entries()){
    const y=pt[1], f=abs(y)/(y<0?lo:hi);
    const inside=i<2||i>=10;
    const waist=inside?.57:1.12;
    const shift=side*((inside?.96:.19)*ease(.21,1,f)-waist*(1-ease(.04,.82,f)))-
      distal*.84;
    pt[0]+=shift*nx;
    pt[2]+=shift*nz+distal*(.84+.45*f);
    if(!cross||newer)pt[2]-=.43*central*ease(.39,.98,f);
    // A convex moulded pad on either side of the labial frenal notch.
    if(!inside&&y<0){
      const lobe=gauss((t-1.55)/.93);
      pt[2]+=front*(.43*lobe-.25*central)*ease(.08,.65,f);
    }
    if(!inside)pt[3]*=1-.09*gauss(y/2);
  }
  const shield=round(body);
  // The lingual wall continues below the lower arch as a curved, bifid
  // tongue lift. The medial edges return separately around the frenal slot.
  const u=5.87+front*(cross?1.35:1.54)-.85*ease(8.7,10,t);
  const bottom=8.26+.89*front-2.45*ease(8.1,10,t);
  const base=1.13+(cross?(newer?.68:.09):.23)*front;
  const angle=newer?80:70, retreat=cross?1/Math.tan(angle*PI/180):.17;
  const tip=base-retreat*(u-1.65)*front-.74*back;
  const guide=round([
    I(base+.35*front,-h*.52),I(base,h*.98,.79),
    I(base-(base-tip)*.34,u*.54,.89),I(tip+.06,u*.944,.97),I(tip-.33,u*1.01),
    I(tip-1.48,u*1.01),I(tip-2.35,u*.76),I(-2.02,u*.38,.93),
    I(-2.18,.27,.94),H(.26,-bottom*.45,.94),
    H(.62,-bottom*.74),H(.91,-bottom*.8),H(1.02,-bottom*.84),
    H(1.025,-bottom*.973),H(.94,-bottom*1.01),
    H(.52,-bottom*.934),H(.24,-bottom*.754),I(.55,-bottom*.43),
    I(1.05,-bottom*.24)
  ]);
  if(distal)for(const point of guide){
    const inner=clamp((ix-point[0])/(ix-fx));
    point[2]+=distal*((cross&&!newer?.20:.09)+1.86*inner**3);
    point[0]+=distal*inner**2*.77;
  }
  // A true gap between these two components remains through the entire
  // anterior table of Type II. Both the lip bumper and inner wall continue.
  const pad=slot?2.12-1.19*ease(.42,slotEnd,t)+1.05*ease(3.59,slotEnd,t):0;
  const floor=(r,y,c=1)=> {
    const pt=I((w-.78*side-.75*distal)*r,y*h-(newer?1.84*r**2*front:0),c);
    pt[2]+=distal*(.28+.81*r**4);
    return pt;
  };
  let rim=null, ledge=null,rail=null;
  if(!slot||t>=slotEnd){
    const edge=slot?ease(slotEnd,slotEnd+.46,t):1;
    rim=round([
      floor(.017,-.82,.85),floor(.05,-1.22,.77),floor(.2,-.99,.9),
      floor(.5,-.986),floor(.79,-.99,.92),floor(.94,-1.18,.82),
      floor(.985,-.82),floor(.98,.91,.88),floor(.93,1.12,.8),
      floor(.8,1,.94),floor(.47,.965),floor(.16,.994,.93),
      floor(.085,1.13,.83),floor(.03,1.17,.8)
    ].map(([x,y,z,c])=>[x,y*(.79+.21*edge),z,c]));
  }
  if(slot&&t<=slotEnd+.27) {
    const band=(center,sign,r)=>round([[0,-1],[r-.42,-1],[r,-.63],[r,.7],[r-.375,1],[0,1]]
      .map(([d,y])=>center(sign*d,h*y*(.62+.38*ease(2,4,t)),.97)));
    ledge=band(O,-1,3.29+pad*.53);
    rail=band(I,1,1.92+pad);
  }
  return {shield,guide,rim,ledge,rail,axis:{nx,nz,ix,iz,ox,oz,base,front,u,retreat}};
}

// Beads run along the palatal face of the upper incisor guide. They are
// modelled in relief, so remain visible from a rear view or on a cut surface.
export function bead(axis,t,level,newer) {
  const {ix,iz,nx,nz,base,retreat}=axis;
  const y=2.31+1.38*level;
  const d=base-(y-1.65)*retreat-.015;
  const shape=sqrt(max(.0001,1-ease(1.76,2.49,t)**2));
  return Array.from({length:14},(_,i)=>{
    const a=2*PI*i/14,r=d+shape*(newer?1.13:.82)*cos(a);
    return [ix+nx*r,y+.59*shape*Math.sin(a),iz+nz*r,.98];
  });
}

// Triangulate the end of a concave wall in local section coordinates. A fan
// from the centre would fill the tongue hollow and the two dental grooves.
function closeEnd(points,axis,side,section) {
  const {nx,nz}=axis;
  const n=points.length;
  const vertices=new Float32Array(n*14);
  const poly=points.map(([x,y,z],i)=>{
    return [x*nx+z*nz,y];
  });
  const tri=(i,j,k)=>{
    const [x,y]=poly[i],a=poly[j],b=poly[k];
    return (a[0]-x)*(b[1]-y)-(a[1]-y)*(b[0]-x);
  };
  const order=poly.map((p,i)=>i),faces=[];
  const winding=order.reduce((area,j)=>area+tri(0,j,(j+1)%n),0)<0?-1:1;
  if(winding<0)order.reverse();
  // The silhouette stays on the original profile. A narrow inset along
  // the contour catches light on the cut rim even in an axial view.
  for(let j=0;j<n;j++){
    const a=poly[(j+n-1)%n],b=poly[(j+1)%n],q=poly[j];
    const [x,y,z]=points[j],dx=b[0]-a[0],dy=b[1]-a[1];
    const inv=winding/(Math.hypot(dx,dy)||1),u=dy*inv,v=-dx*inv;
    const width=Math.min(section?.20:.116,.52*Math.hypot(q[0]-a[0],q[1]-a[1]),
      .52*Math.hypot(q[0]-b[0],q[1]-b[1]));
    const edge=section?-.64:.48;
    const gain=section?.936+.065*Math.cos(y*.38)+.055*v-.024*u:.98;
    vertices.set([side*(x-width*nx*u),y-width*v,z-width*nz*u,side*nz,0,-nx,gain],7*j);
    vertices.set([x*side,y,z,side*(nz+edge*nx*u),edge*v,-nx+edge*nz*u,
      section?.76+.14*v-.09*u:.92],7*(n+j));
    const k=(j+1)%n;
    faces.push(j,k,j+n,j+n,k,k+n);
  }
  while(order.length>2) {
    let found=false;
    for(let m=0;m<order.length;m++) {
      const i=order.at(m-1),j=order[m],k=order[(m+1)%order.length];
      if(tri(i,j,k)<-1e-7)continue;
      if(order.some(q=>q!==i&&q!==j&&q!==k&&tri(i,j,q)>0&&tri(j,k,q)>0&&tri(k,i,q)>0))continue;
      faces.push(i,j,k);
      order.splice(m,1);
      found=true;
      break;
    }
    if(!found) {
      // Discard a repeated edge at a vanishing local fillet.
      order.splice(1,1);
    }
  }
  return {points:vertices,faces:new Uint16Array(faces)};
}
const cache=new Map();
function mould(p,cut,posterior) {
  const layers=[];
  const table=new Map();
  function at(t) {
    if(!table.has(t))table.set(t,profile(p,t));
    return table.get(t);
  }
  function strip(part,from,to,get) {
    const start=posterior?8:from;
    if(to<=start)return;
    const count=Math.ceil((to-start)*8);
    const continuous=start===0&&!cut;
    for(const sign of (continuous||cut?[-1]:[-1,1])) {
      const n=continuous?count*2:count;
      const rings=Array.from({length:n+1},(_,i)=>{
        const f=i/count, side=f>1?1:sign;
        const t=blend(start,to,abs(1-f));
        const station=at(t);
        const pts=get(station,t);
        return {side,points:pts,axis:station.axis};
      });
      const cols=rings[0].points.length;
      const mesh=patch(n,cols,true,(u,v)=>{
        const r=rings[Math.round(v*n)],pt=r.points[Math.round(u*cols)];
        return [pt[0]*r.side,pt[1],pt[2],pt[3]];
      });
      layers.push({mesh,part});
      for(const i of [0,n]){
        const {side,points,axis}=rings[i];
        const section=i===n&&(posterior||cut&&from===0);
        const face=closeEnd(points,axis,side,section);
        layers.push({mesh:face,part,section});
      }
    }
  }
  // Never shrink a closed arch into an invisible line at the window.
  // The two posterior pads have separate bevelled anterior ends.
  const slot=p.id==='open';
  strip('guide',0,10,s=>s.guide);
  strip('rim',slot?slotEnd:0,10,s=>s.rim);
  if(slot){
    strip('rim',0,slotEnd+.27,s=>s.rail);
    strip('rim',0,slotEnd+.27,s=>s.ledge);
  }
  if(p.id==='cross')for(let k=0;k<3;k++)
    strip('bead',0,2.49,(s,t)=>bead(s.axis,t,k,p.revised));
  strip('shield',0,10,s=>s.shield);
  return layers;
}

export function applianceParts(p,{cut=false,posterior=false,solo=false,focus=''}={}) {
  const key=[family(p),cut,posterior].join('/');
  if(!cache.has(key))cache.set(key,mould(p,cut,posterior));
  const group=cache.get(key);
  const active=focus||({overjet:'shield',deep:'rim',crowd:'shield',open:'rim',cross:'bead'})[p.id];
  return group.map(layer=>{
    const {part,section}=layer;
    const show=active===part;
    const tint=section?'slice':part==='bead'?'bead':solo?
      (focus&&show?'accent':'cobalt'):(show?'active':'resin');
    const alpha=section?.91:part==='bead'?.83:part==='shield'?.204:part==='rim'?.47:.374;
    return {...layer,material:tint,alpha:solo?1:p.appliance*(alpha+(show?.087*p.guide:0))};
  });
}
