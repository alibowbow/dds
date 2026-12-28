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

// The rim clears the incisal edges before the crossbite changes direction.
// Guidance is a separate scene from the hypothetical bite after removal.
export function pose(id, step) {
  const open = ease(step,.15,.78) * (1-ease(step,2.50,2.94));
  const appliance = ease(step,.62,.96) * (1-ease(step,2.10,2.48));
  const guide = ease(step,1.05,1.90);
  const change = ease(step,2.08,2.82);
  const cross = id === 'cross';
  const initial = {overjet:2.3, deep:5.45, crowd:1.7, open:-5.1, cross:2.1}[id];
  const overlap = mix(initial, id==='open' ? .65 : id==='deep' ? 3.1 : 1.9, change);
  const tipU = cross ? mix(-.245,.115,change) : id==='overjet' ? mix(.444,.15,change) : id==='deep' ? .155 : .102;
  const tipL = cross ? mix(.20,-.018,change) : .045;
  // Release the functional forward slide while the incisal edges are clear.
  // The trainer can then seat without pulling the mandible backwards.
  const protrusion = cross ? 3.6*(1-ease(step,.32,.74)) : 0;
  const crowd = id==='crowd' ? 1-.72*change : 0;
  const space = (max(id==='open'?3.1:1.8,initial)+2.9-1.22*guide)*open;
  const resting = ease(step,.08,.8);
  const lipTrap = id==='overjet' ? 1-ease(step,.01,.5) : 0;
  const tongueFront = id==='open' ? 1-ease(step,.12,.72) : 0;
  return {id, step, overlap, tipU, tipL, protrusion, crowd, space, resting, lipTrap, tongueFront, open, appliance, guide, change};
}

// Parametric surfaces. Each vertex stores position, surface normal and local shade.
function patch(rows, cols, ring, sample) {
  const stride = ring ? cols : cols+1, count=(rows+1)*stride;
  const points = new Float32Array(count*7), faces = new Uint16Array(6*rows*cols);
  let k=0;
  for (let j=0; j<=rows; j++) for (let i=0; i<stride; i++) {
    const n=j*stride+i, b=j*stride+(i+1)%stride;
    const [x,y,z,ao=1] = sample(i/cols,j/rows);
    points[7*n]=x; points[7*n+1]=y; points[7*n+2]=z; points[7*n+6]=ao;
    if (j<rows && i<cols) {
      faces[k++]=n; faces[k++]=b; faces[k++]=n+stride;
      faces[k++]=b; faces[k++]=b+stride; faces[k++]=n+stride;
    }
  }
  for (let j=0; j<=rows; j++) for (let i=0; i<stride; i++) {
    const n=(j*stride+i)*7, a=n-(i ? 7 : ring ? 7-stride*7 : 0);
    const b=n+(i+1<stride ? 7 : ring ? 7-stride*7 : 0);
    const c=j ? n-stride*7 : n, d=j<rows ? n+stride*7 : n;
    const u=points[b]-points[a],v=points[b+1]-points[a+1],w=points[b+2]-points[a+2];
    const l=points[d]-points[c],m=points[d+1]-points[c+1],h=points[d+2]-points[c+2];
    const x=v*h-w*m, y=w*l-u*h, z=u*m-v*l, inv=1/(sqrt(x*x+y*y+z*z)||1);
    points[n+3]=x*inv; points[n+4]=y*inv; points[n+5]=z*inv;
  }
  return {points,faces};
}

// Incisors, primary canine and molars, first permanent molar on each side.
const upper = [[8.45,5.9,10.6],[6.65,5.5,9.2],[6.8,6.5,9.3],[7.5,8.9,7.1],[9.5,9.8,7.4],[10.5,10.9,7.7]];
const lower = [[5.65,5.4,9.4],[6.15,5.65,9.5],[6.4,6.1,9.1],[7.85,8.35,7.2],[9.95,9.1,7.2],[11.1,10.2,7.5]];
function incisor(w,d,h,canine) {
  return patch(25,36,true,(u,t)=>{
    const v=min(t*25/23,1), cap=clamp((t*25-23)*.5);
    const a=2*PI*u, x=signed(sin(a),canine ? .86 : .67), z=signed(cos(a),.82);
    const edge=ease(v,.89,1), neck=ease(v,0,.43);
    const span=canine ? .69+.31*neck-.98*pow(v,6) : .65+.35*neck-.14*edge;
    const depth=.78+.22*neck-.76*pow(v,2.6)-.10*edge;
    const fossa=z<0 ? .15*bell((v-.61)*4)*bell(1.8*x) : 0;
    const lobe=z>0 ? .025*bell(3*x)+.012*cos(8*x) : 0;
    const contour=(fossa+lobe+.075*bell((v-.4)*3))*sin(PI*v);
    const corner=canine ? .085*abs(x)*sin(v*PI)**2 : edge*(.076*pow(x,6)-.007*cos(x*9));
    return [w*.5*x*span,h*(v-corner+.01*cap),d*(.5*z*depth+contour)*(1-cap),
      1-.18*(1-neck)-.135*pow(abs(x),5)-.025*edge];
  });
}

