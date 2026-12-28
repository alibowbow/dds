import {patch} from './preortho-mesh.js?v=4';

// Upper cast. The palate is continuous with the gingiva and remains in the
// maxillary frame. Its surface relief is illustrative, not a scanned palate.
const {max,min,sqrt,sin,cos,PI,exp,abs}=Math;
const bell=x=>exp(-x*x);
const blend=(a,b,t)=>a+(b-a)*t;
const smooth=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const cache=new Map();

export function palate(p,cut=false){
  const deep=p.id==='deep';
  // Translate a single rigid mesh with the upper cast during opening.
  const lift=deep?0:p.space*.41;
  const key=Boolean(cut);
  if(cache.has(key))return cache.get(key).map(part=>({...part,y:lift}));
  const roof=14.48;
  function sample(x0,v,outer){
    const z=-7.2+34.1*sin(v*PI*.5);
    const limit=22.35*sqrt(max(0,1-(z/26.9)**2));
    const x=x0*limit,ax=abs(x);
    const radial=(x/22.35)**2+(max(0,z)/26.9)**2;
    const mucosa=1.24+4.08*radial**1.74;
    let y=roof-mucosa;
    // Paired rugae fade before the palatal gingival margin. Small variation
    // between the two sides avoids a repeating or mirror-stamped pattern.
    const raphe=bell(x/.52)*smooth((z+6)/5)*smooth((22-z)/4);
    const papilla=bell(x/1.28)*bell((z-21.67)/2.22);
    let rugae=0;
    if(!outer&&z>3&&z<24)for(let j=0;j<5;j++){
      const shift=x>0?.58:-.57;
      const center=20.4-j*2.8-.21*ax+.77*sin(.68*ax+j*2.2+shift)+.59*x0;
      const edge=7+j*1.9+1.9*sin(j*3.3+shift);
      rugae+=bell((z-center)/.66)*smooth((ax-.7)/2.4)*smooth((edge-ax)/3);
    }
    const detail=.18*raphe+.68*papilla+.34*rugae;
    y-=detail;
    const shade=.89+.11*radial+.064*detail-.015*cos(.84*x)*sin(1.29*z);
    return [x,outer?roof-.14*radial:y,z,outer?.95:shade];
  }
  const half=cut?1:2;
  const surface=patch(68,44*half,false,(u,v)=>sample(half*u-1,v,false));
  const top=patch(36,18*half,false,(u,v)=>sample(half*u-1,v,true));
  function wall(x0,v,f){
    const a=sample(x0,v,false),b=sample(x0,v,true);
    return [a[0],blend(a[1],b[1],f),a[2],.94-.082*bell((f-.08)*14)];
  }
  const back=patch(8,44*half,false,(u,v)=>wall(half*u-1,0,v));
  const parts=[surface,top,back].map(mesh=>({mesh,material:'gingiva'}));
  if(cut)parts.push({mesh:patch(68,9,false,(u,v)=>wall(0,v,u)),material:'lipCut'});
  cache.set(key,parts);
  return parts.map(part=>({...part,y:lift}));
}
