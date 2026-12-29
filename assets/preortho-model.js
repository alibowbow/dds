import {palate} from './preortho-palate.js?v=4';
import {crown} from './preortho-crowns.js?v=4';
import {patch,buccolingual} from './preortho-mesh.js?v=4';
import {applianceParts,rimHalf,planeZ} from './preortho-appliance.js?v=4';
import {deepPose,deepNeck,moveMandible,seatOffset,seatPitch} from './preortho-deep.js?v=5';
// Educational poses in model units. No elapsed treatment time or patient measurements.
const {sin, cos, sqrt, PI, abs, min, max, exp, pow} = Math;
const clamp = x => min(1, max(0, x));
const mix = (a,b,t) => a + (b-a)*t;
const bell = x => exp(-x*x);
const signed = (x,e) => Math.sign(x)*pow(abs(x),e);
const ease = (x,a,b) => {
  const v = clamp((x-a)/(b-a));
  return v*v*(3-2*v);
};

// Registration of the anterior channel to the illustrated incisors.
// The buccolingual cut is registered separately at the second primary molar.
export const seatZ=p=>p.id==='overjet'?.435:p.id==='cross'?(p.revised?-.55:.34):0;

// The rim clears the incisal edges before the crossbite changes direction.
// Guidance is a separate scene from the hypothetical bite after removal.
export function pose(id, step, revised=false, mechanism='combined') {
  if(id==='deep')return deepPose(step,mechanism);
  const open = ease(step,.15,.78) * (1-ease(step,2.50,2.94));
  const appliance = ease(step,.62,.96) * (1-ease(step,2.10,2.48));
  const guide = ease(step,1.05,1.90);
  const release = ease(step,2.08,2.36);
  const seated = guide*(1-release);
  const load = ease(step,1.66,1.96)*(1-ease(step,2.03,2.17));
  const change = ease(step,2.38,2.88);
  const cross = id === 'cross';
  const initial = {overjet:2.3, crowd:1.7, open:-5.1, cross:2.1}[id];
  const overlap = mix(initial, id==='open' ? .65 : 1.9, change);
  const tipU = cross ? mix(-.221,.115,ease(step,2.34,2.79)) : id==='overjet' ? mix(.294,.128,change) : .102;
  const tipL = cross ? mix(.193,-.018,ease(step,2.43,2.84)) : .045;
  // Release the functional forward slide while the incisal edges are clear.
  // The trainer can then seat without pulling the mandible backwards.
  const protrusion = cross ? 3.6*(1-ease(step,.32,.74))+(revised?-.55:.35)*open : 0;
  const crowd = id==='crowd' ? 1-.72*change : 0;
  // The occlusal table determines the seated separation. Disengage
  // the appliance before demonstrating a possible later bite.
  const rim = rimHalf({id});
  // Leave the relief of opposing cusp tips above and below the nominal
  // thickness. The earlier separation put the cusps inside the resin.
  const posterior = (2*rim+.914+1.62*(1-seated))*open;
  const space = (max(1.7,initial)+2*rim+.548+2.32*(1-seated))*open;
  const resting = ease(step,.08,.8);
  const lipTrap = id==='overjet' ? 1-ease(step,.01,.5) : 0;
  const tongueFront = id==='open' ? 1-ease(step,.12,.72) : 0;
  return {id, step, revised:Number(revised&&cross), posterior, load, overlap, tipU, tipL, protrusion, crowd, space, resting, lipTrap, tongueFront, open, appliance, guide, change};
}

// Incisors, primary canine and molars, first permanent molar on each side.
const upper = [[8.45,5.9,10.6],[6.65,5.5,9.2],[6.8,6.5,9.3],[7.5,8.9,7.1],[9.5,9.8,7.4],[10.5,10.9,7.7]];
const lower = [[5.65,5.4,9.4],[6.15,5.65,9.5],[6.4,6.1,9.1],[7.85,8.35,7.2],[9.95,9.1,7.2],[11.1,10.2,7.5]];
// Distribute tooth centres by distance along the arch rather than polar angle.
function dentition(s) {
  const width=s>0?25.1:22.7, length=s>0?28.8:25.65;
  const shapes=s>0?upper:lower;
  let angle=0;
  const teeth=shapes.map(([w,d,h],i)=>{
    const radius=a=>Math.hypot(width*cos(a), length*sin(a));
    const start=angle;
    for (let k=0;k<16;k++) angle+=(w+.04)/16/radius(angle);
    return {w,d,h,roots:makeRoots(w,d,i,s),start,center:(start+angle)/2,end:angle,
      mesh:crown(w,d,h,i,s)};
  });
  return {s,width,length,teeth};
}
const arches = [dentition(1),dentition(-1)];
const weight = [1,.84,.42,0,0,0];