function molar(w,d,h,fifth) {
  return patch(25,40,true,(u,v)=>{
    const a=u*2*PI, t=min(v/.68,1), r=v<=.68 ? .82+.18*sin(PI*t) : .82*(1-v)/.32;
    const x=signed(sin(a),.7)*r, z=signed(cos(a),.72)*r;
    let cusps=0;
    for (const i of [-1,1]) for (const j of [-1,1])
      cusps+=bell(3.1*(x-.47*i))*bell(3.4*(z-.44*j))*(i===1 ? .93 : 1);
    if (fifth) cusps+=.6*bell(4*(x-.74))*bell(4*(z-.19));
    const pit=bell(11*(z-.045*sin(6*x)))+.8*bell(11*x);
    const relief=(.15*cusps-.038*pit)*ease(t,.48,1);
    return [w*.5*x,h*(.875*t+relief),d*.5*z,1-.18*(1-t)-.064*pit*ease(t,.58,.92)-.08*pow(x,6)];
  });
}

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
      mesh:i<3?incisor(w,d,h,i===2):molar(w,d,h,i>3&&s<0)};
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
  const posterior=(3.22+(p.id==='open'?1.85:0)-1.28*p.guide)*p.open;
  const separation=mix(posterior,p.space,front);
  // Calibrated cusp clearance at the two illustrated closing positions.
  const relief = i<3 ? 0 : mix([.12,.37,.67][i-3],[-.15,.49,-.09][i-3],p.protrusion/3.6);
  const eruption = (i===1 ? .49+crowd*1.12 : i===2 ? .23 : 0);
  const tip=s*(separation*.5-front*p.overlap*.5+eruption-relief*.5);
  return {
    x:(width+offset)*sin(a), y:tip+s*h*cos(tilt),
    z:(length+offset)*cos(a)+(s<0?p.protrusion:0),
    mirror:side, yaw:Math.atan2(length*sin(a),width*cos(a))+swivel, pitch:-s*tilt, flip:-s
  };
}

// Scalloped gingival margin with interdental papillae and rounded cast base.
function gum(arch,poses,p,cut) {
  const {s,width,length,teeth}=arch;
  const end=teeth.at(-1).end+.12, height=14.5+p.space*.41;
  let column;
  return patch(cut?72:144,24,true,(u,v)=>{
    if (!u) {
      const a=(cut?v-1:v*2-1)*end, t=abs(a), row=poses[a<0?0:1];
      let i=0;
      while (i<5 && t>teeth[i].end) i++;
      const {center,start,end:last}=teeth[i], f=clamp((t-start)/(last-start));
      const j=f<.5?max(0,i-1):min(5,i+1);
      const blend=abs(.5-f);
      const papilla=pow(abs(2*f-1),2.2);
      const depth=mix(teeth[i].d,teeth[j].d,blend)*.48;
      const neck=mix(s*row[i].y,s*row[j].y,blend)-1.26-1.6*papilla;
      const taper=sqrt(max(.0001,1-pow(max(0,(t-end+.155)/.155),2)));
      const skew=s===1?p.crowd*(1.26*bell((a-teeth[0].center)*6.6)-2.9*bell((t-teeth[1].center)*6.6)):0;
      column={ca:cos(a),sa:sin(a),depth,neck,papilla,taper,skew};
    }
    const {ca,sa,depth,neck,papilla,taper,skew}=column;
    const c=cos(u*2*PI), q=sin(u*2*PI), h=.5+.5*signed(q,.58);
    const radius=depth+.62+.48*bell((h-.38)*5)-.36*papilla;
    const d=signed(c,.56)*radius*taper + skew*(1-h);
    const y=mix((height+neck)*.5,mix(neck,height,h),taper);
    return [(width+d)*sa,s*y,(length+d)*ca+(s<0?p.protrusion:0),
      .98-.09*papilla-.10*bell(6*h)-.05*bell(3*(h-.7))+.009*sin(87*v+4*q)*cos(26*u)];
  });
}

