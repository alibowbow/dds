import {contactMap,bearing,reaction} from './preortho-load.js?v=5';
import {profile,bead,rimHalf} from './preortho-appliance.js?v=4';
import {deepPose,deepLandmarks,mandibular,rimMid} from './preortho-deep.js?v=5';
import {pose,seatZ} from './preortho-model.js?v=5';

// Animated cutaway for the same pose as the cheek-side 3D view. Anterior is left.
const enamel='M-3 0 Q-12-16-13-33 Q-14-43-10-53 Q-8-64-3-106 Q0-116 3-107 L13-55 C17-48 15-39 11-35 Q4-28 4-5 Q4 2-3 0Z';
const ink='var(--ink-2)', blue='#1672c2', accent='var(--brand-strong)';
const path=(d,fill='none',stroke='none',w=1.6)=>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const group=(s,attr='')=>`<g ${attr}>${s}</g>`;
const label=(x,y,s,align='start',color=ink)=>
  `<text x="${x}" y="${y}" fill="${color}" font-size="14" font-weight="650" text-anchor="${align}">${s}</text>`;
const rule=(x,y,a,b,color=accent)=>
  `<path d="M${x} ${y}L${a} ${b}" stroke="${color}" stroke-width="2" marker-start="url(#tick)" marker-end="url(#tick)"/>`;
const arrow=(d,red=false)=>`<path d="${d}" stroke="${red?'#d84930':'#00796e'}" stroke-width="2.8" fill="none" stroke-linecap="round" marker-end="url(#${red?'pressure':'direction'})"/>`;
const defs=`<defs>
  <linearGradient id="enamel"><stop stop-color="#fbfffe"/><stop offset=".52" stop-color="#fff7e0"/><stop offset="1" stop-color="#e6dfcc"/></linearGradient>
  <linearGradient id="soft" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#f6acaa"/><stop offset="1" stop-color="#d06c7a"/></linearGradient>
  <linearGradient id="plate"><stop stop-color="#6cc7ff"/><stop offset="1" stop-color="#337cd4"/></linearGradient>
  <marker id="tick" viewBox="0 0 3 10" refX="1.5" refY="5" markerWidth="3" markerHeight="7" orient="auto"><path d="M1.5 0V10" stroke="${accent}" stroke-width="1.7"/></marker>
  <marker id="direction" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#00796e"/></marker>
  <marker id="pressure" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="3.6" markerHeight="3.6" orient="auto"><path d="M0 0L8 4 0 8Z" fill="#d84930"/></marker>
</defs>`;

function points(p) {
  return {upper:155-91*Math.sin(p.tipU),lower:181-82*Math.sin(p.tipL)-8.8*p.protrusion,
    top:89+2.7*(p.overlap-p.space),bottom:89-2.7*(p.overlap-p.space)};
}

function incisors(p,trace=false) {
  const {upper,lower,top,bottom}=points(p);
  function tooth(x,y,s,tilt,k) {
    const content=trace ? path(enamel,'none',accent,2.2) :
      path(enamel,'url(#enamel)','#918977')+
      path('M-5-35Q-5-23-1-16Q-1-32 7-39L2-52L0-88L-1-52Z','#e4ad91')+
      path('M-12-35Q-14-20-5-5','none','#fff',2.4);
    return group(content,`transform="translate(${x},${y}) scale(${k},${s*k}) rotate(${tilt*180/Math.PI})"`);
  }
  return tooth(upper,top,1,p.tipU,1)+tooth(lower,bottom,-1,p.tipL,.89);
}