function toothPose(arch,i,side,p) {
  const {s,width,length,teeth}=arch;
  const {center,h}=teeth[i], a=center*side, front=weight[i];
  const crowd=s===1?p.crowd:0;
  const offset=crowd*(i===1 ? -3.5 : i===0 && side===1 ? 1.65 : 0);
  const swivel=crowd*(i===1 ? .41 : i===0 ? -.46 : 0)*side;
  const tilt=front*(s>0?p.tipU:p.tipL);
  const separation=mix(p.posterior,p.space,front);
  // Calibrated cusp clearance at the two illustrated closing positions.
  const relief = i<3 ? 0 : mix([.397,.56,.368][i-3],[.124,.385,.105][i-3],p.protrusion/3.6);
  const eruption = (i===1 ? .49+crowd*1.12 : i===2 ? .23 : 0);
  const emerging=s===1&&i===1&&p.emerging?p.emerging:0;
  const tip=s*(separation*.5-front*p.overlap*.5+eruption-relief*.5);
  const neck=p.id==='deep'?deepNeck(p,s,i,front,h,eruption-relief*.5):tip+s*h*cos(tilt);
  return {
    x:(width+offset)*sin(a), y:neck+emerging,
    z:(length+offset)*cos(a)+(s<0?p.protrusion:0),
    mirror:side, yaw:Math.atan2(length*sin(a),width*cos(a))+swivel, pitch:-s*tilt, flip:-s
  };
}

// One tooth in world coordinates, including the mandibular hinge, for
// sampling contact landmarks on exactly the same surface as the renderer.
export function toothSurface(p,s,i,side,lowerOnly=false) {
  const arch=arches[s>0?0:1],tooth=arch.teeth[i];
  const part={mesh:tooth.mesh,...toothPose(arch,i,side,p)};
  return !lowerOnly&&s<0&&p.jaw?moveMandible(part,p):part;
}

// Project the actual incisal edges, canine tip and buccal cusp tips in the
// mandibular frame. Each cusp is sampled before the jaw hinge transform.
export function lowerOutline(p,side) {
  const arch=arches[1],line=[];
  arch.teeth.forEach(({mesh},i)=>{
    const {x,y,z,mirror,yaw,pitch}=toothPose(arch,i,side,p);
    const q=mesh.points;
    const tips=i<3?[null]:[null,null];
    for(let k=0;k<q.length;k+=7){
      if(i>=3&&q[k+2]<0)continue;
      const j=Number(i>=3&&q[k]>0);
      const height=y+q[k+1]*cos(pitch)-q[k+2]*sin(pitch);
      if(tips[j]&&tips[j][1]>=height)continue;
      const u=mirror*q[k],v=q[k+1]*sin(pitch)+q[k+2]*cos(pitch);
      tips[j]=[x+u*cos(yaw)+v*sin(yaw),height,z-u*sin(yaw)+v*cos(yaw)];
    }
    line.push(...tips);
  });
  return line;
}

