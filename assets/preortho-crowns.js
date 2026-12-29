import {patch} from './preortho-mesh.js?v=6';

// Tooth frame: +X distal, +Y toward the opposing arch, +Z labial/buccal.
// Colour and fine relief are separate from the original occlusal targets.
const {sin,cos,PI,abs,pow,min,max,exp,sqrt}=Math;
const bell=x=>exp(-x*x);
const signed=(v,n)=>Math.sign(v)*pow(abs(v),n);
const smooth=(a,b,v)=>{const t=max(0,min(1,(v-a)/(b-a)));return t*t*(3-2*t)};

function anterior(w,d,h,i,s){
  const canine=i===2, upper=s>0, lateral=i===1;
  // Round the distal angle more than the mesial angle. The incisal edge is
  // a narrow closed ribbon with shallow lobes, not a flat circular cap.
  return patch(46,72,true,(u,t)=>{
    const v=min(1,t*46/42),cap=max(0,(t*46-42)/4);
    const a=2*PI*u,x=signed(sin(a),canine?.86:upper?.66:.71),z=signed(cos(a),.78);
    const end=smooth(.79,1,v),bulge=smooth(0,canine?.49:.56,v);
    const ax=abs(x), sx=x>0?1:0;
    const corner=(upper?(lateral?.124:.084):.065)*(.69+.58*sx);
    const span=canine?.65+.35*bulge-.94*pow(v,5.4):
      (upper?.68:.64)+(upper?.32:.36)*bulge-(lateral?.14:.097)*end;
    const depth=.76+.24*bulge-.83*pow(v,2.62)-.057*end;
    const ridge=bell(4*x), lobes=bell((ax-.32)*9);
    const labial=(canine?.054*ridge-.014*bell(5*(ax-.5)):
      .015*ridge-.018*lobes+.006*bell((ax-.59)*8))*(upper?1:.75);
    const marginal=bell((ax-.72)*7);
    const lingual=(.119*bell((v-.64)*4.9)*(1-ax*ax)-.049*marginal*bell((v-.56)*4)
      -.062*bell((v-.3)*6)*bell(2.5*x))*(upper?1:.73);
    const contour=((z>0?labial:lingual)+.064*bell((v-.33)*3.4))*sin(PI*v);
    const edge=canine?.062*ax*sin(PI*v)**2+.026*ax*end:
      end*(corner*pow(ax,5.8)+.012*lobes+.008*x*(lateral?1:.43)-.0069*bell(7*x));
    const Y=h*(v-edge+.01*cap)+.76*x*x*pow(1-v,4);
    const X=w*(.5*x*span+(canine?-.046*v*v:.009*x*x*v));
    const Z=d*(.5*z*depth*(1-cap)+contour);
    const ao=1-.069*(1-bulge)-.069*pow(ax,6)-.005*end+
      .009*ridge-.008*lobes+.006*sin(11*x+v*1.82)*sin(v*PI);
    return [X,Y,Z,ao];
  });
}