function softTissue(p) {
  const {upper,lower,top,bottom}=points(p);
  const a=upper+Math.sin(p.tipU)*48, b=lower+Math.sin(p.tipL)*45;
  const t=top-46, r=bottom+41;
  const front=p.tongueFront;
  const raise=p.tongueLift??p.guide;
  const x=232-98*front-6*raise-18*raise*(1-p.open),y=101-13*front-8*p.open-36*raise;
  const underside=218+6*p.appliance;
  const gap=(p.id==='open'?17:p.id==='overjet'?14:5)*(1-p.resting);
  const outer=(Math.min(upper,lower)-15)*(1-p.open)+(p.revised?100:80)*p.open;
  const lip=path(`M${outer-6} 7 Q${outer-27} 10 ${outer-23} 29 T${outer-35} ${62-gap}
    Q${outer-43} ${84-gap} ${outer-17} ${82-gap} Q${outer+10} ${81-gap} ${outer} 44 Z`,'url(#soft)','#ca6570',1)+
    path(`M${outer-16} ${84+gap} Q${outer-44} ${85+gap} ${outer-33} ${102+gap}
    Q${outer-20} 133 ${outer-25} 154 Q${outer-12} 167 ${outer+6} 155
    Q${outer+13} 129 ${outer+8+p.lipTrap*45} ${104-28*p.lipTrap}
    Q${outer+5+p.lipTrap*62} ${85+gap-33*p.lipTrap} ${outer-16} ${84+gap}Z`,'url(#soft)','#ca6570',1);
  return lip+
    path(`M${a-32} -5 Q${a-37} ${t+21} ${a-11} ${t} L${a+11} ${t} C${a+26} ${t+13} 193 16 260 9L260 -5Z`,'url(#soft)')+
    path(`M${b-29} 171Q${b-32} ${r-20} ${b-12} ${r}L${b+13} ${r} Q${b+24} ${r+3} ${b+31} 171Z`,'url(#soft)')+
    path(`M284 39 C261 27 ${x+13} ${y-17} ${x} ${y-7}
      Q${x-9} ${y+2} ${x+3} ${y+10}
      C${x+13-9*p.appliance} ${y+16} ${underside} 111 240 122 Q260 134 284 132Z`,'url(#soft)','#ca6570',1.1)+
    label(262,82,'혀','middle','#65293d')+
    (p.appliance<.1?label(30,38,'입술','middle')+path(`M33 44L${outer-24} 58`,'none',ink,1.15):'');
}

// Section outlines share the mould stations and incisal opening with the
// 3D model. Horizontal magnification helps resolve the narrow incisal slot.
function profileDrawing(p,back,worn) {
  const a=profile(p,back?8:0);
  const cross=p.id==='cross',open=p.id==='open';
  const point=([x,y,z])=>[back?68+8*(32-x):166+8.8*(27.2-z-(worn?seatZ(p):0)),89-5.4*y];
  function shape(poly,fill='url(#plate)') {
    if(!poly)return '';
    const d='M'+poly.map(v=>point(v).map(q=>q.toFixed(2)).join(',')).join('L')+'Z';
    return path(d,fill,blue,1.05);
  }
  let device=shape(a.shield)+shape(a.guide)+[a.rim,a.rail,a.ledge].map(r=>shape(r,'#32b8d6')).join('');
  if(cross&&!back)for(let j=0;j<3;j++)device+=shape(bead(a.axis,0,j,p.revised),'#64c5ee');
  const line=d=>path(d,'none',ink,1.15);
  if(back){
    let s=label(4,19,'협측')+label(4,36,'범퍼')+line('M18 41L58 56')+
      label(334,24,'설측 벽','end')+line('M301 30H244L201 69')+
      label(332,157,'혀 받침','end')+line('M306 139L278 130')+
      label(136,158,open?'두꺼운 교합 림':'교합 림','middle')+line('M136 142V93');
    if(worn){
      s+=arrow('M8 83H53',true);
      for(const [i,site] of contactMap(p).molars.entries()){
        if(!bearing(p,site))continue;
        const [x,y]=point(site.tip);
        const [nx,ny]=reaction(site,p.normalMode);
        s+=group(arrow('M'+x+' '+y+'l'+(-36*nx)+' '+(-36*ny)),'opacity="'+p.load+'"');
      }
    }else s+=rule(153,89-5.4*rimHalf(p),153,89+5.4*rimHalf(p));
    return device+s;
  }
  const lead=p.revised?label(7,23,'상순 쪽 개방')+line('M47 30L101 57'):
    label(5,53,'립 범퍼')+line('M31 59H63L99 67');
  const inner=label(334,24,cross?'구개측 비드':'안쪽 유도면','end')+line('M302 30H257L'+(cross?'193 68':'200 56'));
  const below=label(334,152,'혀 받침','end')+line('M294 135L237 134');
  let floor=label(8,157,open?'전치 관통창':p.revised?'기울어진 받침':'전치 교합 림')+
    line(open?'M87 151H155V95':'M101 151H129L149 91');
  if(open)floor+=path('M155 57V121','none','#1c9582',2.6);
  if(worn){
    let s='';
    if(cross&&!p.revised)s+=arrow('M58 43H91',true);
    if(p.id==='overjet')s+=arrow('M53 106H94',true);
    if(open)s+=label(6,157,'전치 관통창')+line('M87 151H155V95');
    for(const site of contactMap(p).incisors){
      if(!bearing(p,site))continue;
      const [x,y]=point(site.tip);
      const [,ny,nz]=reaction(site,p.normalMode);
      s+=group(arrow('M'+x+' '+y+'l'+(-31*nz)+' '+(-31*ny)),'opacity="'+p.load+'"');
    }
    return group(device,'opacity=".91"')+lead+inner+below+s;
  }
  return device+lead+inner+below+floor;
}