// Scalloped gingival margin with interdental papillae and rounded cast base.
// In a deep bite the lower cast is rigid until the post-removal phase.
// A new hinge transform must not retessellate its soft tissue on every frame.
const tissueCache=new Map();
function gum(arch,poses,p,cut) {
  if(p.id!=='deep'||p.cause||(arch.s<0&&(p.growth||p.intrusion)))return makeGum(arch,poses,p,cut);
  const key=arch.s+'/'+Boolean(cut);
  if(!tissueCache.has(key))tissueCache.set(key,makeGum(arch,poses,p,cut));
  return tissueCache.get(key);
}
function makeGum(arch,poses,p,cut) {
  const {s,width,length,teeth}=arch;
  const end=teeth.at(-1).end+.12, height=14.5+(p.id==='deep'?0:p.space*.41);
  let column;
  return patch(cut?104:208,36,true,(u,v)=>{
    if (!u) {
      const a=(cut?v-1:v*2-1)*end, t=abs(a), row=poses[a<0?0:1];
      let i=0;
      while (i<5 && t>teeth[i].end) i++;
      const {center,start,end:last}=teeth[i], f=clamp((t-start)/(last-start));
      const j=f<.5?max(0,i-1):min(5,i+1);
      const blend=abs(.5-f);
      const papilla=pow(abs(2*f-1),1.82);
      const prominence=bell(4*(f-.48));
      const depth=mix(teeth[i].d,teeth[j].d,blend)*.48;
      // Keep the gingival arch in place as the lateral incisor emerges.
      const neck=mix(s*row[i].y-(i===1&&s>0?p.emerging||0:0),
        s*row[j].y-(j===1&&s>0?p.emerging||0:0),blend)-1.05-1.96*papilla+.13*prominence;
      const taper=sqrt(max(.0001,1-pow(max(0,(t-end+.155)/.155),2)));
      const skew=s===1?p.crowd*(1.26*bell((a-teeth[0].center)*6.6)-2.9*bell((t-teeth[1].center)*6.6)):0;
      column={ca:cos(a),sa:sin(a),depth,neck,papilla,prominence,taper,skew};
    }
    const {ca,sa,depth,neck,papilla,prominence,taper,skew}=column;
    const c=cos(u*2*PI), q=sin(u*2*PI), h=.5+.5*signed(q,.58);
    const cuff=bell((h-.102)*15), sulcus=bell((h-.215)*18);
    const root=prominence*bell(3.4*(h-.46));
    const radius=depth+.54+.26*cuff-.082*sulcus+.385*root-.37*papilla*(1-.85*ease(h,.37,.79))-
      .29*ease(h,.64,.98)+.24*bell(11*(h-.81));
    const d=signed(c,.56)*radius*taper+skew*(1-h);
    const y=mix((height+neck)*.5,mix(neck,height,h),taper);
    return [(width+d)*sa,s*y,(length+d)*ca+(s<0?p.protrusion:0),
      .99-.061*papilla*(1-h)-.118*bell(13*h)+.052*cuff-.026*sulcus+.022*root-
      .07*bell(4.5*(h-.74))+.013*sin(137*v+4*q)*cos(46*u)+.008*sin(456*v-6*q)];
  });
}

// Simplified root morphology for the transparent-tissue view. All roots use the
// crown's rigid transformation; no independent root translation or resorption.
function makeRoots(w,d,i,s) {
  const single=i<3, maxillary=s===1;
  const length=[12.3,11.7,13.4,9.6,10.5,12.4][i];
  const axes=single?[[0,0,1]]:maxillary?
    [[-.245,.175,.92],[.225,.176,.82],[.026,-.24,1]]:
    [[-.242,0,1],[.247,0,.91]];
  const roots=axes.map(([a,b,h],n)=>patch(22,28,true,(u,t)=>{
    // More meridians near the gently rounded apex. The longitudinal
    // depression and distal curvature follow the crown when tipping.
    const v=sin(t*PI*.5),angle=2*PI*u;
    const bend=ease(v,.34,1);
    const taper=pow(max(0,1-v**1.17),.47);
    const thick=single?1:1.21-.24*ease(v,.09,.34);
    const ax=sin(angle),az=cos(angle);
    const flute=bell(4.1*az)*sin(v*PI)*(.035+(single&&s<0?.11:.058));
    const x=(single?(maxillary?.339:.322):.186)*w*ax*(1-flute);
    const z=(single?.385:maxillary?.234:.345)*d*az;
    const sweep=single?(i===1?.88:i===2?.69:.47):.44+.15*n;
    const divergence=single?0:.75+.42*ease(v,0,.77);
    const neck=single?.1+.76*ax*ax:0;
    return [w*a*divergence+x*taper*thick+sweep*bend,
      -length*h*v+neck*(1-v)**4,d*b*divergence+z*taper*thick-(single?.44:.27)*bend,
      .965+.027*v-.58*flute-.042*bell(8*v)];
  }));
  if(!single)roots.push(patch(14,36,true,(u,v)=>{
    // Join the branches at a common root trunk. Shorter on primary molars.
    const a=PI*2*u,ax=signed(sin(a),.74),az=signed(cos(a),.74);
    const flare=1-.098*v-.27*ease(v,.7,1);
    const notch=bell(4.4*ax)*v*v;
    return [.383*w*ax*flare,.1-(i===5?3.05:2.04)*v,
      .386*d*az*flare*(1-.32*notch),.953-.143*notch];
  }));
  return roots;
}

