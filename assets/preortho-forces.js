import {planeZ,rimHalf} from './preortho-appliance.js?v=2';
// World-space teaching annotations. Vector lengths are sized for legibility.
// A barred end is a stop at the shield. Dashed arrows show a change of
// posture or position, never an applied force.
const {sin,cos,max,min,hypot}=Math;
const colors={risk:'#d84930',contact:'#00796e',move:'#6546d8'};

export function annotate(canvas,view,p,{cut,posterior,archOnly,scale}) {
  const pen=canvas.getContext('2d');
  const {zoom,cx,cy,az,el}=view;
  const project=([x,y,z])=>[
    cx+zoom*(cos(az)*x-sin(az)*(z-12)),
    cy-zoom*(cos(el)*y-sin(el)*(sin(az)*x+cos(az)*(z-12)))
  ];
  const unit=min(1.19*scale,max(.69*scale,zoom/9));
  function vector(a,b,kind,alpha,stop=false) {
    if(alpha<.025)return;
    const [x,y]=project(a), [u,v]=project(b);
    const length=hypot(u-x,v-y)/unit;
    if(length<13)return; // End-on vectors would read as an arbitrary direction.
    const tip=min(length*.38,11);
    pen.save();
    pen.translate(x,y);
    pen.rotate(Math.atan2(v-y,u-x));
    pen.scale(unit,unit);
    pen.globalAlpha=alpha*min(1,(length-13)/8);
    pen.lineJoin=pen.lineCap='round';
    for(const halo of [true,false]) {
      pen.strokeStyle=pen.fillStyle=halo?'#fff':colors[kind];
      pen.lineWidth=halo?6.7:3.35;
      pen.beginPath();
      if(kind==='move')pen.setLineDash([5,6]);
      pen.moveTo(0,0);
      pen.lineTo(length-tip*.52,0);
      pen.stroke();
      pen.setLineDash([]);
      pen.beginPath();
      pen.moveTo(length,0);
      pen.lineTo(length-tip,-.6*tip);
      pen.lineTo(length-tip,.6*tip);
      pen.closePath();
      if(halo){pen.lineWidth=3.1;pen.stroke()}
      pen.fill();
      if(stop) {
        pen.beginPath();
        pen.moveTo(length+3.5,-8);
        pen.lineTo(length+3.5,8);
        pen.lineWidth=halo?6.5:3;
        pen.stroke();
      }
    }
    pen.restore();
  }
  const {id,appliance:on,open,change,space,overlap,guide}=p;
  const first=1-open, start=first*(1-change), end=change*(1-on);
  const surface=on*p.load;
  if(posterior){
    const x=p.id==='cross'&&!p.revised?31:32.4;
    for(const side of [-1,1]){
      vector([side*40,4,planeZ],[side*(on>.28?x:28),4,planeZ],'risk',max(start,on),on>.28);
      for(const s of [-1,1])vector([side*23.9,s*rimHalf(p),planeZ],[side*23.9,s*9,planeZ],'contact',surface);
    }
    vector([0,-4,planeZ],[0,4,planeZ],'move',on*(.52+.48*guide));
    return;
  }
  const x=cut?-1.8:sin(az)>0?3.2:-3.2;
  const up=(space-overlap)*.5, down=-up;
  const upper=28.4+10.5*sin(p.tipU);
  const lower=25.45+p.protrusion+9.4*sin(p.tipL);
  const sides=cut?[-1]:[-1,1];
  const rows=archOnly?[1]:[1,-1];
  const at=(y,z)=>[x,y,z];
  if(id==='overjet') {
    vector(at(up+2,upper-4.5),at(up+2,upper+2),'risk',start);
    if(!archOnly) {
      vector(at(down-3,lower+6),at(down-3,lower-.5),'risk',start);
      vector(at(-3,43),at(-3,35.6),'risk',on,true);
    }
    vector(at(up+2.5,35.9),at(up+2.5,29.1),'contact',surface);
    vector(at(up+1.8,upper+5.7),at(up+1.8,upper),'move',end);
  } else if(id==='deep') {
    for(const s of rows) {
      // Closing tendency, contact reaction, then a different overlap on removal.
      vector(at(s*10,29),at(s*2.4,29),'risk',start);
      vector(at(s*1,28),at(s*8,28),'contact',surface);
      const column=cut?x:x*s;
      vector([column,s*.4,28+3*s],[column,s*6.8,28+3*s],'move',end);
    }
  } else if(id==='crowd') {
    for(const s of sides) {
      vector([s*33,3,14],[s*(on>0?26.8:24.7),3,14],'risk',max(start,on),on>.3);
      vector([s*8,3,16.4],[s*11.9,3,24.6],'move',max(surface,end));
    }
  } else if(id==='open') {
    vector(at(0,20.4),at(0,28.7),'risk',start);
    if(cut)vector(at(.1,15),at(.1,21),'risk',on,true);
    const molarSides=(!cut&&Math.abs(cos(az))<.17)?[Math.sign(sin(az))]:sides;
    for(const side of molarSides)for(const s of rows) {
      vector([side*21.3,s*2,6.3],[side*21.3,s*8.6,6.3],'contact',surface);
    }
    if(cut)vector(at(-1.55,16.5),at(5.35,18.8),'move',on);
    for(const s of rows)vector(at(s*6.5,s===1?29:26),at(s*.55,s===1?29:26),'move',end);
  } else {
    if(!archOnly) {
      vector(at(-4,lower-7.2),at(-4,lower+.6),'risk',start);
      vector(at(-9,32.4),at(-9,26),'move',open*(1-guide));
      vector(at(down-2.5,32.4),at(down-2.5,25.2),'contact',surface);
      vector(at(down-4.1,lower+6.3),at(down-4.1,lower),'move',end);
    }
    if(!p.revised)vector(at(4,41.2),at(4,35.9),'risk',on,true);
    vector(at(up+2.45,23.2),at(up+2.45,30.3),'contact',surface);
    vector(at(up+4,upper-6.3),at(up+4,upper),'move',end);
  }
  if(cut&&id!=='open') vector(at(-2.6,14.9),at(5.6,18.3),'move',on);
}

