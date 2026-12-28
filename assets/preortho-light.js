// A small studio light field generated from normals, shared by the
// hardware and software renderers. No image or environment map downloads.
const {abs,min,max,sqrt,exp}=Math;
const base=[
  // linearised studio tints in display space, gloss, edge reflection
  [241,234,222,39,25], [228,123,131,43,19], [206,90,108,35,18],
  [225,103,115,52,21], [241,213,171,23,16],
  [7,97,183,124,75], [12,139,192,121,75], [26,155,237,123,74],
  [14,105,204,106,67], [72,195,238,68,48], [22,159,227,128,74],
  [247,209,158,4,8], [241,130,136,5,2], [213,100,118,5,2]
];
export const materials=['enamel','gingiva','tongue','lip','root','cobalt',
  'accent','active','resin','slice','bead','dentin','lipCut','tongueCut'];
export const materialId=Object.fromEntries(materials.map((s,i)=>[s,i]));
const squared=x=>x*x;
const rect=(x,y)=>1/(1+squared(squared(x))+squared(squared(y)));
export const size=192;
let atlas;
export function studio(){
  if(atlas)return atlas;
  // Lambert equal area projection gives a generous footprint to glancing
  // highlights. Four by four square tiles. RGB uses a little headroom.
  const N=size;
  const a=atlas=new Uint8ClampedArray(16*N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    let u=2*i/(N-1)-1,v=2*j/(N-1)-1;
    const d=u*u+v*v,f=d>1?1/sqrt(d):sqrt(2-d);
    const x=u*f,y=v*f,z=max(0,1-d);
    const key=max(0,-.5*x+.65*y+.57*z);
    const bounce=max(0,.735*x+.19*y+.65*z);
    const rim=(1-z)**3;
    const ambient=.484+.32*key+.11*bounce+.253*z+.053*y;
    const box=rect((x+.29+.18*y)/.214,(y-.34-.04*x)/.103);
    const window=rect((x+.235+.12*y)/.093,(y-.29-.04*x)/.037);
    const strip=rect((x-.47-.21*y)/.05,(y-.14)/.274);
    const roll=rect((y-.70+.19*x*x)/.045,(x+.035)/.55);
    const pool=exp(-5*squared(x+.24)-7*squared(y-.36));
    const lower=rect((x+.43)/.35,(y+.49-.05*x)/.042);
    const shine=.43*box+.69*window+.405*strip+.38*roll+.17*lower+.23*pool;
    for(let k=0;k<base.length;k++){
      const mat=base[k],resin=k>=5&&k<=10,soft=k>=1&&k<=3;
      const index=4*((j+(k>>2)*N)*N*4+i+(k%4)*N);
      let L=ambient,R=0,G=0,B=0;
      let gloss=mat[3]*shine+mat[4]*rim;
      if(resin){
        // Deep blue transmission, cool grazing reflections and two narrow
        // highlights that follow the continuously rounded mould surfaces.
        L=.47+.36*z+.37*key+.21*y+.125*bounce;
        G=18*y+11*(1-z);B=34*(1-L)+12;
        gloss+=27*rect((y+.045+.09*x)/.021,(x+.15)/.49)+20*pool+18*roll;
      }else if(soft){
        L=.275+.70*ambient;
        R=24*(1-L)+6*rim;B=8*(1-z);
        gloss+=4*pool;
      }else if(k===0){
        L=.157+.842*ambient;
        R=9*(1-key); G=4+6*rim; B=6+15*(1-z)+5*y;
      }else if(k>=11)L=.72+.28*ambient;
      a[index]=.8*(mat[0]*L+R+gloss*.98);
      a[index+1]=.8*(mat[1]*L+G+gloss);
      a[index+2]=.8*(mat[2]*L+B+gloss*1.03);
      a[index+3]=255;
    }
  }
  return a;
}

// All model, comparison and overlay views use this same camera transform.
export function transform(part,view){
  const {x=0,y=0,z=0,pitch=0,yaw=0,flip=1,mirror=1}=part;
  const {az,el}=view;
  const H=Math.sin(az),C=Math.cos(az),V=Math.sin(el),D=Math.cos(el);
  const tx=C*x-H*(z-12),tz=H*x+C*(z-12),ty=D*y-V*tz,depth=V*y+D*tz;
  const a=Math.cos(yaw-az),b=Math.sin(yaw-az),c=Math.cos(pitch),d=Math.sin(pitch);
  return [a*mirror,V*b*mirror,-D*b*mirror,
    b*d*flip,(D*c-V*a*d)*flip,(V*c+D*a*d)*flip,
    b*c,-D*d-V*a*c,-V*d+D*a*c,tx,ty,depth];
}