export function deviceSection(p,back=false,worn=false) {
  return defs+profileDrawing(p,back,worn);
}

function appliance(p) {
  return group(profileDrawing(p,false,true),'opacity="'+p.appliance+'"');
}

function dimension(p) {
  const {upper:u,lower:l,top:t,bottom:b}=points(p);
  const vertical=p.id==='open';
  const ghost='fill="none" stroke="'+ink+'" stroke-width="1.2" stroke-dasharray="3 3"';
  if(vertical) {
    return `<path d="M${u} ${t}H50M${l} ${b}H50" ${ghost}/>`+rule(50,t,50,b)+
      label(39,88,t<b?'간격':'겹침','end',accent);
  }
  const y=128;
  return `<path d="M${u} ${t}V${y}M${l} ${b}V${y}" ${ghost}/>`+rule(u,y,l,y)+
    label(4,y+4,u<l?'수평피개':'역피개','start',accent);
}

function arch(p,compare) {
  function crowns(c,trace=false) {
    let svg='';
    for(const s of [-1,1]) for(let i=2;i>=0;i--) {
      const x=170+s*[23,65,96][i], y=[40,60,94][i]+(i===1?(p.emerging||0)*1.9:0)+c*(i===1?14:s===1&&i===0?-7:0);
      const tilt=s*([7,35,64][i]+c*[-26,23,0][i]);
      const crown=path('M-21-4Q-22-13-11-15Q1-19 14-14Q23-10 21-2Q17 11 1 14Q-15 13-21-4Z',trace?'none':'url(#enamel)',trace?accent:'#918977');
      svg+=group(crown+(trace?'':path('M-14-3Q-2 6 12-4','none','#d1bfa1',2)),`opacity="${i===1?1-(p.emerging||0)*.155:1}" transform="translate(${x} ${y}) rotate(${tilt}) scale(${i===0?1:.84})"`);
    }
    return svg;
  }
  const shield=path('M39 125 Q55-4 170 7Q286-4 301 125','none',blue,9)+
    path('M94 121Q106 79 170 70Q234 79 246 121','none','#71c7fd',11)+
    label(170,153,'볼 쪽 차폐벽','middle',accent)+path('M112 148L42 119M228 148L298 119','none',ink,1.15)+
    group(arrow('M12 89h27',true)+arrow('M328 89h-27',true),`opacity="${p.appliance}"`);
  return path('M69 124Q78 43 170 41Q262 43 271 124','none','#e78c93',50)+crowns(p.crowd)+
    (compare?group(crowns(1,true),'stroke-dasharray="4 3"'):'')+
    (p.appliance>.1?group(shield,`opacity="${p.appliance}"`):label(170,145,'앞니 배열','middle',accent));
}

export function section(p,compare) {
  if(p.id==='deep')return defs+deepSection(p,compare);
  if(p.id==='crowd') return defs+arch(p,compare);
  const marks=compare?group(incisors(pose(p.id,0,p.revised),true),'stroke-dasharray="4 3" opacity=".8"'):'';
  return defs+softTissue(p)+incisors(p)+marks+
    (p.appliance>.01?appliance(p):dimension(p));
}

