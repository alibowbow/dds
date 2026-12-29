// A small studio light field generated from normals, shared by the
// hardware and software renderers. No image or environment map downloads.
const {abs,min,max,sqrt,exp}=Math;
// Pigment and the area-light reflection are kept separate so a coloured
// transparent shield never turns its own highlights into opaque paint.
const base=[
  // R, G, B, specular gain and edge return
  [246,238,224,68,33], [227,112,119,45,18], [199,78,92,37,15],
  [218,94,105,61,18], [232,209,176,23,15],
  [8,99,185,151,87], [9,142,194,139,91], [14,132,210,138,91],
  [7,94,178,135,83], [39,177,221,64,40], [28,156,225,137,83],
  [240,199,140,7,5], [235,126,132,7,5], [201,86,103,9,6]
];
export const materials=['enamel','gingiva','tongue','lip','root','cobalt',
  'accent','active','resin','slice','bead','dentin','lipCut','tongueCut'];
export const materialId=Object.fromEntries(materials.map((s,i)=>[s,i]));
const sq=x=>x*x;
const rect=(x,y)=>1/(1+sq(sq(x))+sq(sq(y)));
export const size=208;
let atlas;
export function studio(){
  if(atlas)return atlas;
  const N=size;
  const a=atlas=new Uint8ClampedArray(16*N*N*4);
  // Equal-area normal atlas with softboxes, a narrow kicker and curved
  // cards. An object rotating under the lights keeps a stable highlight.
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    const u=2*i/(N-1)-1,v=2*j/(N-1)-1;
    const d=u*u+v*v,f=d>1?1/sqrt(d):sqrt(2-d);
    const x=u*f,y=v*f,z=max(0,1-d),edge=1-z;
    const key=max(0,-.505*x+.636*y+.583*z);
    const fill=max(0,.745*x+.12*y+.656*z);
    const rim=edge*edge*(.42+.58*edge);
    const ambient=.396+.382*key+.123*fill+.278*z+.052*y;
    const box=rect((x+.3+.18*y)/.208,(y-.315-.06*x)/.116);
    const window=rect((x+.285+.11*y)/.113,(y-.29-.04*x)/.034);
    const stripe=rect((x-.44-.21*y)/.041,(y-.137)/.283);
    const ribbon=rect((y-.646+.18*x*x)/.039,(x+.035)/.64);
    const pool=exp(-6*sq(x+.24)-8*sq(y-.36));
    const lower=rect((x+.418)/.36,(y+.484-.05*x)/.035);
    const twin=rect((x+.466+.13*y)/.028,(y-.19)/.127);
    const kicker=rect((x-.73+.06*y)/.032,(y-.12)/.29);
    const shine=.33*box+.77*window+.42*stripe+.38*ribbon+.205*lower+
      .147*pool+.37*twin+.35*kicker;
    const softbox=rect((x+.078+.1*y)/.089,(y-.155-.09*x)/.043);
    const twinBar=rect((x-.287-.17*y)/.024,(y-.063)/.15);
    const horizon=rect((x-.115)/.35,(y+.085+.12*x)/.022);
    const panel=rect((y-.15+.1*x)/.022,(x+.17)/.37);
    const blueEdge=rect((y+.065+.083*x)/.025,(x+.15)/.51);
    for(let k=0;k<base.length;k++){
      const mat=base[k],resin=k>=5&&k<=10,soft=k>=1&&k<=3;
      const index=4*((j+(k>>2)*N)*N*4+i+(k%4)*N);
      let L=ambient,R=0,G=0,B=0;
      let gloss=mat[3]*shine+mat[4]*rim;
      if(resin){
        L=.33+.383*z+.515*key+.108*y+.108*fill;
        G=16*y+15*edge+9*pool;B=42*(1-L)+13+16*edge;
        gloss+=55*blueEdge+21*pool+39*ribbon+66*panel+15*kicker+36*horizon+18*twinBar;
        if(k===9){L=.66+.36*L;gloss*=.5}
      }else if(soft){
        // Warm wrap light across curved mucosa with a sharper wet return.
        L=.25+.74*ambient;
        R=24*(1-L)+7*rim;G=4*pool+3*z;B=9*edge+4*pool;
        gloss+=7*panel+4*pool+10*blueEdge+6*stripe+10*softbox+7*twinBar;
      }else if(k===0){
        L=.178+.782*ambient;
        R=9*(1-key);G=4+6*rim;B=9+17*edge+5*y;
        gloss+=22*stripe+5*panel+4*blueEdge+20*softbox+15*twinBar+3*horizon;
      }else if(k>=11)L=.75+.25*ambient;
      else L=.154+.85*ambient;
      a[index]=.8*(mat[0]*L+R);
      a[index+1]=.8*(mat[1]*L+G);
      a[index+2]=.8*(mat[2]*L+B);
      a[index+3]=gloss;
    }
  }
  return a;
}