// Sagittal section exposes the midline, including the resting lip trap and
// tongue posture. The cut face follows the same cross-section as the volume.
function lips(s,p) {
  const upper=s===1;
  const gap=(p.id==='open'?3.4:p.id==='overjet'?2.15:.7)*(1-p.resting);
  const initial=(upper?36.4:34.7)+(p.id==='overjet'?1.4*(1-p.change):0)+(upper?0:p.protrusion);
  const lipZ=mix(initial,upper?(p.revised?36.3:39.5):39.85,p.open);
  // Each pair is a point on the outer and inner contours. The inner edge
  // of the lower lip can curl up behind a flared upper incisor.
  const border=upper ?
    [[1.5,0,1.5,0],[3.9,1.1,-1.4,.55],[5,3.7,-3,2.5],[4.3,5.5,-3.5,5],
     [2.1,8.5,-3.8,8.4],[1.5,12,-3.5,12],[1.9,15,-2.7,15],[0,16,0,16]] :
    [[1.9,0,1.9,0],[4.6,.95,-.7,.6],[5.15,3.4,-2.6,2.4],[4.2,5.9,-3.6,5.1],
     [2.2,8.4,-4.5,8.5],[.8,11.5,-4.7,11.2],[1,14,-3.5,14],[-1,15,-1,15]];
  const trap=[[-6.65,-4,-6.65,-4],[-5.5,-1.2,-7.6,-2.2],[3.6,-.55,-7.55,2],[4.6,3.8,-7.2,5.3],
    [2.6,7.6,-6.7,8.2],[1.1,10.8,-6.5,11.3],[1,14,-5.3,14],[-1,15,-1,15]];
  function sample(u,v,section) {
    const t=v*(border.length-1), k=Math.floor(t), a=t-k;
    const r=section?1:u*2-1, f=section?u:(1+cos(PI*u))*.5;
    const pressure=upper?0:p.lipTrap*bell(1.75*(1-r*r));
    const smooth=j=>{
      function point(i) {
        const row=min(border.length-1,max(0,i));
        return mix(border[row][j],trap[row][j],pressure);
      }
      const l=point(k-1), m=point(k), n=point(k+1), h=point(k+2);
      return m+.5*a*(n-l+a*(2*l-5*m+4*n-h+a*(3*m-3*n+h-l)));
    };
    const dh=mix(smooth(1),smooth(3),f), dz=mix(smooth(0),smooth(2),f);
    return [section?0:-14.2*sin(PI*u),s*(gap+dh+.05)-(p.id==='deep'?p.open*2.18:0),lipZ+dz-6*(1-r*r),
      (section?1.045:.99)-.12*bell(17*(v-.37))-.12*(1-f)*bell(v*5)-.11*v];
  }
  return [patch(44,26,false,(u,v)=>sample(u,v,false)),
    patch(46,24,false,(u,v)=>{
      const r=sample(u,v,true);
      // Subtle vermilion boundary on the median cut face.
      r[3]=.965+.061*bell((v-.26)*5)-.11*bell(18*(u-.06))
        -.092*bell(18*(u-.94))+.033*cos(11*u+4*sin(7*v))+.012*sin(49*v+9*u);
      return r;
    })];
}

export function tonguePoint(p){
  const front=p.tongueFront, raise=p.tongueLift??p.guide;
  return [0,(1-front)*(-2.25+1.47*p.open+6.68*raise)-(p.id==='deep'?p.open*2:0),
    18.4+front*9.6+1.25*raise+2.9*raise*(1-p.open)];
}
function tongueMesh(p,cut) {
  const front=p.tongueFront, raise=p.tongueLift??p.guide;
  const [,tip,reach]=tonguePoint(p);
  // First retreat from the gap. Then position the dorsum above the support.
  const tipHeight=tip+(p.id==='deep'?p.open*2:0);
  const lift=p.cause?0:ease(p.step,.73,1.67);
  const surface=(u,v)=>{
    const a=(cut?PI:2*PI)*u;
    const width=14.3*sqrt(max(0,1-v**2.88));
    const x=-width*sin(a);
    const z=-10.45+(reach+10.45)*v+2.1*bell(9*v)*cos(a)**2;
    const center=mix(2.16+.9*raise-1.5*p.open,tipHeight,ease(v,.58,.99))-.85*bell(7*v);
    const thick=(8.4-3.8*v-1.5*front+1.48*raise*bell((v-.82)*6))*sqrt(max(0,1-v**7));
    const contact=max(0,sin(a))**2;
    const free=center+thick*cos(a)+.55*contact-.27*bell(x*.43)+
      lift*(1-front)*.77*bell(6*(v-.77));
    // The lateral undersurface rests in the concavity of the two wings.
    const floor=-6.28+3.25*ease(abs(x),5,14.35)+2.22*ease(v,.66,.92);
    const y=mix(free,max(floor,free),p.appliance)-(p.id==='deep'?p.open*2:0);
    return [x,y,z,.94+.035*contact+.015*sin(83*a+3*v)*sin(v*82)];
  };
  const mesh=patch(52,cut?28:56,!cut,surface);
  if(!cut)return [mesh];
  // This median section follows the dorsum and the tongue supports.
  const median=patch(64,40,false,(u,v)=>{
    const top=surface(0,v),bottom=surface(1,v);
    const band=bell((u-.055)*30)+bell((u-.95)*30);
    const grain=.014*sin(49*u+8*sin(5*v))+.012*cos(44*v+9*u);
    return [0,mix(top[1],bottom[1],u),top[2],
      .96+.061*bell((u-.26)*5)-.12*band-.1*bell(4*v)+grain];
  });
  return [mesh,median];
}