// The three sweeps depict the soft outer wall, occlusal rim and inner guide.
// The tongue shelf is shown inside the arch. Dimensions are schematic.
function trainer(p,cut) {
  const focus = {deep:'rim',cross:'guide',open:'shelf',overjet:'shield',crowd:'shield'}[p.id];
  function sweep(part) {
    const window=p.id==='open'&&part==='rim';
    return patch(cut?50:100,24,true,(u,v)=>{
      const a=(v*(cut?1:2)-1)*1.85, t=2*PI*u;
      const x=signed(cos(t),.42), y=signed(sin(t),.63);
      const endTaper=sqrt(max(.0001,1-pow(max(0,1-(cut?v*12:min(v,1-v)*24)),2)));
      const taper=endTaper*(window?ease(abs(a),.62,.79):1);
      const front=bell(a*1.9), notch=bell(a*8);
      const extra=bell(a*1.48)*(p.id==='overjet'?3.25:p.id==='cross'?1.95:.55);
      let d, h;
      if (part==='rim') {
        d=(5.9+.46*extra)*x*taper+.54*extra;
        // Type II leaves an incisor window and supports posterior biting.
        h=(window?1.87:.93-.17*front)*y*taper;
      } else if(part==='shield') {
        const inside=ease(-x,0,.77);
        const lowerRamp=p.id==='cross' ? (2.22+2.63*inside)*front*ease(-y,0,.52) : 0;
        const upperRamp=p.id==='overjet' ? 1.84*inside*front*bell((y-.55)*2.6) : 0;
        d=5.93+extra+1.02*x*taper+.27*y-lowerRamp-upperRamp;
        const scallop=1.03*bell((abs(a)-.4)*6);
        h=(7.18-1.54*notch+scallop+.75*cos(5*a))*y*taper;
      } else {
        const ramp=p.id==='cross'?2.04*front*ease(y,0,.68):0;
        d=-5.23+.93*x*taper+ramp;
        h=(4.48+1.36*front)*y*taper;
      }
      return [(24.1+d)*sin(a),h,(27.2+d)*cos(a),.99];
    });
  }
  // A horseshoe-shaped lingual shelf supports the tongue above the tray.
  const shelf=patch(cut?34:68,24,true,(u,v)=>{
    const a=(v*(cut?1:2)-1)*1.55;
    const r=3.65*signed(cos(2*PI*u),.52)-2.85;
    const w=14.2+r+3.9*abs(sin(a));
    return [w*sin(a),1.45+.68*sin(2*PI*u)+.09*r,(21.85+r)*cos(a)];
  });
  const layers=[];
  for(const part of ['shelf','guide','rim','shield']) {
    const mesh=part==='shelf'?shelf:sweep(part);
    const material=part===focus?'active':'resin';
    layers.push({part,mesh,material,alpha:part===focus ? .56 : part==='shield' ? .28 : .46});
    if(cut && !(part==='rim'&&p.id==='open'))layers.push({part:'cap',mesh:cap(mesh,24),material:'active',alpha:.96});
  }
  return layers;
}

// Simplified root morphology for the transparent-tissue view. All roots use the
// crown's rigid transformation; no independent root translation or resorption.
function makeRoots(w,d,i,s) {
  const single=i<3, maxillary=s===1;
  const length=[12.3,11.7,13.4,9.6,10.5,12.4][i];
  const axes=single?[[0,0,1]]:maxillary?
    [[-.245,.175,.92],[.225,.176,.82],[.026,-.24,1]]:
    [[-.242,0,1],[.247,0,.91]];
  return axes.map(([a,b,h])=>patch(16,22,true,(u,v)=>{
    const angle=2*PI*u, bend=ease(v,.32,1);
    const taper=pow(max(0,1-v**1.25),.58);
    const thick=single?1:1.26-.36*ease(v,.10,.35);
    const x=(single ? .335 : .197)*w*sin(angle);
    const z=(single ? .405 : maxillary ? .225 : .34)*d*cos(angle);
    return [w*a*(.78+.41*v)+x*taper*thick+.8*bend,
      -length*h*v, d*b*(.8+.41*v)+z*taper*thick-.54*bend,.92+.07*v];
  }));
}