// Leader anchors are in the mould's coordinates. Hide them during free
// rotation, as the initially exposed surface can rotate behind another wall.
export function labelParts(canvas,view,p,key,density) {
  const {zoom,cx,cy,az,el}=view;
  const w=canvas.width/density,h=canvas.height/density;
  const ctx=canvas.getContext('2d');
  const reverse=p.id==='cross',slot=p.id==='open';
  const outer=reverse&&!p.revised?30.6:32.1;
  const front=slot?'전치 관통창':p.revised?'앞니 받침':'전치 교합판';
  const lip=p.revised?'상순부 개방':'립 범퍼';
  const views={
    whole:[
      [-1,.12,'구치부 림',-23,1.3,4],[1,.17,'협측 범퍼',outer-1,7,6],
      [-1,.84,p.revised?'하순부':lip,-9,p.revised?-6:4,34]
    ],
    top:[
      [-1,.13,'협측 범퍼',-outer,7,5],[1,.13,'구치부 림',24,1.4,6],
      [-1,.85,p.revised?'하순부':lip,-14,p.revised?-6:8,31.5],
      [1,.86,front,6,0,27.45]
    ],
    front:[
      [-1,.1,lip,-7,p.revised?6:8,34],
      [1,.1,'협측 범퍼',outer-2,5,12],
      [-1,.91,reverse?'하순부':'소대 패임',0,reverse?-7:-6,34]
    ],
    rear:[
      [-1,.14,'설측 벽',16.6,4,4],
      [1,.16,reverse?'구개측 벽':'안쪽 유도면',-4,4,22.1],
      [-1,.89,'혀 받침',7.6,-7,6.8],[1,.9,'소대 공간',0,-8,6.8]
    ],
    cut:[
      [-1,.1,lip,0,p.revised?6:7,34.2],
      [-1,.86,front,0,p.revised?-.5:0,28.3],
      [1,.15,reverse?'구개측 비드':'안쪽 유도면',0,4,reverse?24:23],
      [1,.87,'혀 받침',0,-8,19.5]
    ],
    molar:[
      [-1,.1,'협측 범퍼',-outer,5,6.8],[1,.1,'설측 벽',16.6,3.6,6.8],
      [-1,.91,slot?'두꺼운 림':'교합 림',-23.8,0,6.8],[1,.91,'혀 받침',7,-7,6.8]
    ]
  };
  ctx.save();
  ctx.scale(density,density);
  const font=w<350?11:w<530?12:13, pad=font*.55, height=font+11;
  ctx.font='bold '+font+'px system-ui, sans-serif';
  ctx.lineCap='round';
  ctx.textBaseline='middle';
  for(const [sign,level,name,x,y,z] of views[key]||[]){
    const width=ctx.measureText(name).width+pad*2;
    const mid=level*h,left=sign<0?w*.035:w*.965-width;
    const px=(cx+zoom*(cos(az)*x-sin(az)*(z-12)))/density;
    const py=(cy-zoom*(cos(el)*y-sin(el)*(sin(az)*x+cos(az)*(z-12))))/density;
    const start=max(left+5,min(left+width-5,px));
    for(const halo of [true,false]){
      ctx.strokeStyle=halo?'rgba(255,255,255,.97)':'#184f7b';
      ctx.lineWidth=halo?3.3:1.28;
      ctx.beginPath();ctx.moveTo(start,mid);ctx.lineTo(px,py);ctx.stroke();
      ctx.beginPath();ctx.arc(px,py,halo?4.3:2.6,0,Math.PI*2);
      ctx.fillStyle=halo?'white':'#0468a8';ctx.fill();
    }
    ctx.fillStyle='rgba(250,253,255,.96)';
    ctx.strokeStyle='#b2cbdf';ctx.lineWidth=.95;
    ctx.beginPath();ctx.roundRect(left,mid-height/2,width,height,7);ctx.fill();ctx.stroke();
    ctx.fillStyle='#113f6d';ctx.fillText(name,left+pad,mid+.5);
  }
  ctx.restore();
}