// Deterministic, tileable micro-relief. RG are surface slopes and B is
// the fine pigment variation. This texture is generated once, not per frame.
export const grainSize=256;
let texture;
export function grain(){
  if(texture)return texture;
  const n=grainSize,m=n-1,values=new Float32Array(n*n);
  let state=37021;
  const random=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296-.5};
  const grid=Float32Array.from(values,random);
  const sample=(x,y)=>grid[(y&m)*n+(x&m)];
  const value=(x,y,s)=>{
    const i=x&-s,j=y&-s;
    let fx=(x-i)/s,fy=(y-j)/s;
    fx*=fx*(3-2*fx);fy*=fy*(3-2*fy);
    return (1-fy)*((1-fx)*sample(i,j)+fx*sample(i+s,j))+
      fy*((1-fx)*sample(i,j+s)+fx*sample(i+s,j+s));
  };
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)
    values[x+y*n]=.14*sample(x,y)+.54*value(x,y,2)+.33*value(x,y,4)+.25*value(x,y,8);
  const q=texture=new Uint8ClampedArray(n*n*4);
  const h=(x,y)=>values[(y&m)*n+(x&m)];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const j=4*(x+y*n);
    q[j]=128+212*(h(x+1,y)-h(x-1,y));q[j+1]=128+212*(h(x,y+1)-h(x,y-1));
    q[j+2]=128+174*h(x,y)+67*value(x,y,16);q[j+3]=255;
  }
  return q;
}

// All model, comparison and overlay views use this same camera transform.
export function transform(part,view){
  const {x=0,y=0,z=0,pitch=0,yaw=0,flip=1,mirror=1}=part;
  const {az,el}=view;
  const H=Math.sin(az),C=Math.cos(az),V=Math.sin(el),D=Math.cos(el);
  const tx=C*x-H*(z-12),tz=H*x+C*(z-12),ty=D*y-V*tz,depth=V*y+D*tz;
  const a=Math.cos(yaw-az),b=Math.sin(yaw-az),c=Math.cos(pitch),d=Math.sin(pitch);
  // Resolve coincident resin end caps deterministically in the depth buffer.
  // Only depth changes. Projection, contact coordinates and thickness do not.
  const bias=part.section?({rim:.009,bead:.007,guide:.005,shield:.003}[part.part]||0):0;
  return [a*mirror,V*b*mirror,-D*b*mirror,
    b*d*flip,(D*c-V*a*d)*flip,(V*c+D*a*d)*flip,
    b*c,-D*d-V*a*c,-V*d+D*a*c,tx,ty,depth+bias];
}

// Paired samples distributed over a spiral. A repeated ring of fixed-radius
// taps produces visible concentric bands at the margin at high zoom.
export const horizon=Array.from({length:10},(_,i)=>{
  const radius=[.21,.48,.30,.85,.62,1.03,.14,1.39,.39,1.78][i];
  const a=i*2.399963;
  return [radius*Math.cos(a),radius*Math.sin(a)];
});