// Sagittal section exposes the midline, including the resting lip trap and
// tongue posture. The cut face follows the same cross-section as the volume.
function lips(s,p) {
  const upper=s===1;
  const gap=(p.id==='open'?3.4:p.id==='overjet'?2.15:.7)*(1-p.resting);
  const lipZ=(upper?36.4:34.7)+(p.id==='overjet'?1.9*(1-p.change):0)+
    (upper?0:p.protrusion*1.04)+p.open*(p.id==='overjet'?4.8:3.7);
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
    return [section?0:-14.2*sin(PI*u),s*(gap+dh+.05),lipZ+dz-6*(1-r*r),
      (section?1.045:.99)-.12*bell(17*(v-.37))-.12*(1-f)*bell(v*5)-.11*v];
  }
  return [patch(42,24,false,(u,v)=>sample(u,v,false)),
    patch(42,6,false,(u,v)=>sample(u,v,true))];
}

function tongueMesh(p,cut) {
  const front=p.tongueFront, raise=p.guide;
  const reach=18.3+front*9.7+1.32*raise;
  // First retreat from the gap. Then position the dorsum above the support.
  const tipHeight=(1-front)*(-2.45+6.3*p.open+.81*raise+4.44*raise*(1-p.open));
  const lift=ease(p.step,.3,.68);
  return patch(38,cut?30:44,true,(u,v)=>{
    const a=(cut?PI:2*PI)*u;
    const width=15.65*sqrt(max(0,1-v**3.25));
    const x=-width*sin(a);
    const z=-9.8+(reach+9.8)*v;
    const center=mix(3.3+1.7*raise,tipHeight,ease(v,.32,.99));
    const thick=(7.8-4.1*v-1.5*front)*sqrt(max(0,1-v**6));
    const contact=max(0,sin(a))**2;
    const y=center+thick*cos(a)+.55*contact-.27*bell(x*.43)+
      lift*(1-front)*1.07*bell(6*(v-.77));
    return [x,y,z,.94+.035*contact+.025*sin(57*u)*sin(v*66)];
  });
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
const staticParts=new Map();
export function buildScene(p, archOnly=false, cut=false, roots=false) {
  const parts=[];
  for (const arch of arches) {
    if (archOnly && arch.s<0) continue;
    const poses=(cut?[-1]:[-1,1]).map(side=>arch.teeth.map((tooth,i)=>{
      const transform=toothPose(arch,i,side,p);
      parts.push({mesh:tooth.mesh,material:'enamel',...transform});
      if(roots)for(const mesh of tooth.roots)parts.push({mesh,material:'root',...transform});
      return transform;
    }));
    if(!roots) {
      const mesh=gum(arch,cut?[poses[0],poses[0]]:poses,p,cut);
      parts.push({mesh,material:'gingiva'});
      if(cut)parts.push({mesh:cap(mesh,24),material:'gingiva'});
    }
  }
  const tongue=!archOnly&&(cut||p.id==='open') ? {mesh:tongueMesh(p,cut),material:'tongue'} : null;
  const reveal=cut && p.id==='open' && p.appliance>.001;
  if(tongue&&!reveal) parts.push(tongue);
  if (cut) {
    for(const s of [-1,1]) for(const mesh of lips(s,p))parts.push({mesh,material:'lip'});
  }
  if (p.appliance>.001) {
    const key=p.id+cut;
    if(!staticParts.has(key))staticParts.set(key,trainer(p,cut));
    for(const layer of staticParts.get(key)) parts.push({...layer,alpha:layer.alpha*p.appliance*
      (layer.material==='active' ? .58+.42*p.guide : 1-.3*p.guide)});
  }
  // In the open bite cutaway let the posterior contacts show through the
  // dorsum while the tip remains fully visible over the anterior shelf.
  if(reveal)parts.push({...tongue,reveal:.84*p.appliance,alpha:.999});
  return parts;
}