// Arc of the marginal ridges and the occlusal table. Positions are
// normalised to the width and depth of the individual crown.
const patterns=[
  // Upper primary first, second and first permanent molar.
  [[-.45,.47,1.04],[.41,.42,.71],[-.31,-.47,1],[.44,-.41,.46]],
  [[-.48,.47,1],[.44,.42,.91],[-.4,-.5,1.02],[.48,-.46,.82]],
  [[-.48,.49,1],[.43,.41,.92],[-.4,-.5,1.04],[.51,-.44,.84]],
  // Lower primary first has two buccal cusps. The following molars
  // carry a distinct smaller distal cusp.
  [[-.45,.44,.93],[.39,.46,.96],[-.43,-.43,1],[.39,-.46,.85]],
  [[-.55,.48,.99],[.09,.52,.95],[.62,.24,.8],[-.47,-.46,1.02],[.38,-.48,.98]],
  [[-.56,.47,.98],[.081,.53,.94],[.61,.25,.82],[-.45,-.46,1.03],[.38,-.48,.99]]
];
function posterior(w,d,h,i,s) {
  const upper=s===1,first=i===3;
  const peaks=patterns[(upper?0:3)+i-3];
  const rows=60,wall=23;
  return patch(rows,96,true,(u,v)=>{
    const a=2*PI*u, t=min(1,v*rows/wall);
    const r=v*rows<wall?.786+.214*sin(PI*t*.998)+.033*t:.82*(1-v)*rows/(rows-wall);
    const x=r*signed(sin(a),upper?.72:.74),z=r*signed(cos(a),.734);
    const inside=smooth(.35,1,t);
    // Neck, buccal developmental depressions and the narrower distal face.
    const neck=first?.062:.029;
    const swell=neck*bell((t-.33)*6)*bell((x+.39)*3)*max(0,z);
    const buccal=(z>=0?bell((x+(upper?.04:first?.01:.222))*10)
      +(upper||first?0:.9*bell((x-.417)*11)):bell((x-.05)*11));
    const wallGroove=.046*buccal*smooth(.26,.91,t)*smooth(.43,.81,abs(z));
    const X=x*(1-.036*max(0,-z))+(upper?.048*z:-.016*z)*inside;
    const Z=z*(1-.076*max(0,x)-wallGroove)+swell;
    let y=.864*t,shade=.99-.118*(1-t)-.065*wallGroove*18;
    if(inside>0) {
      let cusp=0;
      for(const [cx,cz,height] of peaks){
        const dx=(x-cx)*(cx>.56?3.75:3.12),dz=(z-cz)*3.35;
        const q=height*exp(-dx*dx-dz*dz);
        cusp+=q;
      }
      const mid=upper?-.05-.096*sin(6*x)+.12*x:.054*sin(8*x)-.034;
      const transverse=bell((z-mid)*13)*bell(x*1.43);
      const mesial=bell((x+(upper?.045:first?.02:.22)+.076*sin(8*z))*14)*bell((z-.32)*2.83);
      const distal=upper?bell((x-.30-.5*z)*14)*bell((z+.32)*3.3):
        (first?0:bell((x-.39-.16*z)*15)*bell((z-.27)*3.25));
      const lingual=bell((x-.04-.155*z)*15)*bell((z+.4)*3);
      const bridge=upper?bell((x-.87*z)*5)*bell((z+.02)*2.7):0;
      const pit=bell(15*(x+.16))*bell(12*z)+.7*bell(16*(x-.32))*bell(13*(z+.06));
      const grooves=min(1.3,transverse*(1-.84*bridge)+.8*mesial+.74*lingual+.82*distal+.52*pit);
      const fossa=bell(2.15*x)*bell(3.55*z);
      const ridge=.044*bell((abs(x)-.707)*10)*bell(3*z);
      const relief=.152*cusp+.049*bridge+ridge-.033*fossa-.038*grooves;
      y+=inside*relief;
      shade+=inside*(.027*cusp-.17*grooves-.07*fossa-.061*pit);
    }
    return [w*.5*X,h*min(1.0215,y),d*.5*Z,shade];
  });
}

export function crown(w,d,h,i,s) {
  const mesh=i<3?anterior(w,d,h,i,s):posterior(w,d,h,i,s);
  // Close the cervical end. Otherwise the buccolingual saw plane would
  // leave an open polyline, with an apparent triangular hole in the crown.
  const n=mesh.cols;
  const faces=new Uint16Array(mesh.faces.length+3*(n-2));
  faces.set(mesh.faces);
  for(let j=1,k=mesh.faces.length;j<n-1;j++,k+=3)faces.set([0,j+1,j],k);
  mesh.faces=faces;
  // Store the intrinsic crown coordinate, since the deep bite hinge bakes
  // lower teeth into the jaw frame. Pigment must follow the enamel.
  const q=mesh.points, tone=mesh.tone=new Float32Array(q.length/7);
  for(let j=0;j<q.length;j+=7){
    const x=q[j]/w, f=q[j+1]/h, z=q[j+2]/d;
    const flutes=i<3?.036*cos(19*x+1.7*f)*smooth(.55,.99,f):0;
    tone[j/7]=max(0,min(1,f+flutes-.017*sin(22*z+1.3*x)));
  }
  return mesh;
}
