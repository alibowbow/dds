import {lowerOutline,tonguePoint} from './preortho-model.js?v=6';
import {deepLandmarks,deepPose,mandibular} from './preortho-deep.js?v=6';
import {contactMap,bearing,edge,reaction,incisorFace} from './preortho-load.js?v=6';
import {originPose} from './preortho-origin.js?v=6';
import {planeZ} from './preortho-appliance.js?v=6';
// World-space teaching annotations. Vector lengths are sized for legibility.
// A barred end is a stop at the shield. Dashed arrows show a change of
// posture or position, never an applied force.
const {sin,cos,max,min,hypot}=Math;
const colors={risk:'#d84930',contact:'#00796e',move:'#6546d8'};

export function annotate(canvas,view,p,{cut,posterior,archOnly,lowerOnly,scale,callouts=true}) {
  const pen=canvas.getContext('2d');
  const {zoom,cx,cy,az,el}=view;
  const project=([x,y,z])=>[
    cx+zoom*(cos(az)*x-sin(az)*(z-12)),
    cy-zoom*(cos(el)*y-sin(el)*(sin(az)*x+cos(az)*(z-12)))
  ];
  const unit=min(1.19*scale,max(.69*scale,zoom/9));
  const keys={};
  function vector(a,b,kind,alpha,stop=false) {
    if(alpha<.025)return;
    const [x,y]=project(a), [u,v]=project(b);
    const length=hypot(u-x,v-y)/unit;
    if(length<13)return; // End-on vectors would read as an arbitrary direction.
    keys[kind==='move'?'motion':kind]=true;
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
    return true;
  }
  const {id,appliance:on,change,step,cause}=p;
  const side=cut?-1:sin(az)<0?-1:1;
  const lateral=cut||Math.abs(sin(az))>.64;
  const sides=lateral?[side]:[-1,1];
  const rows=archOnly?[1]:[1,-1];
  const offset=([x,y,z],a,b,c)=>[x+a,y+b,z+c];
  const mirror=([x,y,z],s)=>[x*s,y,z];
  const dot=(v,color)=>{
    const [x,y]=project(v);
    pen.save();pen.fillStyle=color;pen.strokeStyle='#fff';pen.lineWidth=1.6*scale;
    pen.beginPath();pen.arc(x,y,3.6*scale,0,Math.PI*2);pen.fill();pen.stroke();pen.restore();
  };
  const segment=(a,b,color,r=1.6,dash=false)=>{
    pen.save();
    pen.lineCap='round';
    if(dash)pen.setLineDash([3.5*scale,3.5*scale]);
    for(const halo of [true,false]){
      pen.strokeStyle=halo?'#ffffffdc':color;pen.lineWidth=scale*(r+(halo?2.75:0));
      pen.beginPath();pen.moveTo(...project(a));pen.lineTo(...project(b));pen.stroke();
    }
    pen.restore();
  };
  const gauge=(a,b,axis,color)=>{
    segment(a,b,color,2.2);
    for(const t of [a,b])segment(offset(t,...axis),offset(t,...axis.map(v=>-v)),color);
  };
  // Labels are kept at the outer corners so the tracked point stays visible.
  const tag=(v,text,kind,left=true,high=true)=>{
    if(!callouts||!pen.roundRect)return;
    const [u,w]=project(v),x=u/scale,y=w/scale,W=canvas.width/scale,H=canvas.height/scale;
    if(x<0||x>W||y<0||y>H||H<148)return;
    const color=colors[kind]||kind;
    pen.save();pen.scale(scale,scale);
    const font=W<380?11:W<560?12:13;
    pen.font='bold '+font+'px system-ui, "Noto Sans CJK KR", sans-serif';
    const width=pen.measureText(text).width+16,h=font+11;
    const l=left?.032*W:W*.968-width,t=high?max(5,H*.046):H-max(5,H*.046)-h;
    const k=max(l+6,min(l+width-6,x)),b=t+h/2;
    pen.lineCap='round';pen.lineJoin='round';
    for(const halo of [true,false]){
      pen.strokeStyle=halo?'#ffffffdd':color;pen.lineWidth=halo?3.3:1.3;
      pen.beginPath();pen.moveTo(k,b);
      pen.lineTo(k+(x-k)*.6,b+(y-b)*.28);pen.lineTo(x,y);pen.stroke();
    }
    pen.fillStyle='rgba(255,255,255,.96)';pen.lineWidth=.85;
    pen.beginPath();pen.roundRect(l,t,width,h,7);pen.fill();pen.stroke();
    pen.textBaseline='middle';pen.fillStyle='#16344a';pen.fillText(text,l+8,b+.55);
    pen.restore();dot(v,color);
  };
  const u=()=>edge(p,1,side),l=()=>edge(p,-1,side);
  const tongue=tonguePoint(p);
  const gapColor='#ae5d07',blue='#135ea2';
  function lipTrap(){
    const a=incisorFace(p,1,side), b=incisorFace(p,-1,side);
    vector(a,offset(a,0,0,6),'risk',p.lipTrap);
    if(!archOnly)vector(b,offset(b,0,0,-6),'risk',p.lipTrap);
    if(lateral&&p.lipTrap>.5){
      tag(a,'윗니 · 입술 쪽','risk');
      tag(b,'아랫니 · 혀 쪽','risk',false,false);
    }
  }
  function opening(){
    if(archOnly||posterior)return;
    const a=u(),b=l(),z=max(a[2],b[2])+3;
    gauge([side*4,a[1],z],[side*4,b[1],z],lateral?[0,0,1]:[1,0,0],colors.move);
    keys.height='전치 간격';
    if(lateral&&cut){
      tag(tongue,p.tongueFront>.5?'혀끝 개입':'혀끝 위치','move',false,false);
      if(p.tongueFront>.12)vector(offset(tongue,0,0,-7),tongue,'move',p.tongueFront);
    }
  }
  if(cause){
    if(posterior){
      if(['open','cross','deep'].includes(id)){
        for(const s of sides){
          const q=edge(p,-1,s,4);
          if(p.posterior>.04)vector(offset(q,0,-6,0),q,'move',1);
          else dot(q,blue);
        }
        tag(edge(p,-1,1,4),p.posterior>.04?'다무는 방향':'구치 맞물림',p.posterior>.04?'move':blue,false,false);
      }
      return keys;
    }
    if(id==='overjet'){
      lipTrap();
      if(cut&&p.lipTrap<.48)tag(u(),'윗앞니 위치',blue);
    }else if(id==='crowd'){
      for(const s of sides){
        const q=edge(p,1,s,1);
        // Project the eruption path only where crown height is visible.
        if(!archOnly)vector(offset(q,0,5,1.2),q,'move',.9);
        else dot(q,colors.move);
        if(s===sides[0])tag(q,'측절치 맹출','move',true,!archOnly);
      }
    }else if(id==='deep'){
      if(step<1.94){
        const q=l();
        vector(offset(q,0,-6,0),q,'move',1);
        tag(q,'전치 맹출','move',true,false);
      }else if(!cut&&step<2.9){
        const q=edge(p,-1,side,4);
        vector(offset(q,0,-6,-1),q,'move',1);
        tag(q,'하악 폐구','move',false,false);
      }
      if(step>1.45)Object.assign(keys,deepGuides(p,{cut,posterior,lowerOnly,az,scale,project,vector,pen}));
    }else if(id==='open'){
      opening();
      if(!cut&&step<.99)for(const s of sides){
        const q=edge(p,-1,s,4);
        vector(offset(q,0,-6,0),q,'move',1);
      }
    }else if(!archOnly){
      const q=l();
      if(step<.92){
        vector(offset(q,0,-6,0),q,'move',1);
        tag(q,'유도 폐구','move',true,false);
      }else if(step<1.36){
        const a=u();
        const point=[q[0],(a[1]+q[1])/2,(a[2]+q[2])/2];
        dot(point,colors.risk);tag(point,'전치 걸림','risk');keys.risk='전치 간섭';
      }else{
        if(lateral){
          const first=edge(originPose('cross',1),-1,side);
          const from=offset(first,0,-8,0),to=offset(q,0,-8,0);
          segment(from,to,'#536780',1.5,true);
          dot(from,'#536780');dot(to,colors.move);
        }
        const last=offset(q,0,-4,0);
        vector(offset(last,0,-1,-8),last,'move',1);
        tag(q,step<2.81?'하악 전방 활주':'역피개','move',true,false);
      }
    }
    return keys;
  }
  if(id==='deep'&&!on)return deepGuides(p,{cut,posterior,lowerOnly,az,scale,project,vector,pen});
  if(lowerOnly)return deepGuides(p,{cut,posterior,lowerOnly,az,scale,project,vector,pen});
  if(on<.12){
    if(!posterior){
      if(id==='overjet'&&p.lipTrap>.01)lipTrap();
      if(id==='open'&&p.open<.16&&change<.1)opening();
      if(id==='cross'&&step<.74&&!archOnly){
        const at=offset(l(),0,-3.2,0);
        vector(offset(at,0,0,-6),at,'move',1-p.open);
        if(lateral&&step<.42)tag(l(),'기능성 전방 변위','move',true,false);
      }
      if(change>.01){
        if(id==='crowd')for(const s of sides){
          const a=edge(p,1,s,1);vector(offset(a,-s*2,0,-6),a,'move',change);
        }
        if(id==='open')for(const sign of rows){
          const a=edge(p,sign,side);vector(offset(a,0,sign*5,0),a,'move',change);
        }
        if(id==='cross'||id==='overjet'){
          const a=offset(u(),0,2,0);
          vector(offset(a,0,0,id==='cross'?-6:6),a,'move',change);
          if(id==='cross'&&!archOnly){
            const b=offset(l(),0,-3,0);vector(offset(b,0,0,6),b,'move',change);
          }
        }
      }
    }
    if((id==='crowd'||posterior)&&step<.65)for(const s of sides){
      const a=edge(p,1,s,4);
      vector([s*36,4,a[2]],[s*29,4,a[2]],'risk',1-p.open);
    }
    return keys;
  }
  function showReaction(a,site,s){
    const [nx,ny,nz]=reaction(site,p.normalMode);
    if(p.normalMode){
      const tangent=posterior?[s*ny,-nx,0]:[0,nz,-ny];
      const q=tangent.map(n=>n*1.8);
      segment(offset(a,...q),offset(a,...q.map(n=>-n)),'#113f6d',1.8);
    }
    const visible=vector(a,offset(a,6.6*s*nx,6.6*ny,6.6*nz),'contact',p.load);
    if(visible){
      dot(a,colors.contact);
      keys.contact=p.normalMode?'단면 법선':'반력 성분';
    }
    return visible;
  }
  const map=contactMap(p);
  const {molars,incisors}=map;
  // Cheek pressure terminates at the outer surface. Horizontal clearance
  // is measured to the *inner* shield, separately from the vertical gap.
  if(posterior||!lateral||id==='crowd'){
    for(const s of sides){
      const a=mirror(map.cheek,s);
      vector(offset(a,7.35*s,0,0),a,'risk',on,true);
      if(posterior&&on>.85){
        const {outer,height,inside}=molars[0];
        if(Number.isFinite(inside)&&inside-outer>.6){
          const b=[outer*s,height,planeZ],c=[inside*s,height,planeZ];
          gauge(b,c,[0,1,0],blue);
          keys.lateral='협측 여유';
          if(s<0)tag(b,'볼 쪽 여유',blue);
        }
      }
    }
  }
  if(posterior||id==='open'&&!archOnly){
    for(const s of sides)for(const dir of rows){
      const site=molars[dir>0?0:1];
      if(!bearing(p,site))continue;
      const tip=mirror(site.tip,s);
      if(!showReaction(tip,site,s))continue;
      if(s>0&&dir<0&&posterior)tag(tip,'림 접촉 · 반력','contact',false,false);
    }
  }
  if(id==='deep'&&!cut&&(lateral||posterior)&&on>.55){
    const {tip,stop,gap}=molars[1];
    if(gap>.43)for(const s of sides){
      const a=mirror(tip,s),b=mirror(stop,s);
      gauge(a,b,posterior?[1.25,0,0]:[0,0,1.25],gapColor);
      keys.gap='수직 여유';
      if(s===side)tag(a,'구치부 수직 여유',gapColor,false,false);
    }
  }
  if(!posterior&&!archOnly&&cut){
    vector(offset(tongue,0,-6.3,-2.4),tongue,'move',on);
    if(on>.72)tag(tongue,p.guide>.8?'혀끝 위치':'혀끝 올리기','move',false,true);
  }
  if(posterior)return keys;
  if(!archOnly&&(id==='overjet'||id==='cross'&&!p.revised||id==='deep'&&cut)){
    const a=mirror(map.lip,side);
    vector(offset(a,0,0,7),a,'risk',on,true);
    if(on>.74&&lateral&&p.load<.15)tag(a,id==='cross'?'상순 압력 차단':'하순 압력 차단','risk',true,id==='cross');
  }
  for(const [i,site] of incisors.entries()){
    if(i===1&&archOnly||!bearing(p,site))continue;
    const a=mirror(site.tip,side);
    if(showReaction(a,site,side)){
      if(lateral&&on>.9){
        const name=p.normalMode?(i?'하악 접촉면':'상악 접촉면'):id==='deep'?(i?'하악 전치 반력':'상악 전치 반력'):
          i?'아랫니 · 혀 쪽':site.dir===1?'윗니 · 입술 쪽':'윗니 · 구개 쪽';
        tag(a,name,'contact',true,!i);
      }
    }
  }
  return keys;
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

// The reaction at the anterior stop ends at removal. The later arrows
// describe motion in the arch frame, never a molar force from the appliance.
function deepGuides(p,{cut,posterior,lowerOnly,az,scale,project,vector,pen}) {
  const {upper,lower}=deepLandmarks(p);
  const keys={};
  const sign=cut?-1:sin(az)<0?-1:1;
  const side=Math.abs(sin(az))>.52;
  const sides=side||cut?[sign]:[-1,1];
  const point=(x,pair)=>[x,pair[0],pair[1]];
  const local=(x,y,z)=>lowerOnly?[x,y,z]:point(x,mandibular(p,y,z));
  const mark=(points,color,dotted=false,r=1.85)=>{
    pen.save();
    pen.lineJoin=pen.lineCap='round';
    for(const halo of [true,false]){
      pen.strokeStyle=halo?'#ffffffd9':color;
      pen.lineWidth=(r+(halo?2.9:0))*scale;
      if(dotted)pen.setLineDash([4*scale,4*scale]);
      pen.beginPath();
      for(const [i,v] of points.entries()){
        const [x,y]=project(v);
        if(!i)pen.moveTo(x,y);else pen.lineTo(x,y);
      }
      pen.stroke();
    }
    pen.restore();
  };
  if(lowerOnly&&side) {
    // The true incisal and cusp positions remain visible when the jaw
    // rotates in the other views. Only relative dental changes move here.
    if(p.change>.01)mark(lowerOutline(deepPose(0),sign),'#647185',true,1.55);
    mark(lowerOutline(p,sign),colors.move,false,1.9);
    keys.height=p.change>.01?'교합선 · 점선은 처음':'하악 교합선';
  }
  if(!posterior&&!lowerOnly&&p.open<.06){
    keys.height='수직피개';
    const x=side?sign*3:9,z=side?34.5:32;
    mark([[x,upper[0],z],[x,lower[0],z]],colors.move);
    for(const y of [lower[0],upper[0]])mark(
      side?[[x,y,z-1],[x,y,z+1]]:[[x-1,y,z],[x+1,y,z]],colors.move);
  }
  if(p.change<=.01)return keys;
  if(p.growth>0&&!cut){
    keys.motion=p.inclination&&side&&!posterior?'치아 이동':'구치 맹출';
    for(const s of sides){
      const z=side||posterior?6.8:14;
      vector(local(s*22,-6.6,z),local(s*22,.85,z),'move',p.change);
      if(side&&lowerOnly)vector(local(s*22,-6,-3.8),local(s*22,.62,-3.8),'move',p.change);
    }
    if(!posterior&&side&&!lowerOnly){
      const base=[[sign*5,-14.5,25],[sign*16,-14.5,18],[sign*22,-14.5,7],[sign*22,-14.5,-5]];
      mark(base,'#647185',true,1.45);
      mark(base.map(a=>local(...a)),colors.move,false,1.65);
    }
  }
  if(posterior)return keys;
  if(p.inclination>0&&side){
    keys.motion||='경사 변화';
    if(!lowerOnly)vector([sign*4,upper[0]+1.8,upper[1]-5],[sign*4,upper[0]+2.4,upper[1]+1],'move',p.change);
    vector(local(sign*3,1.2,21),local(sign*3,.6,27),'move',p.change);
  }
  if(p.intrusion>0){
    keys.motion='전치 함입';
    vector(local(sign*3,3,25),local(sign*3,-4.8,25),'move',p.change);
  }
  return keys;
}