// An even cross-section finishes the open end at the central incisors.
function cap(mesh,ring) {
  const surface=patch(1,ring,true,(u,v)=>{
    const i=(mesh.points.length-7*ring)+7*Math.round(u*ring);
    const start=mesh.points.length-7*ring;
    const opposite=start+((Math.round(u*ring)+ring/2)%ring)*7;
    return [0,mix(mesh.points[i+1],mesh.points[opposite+1],.5*v),
      mix(mesh.points[i+2],mesh.points[opposite+2],.5*v),1.06];
  });
  for(let i=3;i<surface.points.length;i+=7)surface.points[i]=1;
  return surface;
}
export function buildScene(p, archOnly=false, cut=false, roots=false, posterior=false, lowerOnly=false) {
  let parts=[];
  for (const arch of arches) {
    if ((archOnly&&arch.s<0)||(lowerOnly&&arch.s>0)) continue;
    const first=parts.length;
    const poses=(cut?[-1]:[-1,1]).map(side=>arch.teeth.map((tooth,i)=>{
      const transform=toothPose(arch,i,side,p);
      parts.push({mesh:tooth.mesh,material:'enamel',...transform});
      if(roots)for(const mesh of tooth.roots)parts.push({mesh,material:'root',...transform});
      return transform;
    }));
    if(!roots) {
      const mesh=gum(arch,cut?[poses[0],poses[0]]:poses,p,cut);
      parts.push({mesh,material:'gingiva'});
      if(cut)parts.push({mesh:cap(mesh,36),material:'lipCut'});
    }
    if(!lowerOnly&&p.id==='deep'&&arch.s<0&&p.jaw){
      for(let j=first;j<parts.length;j++)parts[j]=moveMandible(parts[j],p);
    }
  }
  if(lowerOnly)return parts;
  if(!roots)parts.push(...palate(p,cut));
  const tongue=!archOnly&&(cut||posterior||p.id==='open')?
    tongueMesh(p,cut).map((mesh,i)=>({mesh,material:i?'tongueCut':'tongue'})):[];
  const reveal=cut && p.id==='open' && p.appliance>.001;
  if(!reveal)parts.push(...tongue);
  if (cut) {
    for(const s of [-1,1])lips(s,p).forEach((mesh,j)=>parts.push({mesh,material:j?'lipCut':'lip'}));
  }
  if(posterior){
    const offset=mix(32.76,p.id==='cross'&&!p.revised?34.75:36.31,p.open);
    for(const side of [-1,1]){
      const mesh=patch(20,40,true,(u,v)=>{
        const t=2*PI*u;
        return [side*(offset+2.94*signed(cos(t),.66)-.8*(1-v)),13.8*sin(t),-10+21*v,.94];
      });
      parts.push({mesh,material:'lip'});
    }
    parts=buccolingual(parts,planeZ);
  }
  if(p.appliance>.001){
    for(const part of applianceParts(p,{cut,posterior})){
      // Allow room for the more pronounced palatal guide. The teeth in the
      // two Type III demos start and finish in the same positions.
      if(p.id==='deep')parts.push({...part,y:seatOffset,pitch:seatPitch});
      else parts.push(!posterior&&seatZ(p)?{...part,z:seatZ(p)}:part);
    }
  }
  // In the open bite cutaway let the posterior contacts show through the
  // dorsum while the tip remains fully visible over the anterior shelf.
  if(reveal)for(const part of tongue)parts.push({...part,reveal:.63*p.appliance,alpha:.999});
  return parts;
}
