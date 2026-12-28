import {pose} from './preortho-model.js';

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
  return {upper:140-74*Math.sin(p.tipU),lower:166-64*Math.sin(p.tipL)-7*p.protrusion,
    top:83+3.9*(p.overlap-p.space),bottom:83-3.9*(p.overlap-p.space)};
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
  const x=210-92*front, y=92-9*front-26*p.open-11*p.guide-31*p.guide*(1-p.open);
  const gap=(p.id==='open'?17:p.id==='overjet'?14:5)*(1-p.resting);
  const outer=Math.min(upper,lower)-15-14*p.open;
  const lip=path(`M${outer-6} 7 Q${outer-27} 10 ${outer-23} 29 T${outer-35} ${62-gap}
    Q${outer-43} ${84-gap} ${outer-17} ${82-gap} Q${outer+10} ${81-gap} ${outer} 44 Z`,'url(#soft)','#ca6570',1)+
    path(`M${outer-16} ${84+gap} Q${outer-44} ${85+gap} ${outer-33} ${102+gap}
    Q${outer-20} 133 ${outer-25} 154 Q${outer-12} 167 ${outer+6} 155
    Q${outer+13} 129 ${outer+8+p.lipTrap*45} ${104-28*p.lipTrap}
    Q${outer+5+p.lipTrap*62} ${85+gap-33*p.lipTrap} ${outer-16} ${84+gap}Z`,'url(#soft)','#ca6570',1);
  return lip+
    path(`M${a-32} -5 Q${a-37} ${t+21} ${a-11} ${t} L${a+11} ${t} C${a+26} ${t+13} 193 16 260 9L260 -5Z`,'url(#soft)')+
    path(`M${b-29} 171Q${b-32} ${r-20} ${b-12} ${r}L${b+13} ${r} Q${b+24} ${r+3} ${b+31} 171Z`,'url(#soft)')+
    path(`M271 40 C242 34 ${x+10} ${y-14} ${x} ${y-5} Q${x-11} ${y+4} ${x+8} ${y+8} C${x+47} ${y+13} 237 134 271 143Z`,'url(#soft)','#ca6570',1.1)+
    label(252,82,'혀','middle','#65293d')+
    (p.appliance<.1?label(30,38,'입술','middle')+path(`M33 44L${outer-24} 58`,'none',ink,1.15):'');
}

function appliance(p) {
  const {upper,lower}=points(p);
  const left=Math.min(upper,lower)-25;
  const right=Math.max(upper,lower)+22;

  const mid=(p.id==='open'?'혀 받침':p.id==='cross'?'유도면':'교합 림');
  const cross=p.id==='cross', open=p.id==='open';
  const leftInset=cross?lower-20:left;
  const rightInset=cross?upper+15:right;
  const shield=path(`M${left} 41 q-6 0-6 7V82L${leftInset-6} 111 q0 7 6 7t6-7 L${left+6} 82 V48q0-7-6-7Z`,'url(#plate)',blue);
  const inner=path(`M${rightInset} 43q-5 0-5 6L${right-5} 83v26q0 6 5 6t5-6V84Q218 85 232 75q6-7-3-8Q211 74 ${right+5} 74L${rightInset+5} 49q0-6-5-6Z`,'url(#plate)',blue);
  const rim=open?'':path(`M${left+6} 78H${right-5}V88H${left+6}Z`,'url(#plate)',blue);
  // Ridges on opposing flanges indicate where a crown can meet the guide.
  let ridges='';
  if(p.id==='overjet')ridges+=path(`M${left+5} 46 q28 1 15 26 l-15 5Z`,'url(#plate)',blue);
  if(cross)ridges+=path(`M${rightInset-4} 45q-13 1-6 24l7 6Z M${leftInset+4} 95q11 1 1 21Z`,'url(#plate)',blue);
  const device=shield+inner+rim+ridges;
  let pointers=label(5,41,'립 범퍼')+path(`M31 49H${left-19}l12 10`,'none',ink,1.1);
  if (p.id==='open') {
    pointers+=label(334,25,mid,'end')+path('M308 33H262L225 71','none',ink,1.15);
    pointers+=label(332,132,'앞니 공간','end')+path('M298 139H211L151 87','none',ink,1.15);
  } else {
    pointers+=label(335,28,mid,'end')+path(`M314 36H278L${cross?rightInset:right-25} ${cross?54:82}`,'none',ink,1.15);
    let force='';
    if(p.id==='cross') force=arrow(`M${upper+28} 61h-23`)+arrow(`M${lower-34} 107h27`);
    if(p.id==='overjet') force=arrow(`M${left+2} 60h32`)+arrow(`M${left-39} 101h28`,true);
    if(p.id==='deep') force=arrow(`M${upper} 76v-28`)+arrow(`M${lower} 90v28`);
    pointers+=group(force,`opacity="${p.guide}"`);
  }
  return group(device+pointers,`opacity="${p.appliance}"`);
}

function dimension(p) {
  const {upper:u,lower:l,top:t,bottom:b}=points(p);
  const vertical=p.id==='open'||p.id==='deep';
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
      const x=170+s*[23,65,96][i], y=[40,60,94][i]+c*(i===1?14:s===1&&i===0?-7:0);
      const tilt=s*([7,35,64][i]+c*[-26,23,0][i]);
      const crown=path('M-21-4Q-22-13-11-15Q1-19 14-14Q23-10 21-2Q17 11 1 14Q-15 13-21-4Z',trace?'none':'url(#enamel)',trace?accent:'#918977');
      svg+=group(crown+(trace?'':path('M-14-3Q-2 6 12-4','none','#d1bfa1',2)),`transform="translate(${x} ${y}) rotate(${tilt}) scale(${i===0?1:.84})"`);
    }
    return svg;
  }
  const shield=path('M39 125 Q55-4 170 7Q286-4 301 125','none',blue,9)+
    path('M94 121Q106 79 170 70Q234 79 246 121','none','#71c7fd',11)+
    label(170,153,'볼 쪽 차폐벽','middle',accent)+path('M112 148L42 119M228 148L298 119','none',ink,1.15)+
    group(arrow('M12 89h27',true)+arrow('M328 89h-27',true),`opacity="${p.guide}"`);
  return path('M69 124Q78 43 170 41Q262 43 271 124','none','#e78c93',50)+crowns(p.crowd)+
    (compare?group(crowns(1,true),'stroke-dasharray="4 3"'):'')+
    (p.appliance>.1?group(shield,`opacity="${p.appliance}"`):label(170,145,'앞니 배열','middle',accent));
}

export function section(p,compare) {
  if(p.id==='crowd') return defs+arch(p,compare);
  const marks=compare?group(incisors(pose(p.id,0),true),'stroke-dasharray="4 3" opacity=".8"'):'';
  return defs+softTissue(p)+incisors(p)+marks+
    (p.appliance>.01?appliance(p):dimension(p));
}