// Keep a fixed maxillary reference. The mandible, incisors, posterior
// segment, rim and dotted baseline use the same motion as the 3D model.
function deepSection(p,compare) {
  const X=z=>245-6.17*z,Y=y=>74-3.8*y;
  const xy=([y,z])=>X(z).toFixed(2)+' '+Y(y).toFixed(2);
  const initial=deepPose(0),now=deepLandmarks(p);
  const {upper:u,lower:l}=now,top=Y(u[0]),bottom=Y(l[0]);
  const gold='#ae610a';
  // Root lengths are abbreviated in this strip so both dental arches fit
  // through the entire opening cycle. Edge positions remain unscaled.
  const anterior='M-3 0 Q-13-18-12-36 Q-9-51-3-78 Q0-86 3-78 L12-42 Q16-33 10-28 Q4-20 4-4 Q3 1-3 0Z';
  const molar='M-21-26 Q-26-2 -15-1 Q-8 1 -3-3 Q3-6 9-2 Q18 2 21-4 Q25-11 21-26 Q18-35 10-38 L-8-38 Q-19-36-21-26Z';
  function drawRow(q,ghost){
    const {upper,lower,molars}=deepLandmarks(q);
    function crown(at,s,a,d,scale=1) {
      const item=path(d,ghost?'none':'url(#enamel)',ghost?accent:'#908878',ghost?1.9:1.25);
      const angle=Math.atan2(Math.sin(a)*6.17,Math.cos(a)*3.8)*180/Math.PI;
      return group(item,'transform="translate('+xy(at)+') rotate('+angle+') scale('+scale+' '+s*scale+')"');
    }
    let svg='';
    if(!ghost){
      svg+=path('M50 32Q77 13 133 29L278 29Q300 33 298 46L134 47Q99 33 59 44Z','url(#soft)');
      const gums=molars.map(m=>xy(m.neck));
      const base=molars.map(m=>xy(m.base)).reverse();
      svg+=path('M'+xy(now.gingiva)+'L'+gums.join('L')+'L'+base.join('L')+'L'+xy(mandibular(p,-13,25.45))+'Z','url(#soft)');
    }
    for(const [j,m] of molars.entries()){
      const size=[.83,.94,1.05][j];
      if(!ghost)svg+=crown([0,[15.88,7.97,-2.03][j]],1,0,molar,size);
      if(!ghost||p.growth>0)svg+=crown(m.tip,-1,-q.jaw,molar,size);
    }
    svg+=crown(lower,-1,-q.jaw-q.tipL,anterior,.71);
    if(!ghost||p.inclination>0)svg+=crown(upper,1,q.tipU,anterior,.8);
    const jaw=[mandibular(q,-13,26),mandibular(q,-13,-5)];
    if(!ghost||p.growth>0)svg+=path('M'+xy(jaw[0])+'L'+xy(jaw[1]),'none',ghost?accent:ink,ghost?1.65:2.25);
    return ghost?group(svg,'stroke-dasharray="4 3" opacity=".72"'):svg;
  }
  let s=drawRow(p,false);
  if(compare||p.change>.015)s+=drawRow(initial,true);
  if(p.appliance>.005){
    const left=Y(rimMid(29)),right=Y(rimMid(-4));
    const plate=path('M39 '+left+'L280 '+right,'none',blue,7.1)+
      path('M39 '+left+'L280 '+right,'none','#58b6ea',4.1)+
      path('M36 45 Q32 86 39 110 M112 57Q103 94 139 113','none',blue,9);
    s+=group(plate,'opacity="'+p.appliance+'"');
    const {molars,incisors}=contactMap(p);
    const contactArrow=(j,X,Y)=>{
      const [,ny,nz]=reaction(incisors[j],p.normalMode);
      return arrow('M'+X+' '+Y+'l'+(-22*nz)+' '+(-22*ny));
    };
    const high=Y(molars[1].stop[1]),low=Y(molars[1].tip[1]);
    const gap=path('M196 '+high+'h14m-7 0V'+low+'m-7 0h14','none',gold,2.25);
    s+=group(gap+path('M203 '+((high+low)/2)+'L309 90V30','none',gold,1.3)+
        label(329,20,'구치부 여유','end'), 'opacity="'+p.appliance+'"');
    if(incisors.some(q=>bearing(p,q)))s+=group(
      (bearing(p,incisors[0])?contactArrow(0,X(u[1]),top):'')+
      (bearing(p,incisors[1])?contactArrow(1,X(l[1]),bottom):'')+label(2,20,'전치 접촉'),'opacity="'+p.load+'"');
    else s+=label(5,20,'교합 림');
  }else{
    const dash='stroke="'+accent+'" stroke-dasharray="3 3"';
    s+='<path d="M'+X(u[1])+' '+top+'H32M'+X(l[1])+' '+bottom+'H32" '+dash+'/>'+
      rule(32,top,32,bottom)+label(7,Math.min(145,Math.max(top,bottom)+20),bottom<top?'피개':'간격','start',accent);
    s+=label(332,18,p.change>.01?'점선은 처음 위치':'앞니와 어금니','end');
  }
  const focus=p.change>.01?(p.growth?'하악 기준선의 회전':p.inclination?'치축 변화':'하악 전치의 함입'):'하악 기준선';
  return s+label(320,160,focus,'end',ink);
}
