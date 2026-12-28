// World-space teaching annotations. Vector lengths are sized for legibility.
// A barred end is a stop at the shield. Dashed arrows show a change of
// posture or position, never an applied force.
const {sin,cos,max,min,hypot}=Math;
const colors={risk:'#d84930',contact:'#00796e',move:'#6546d8'};

export function annotate(canvas,view,p,{cut,archOnly,scale}) {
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
  const surface=on*guide;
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
      vector(at(-3,43),at(-3,37.3),'risk',on,true);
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
    if(cut)vector(at(1.25,18.5),at(7.35,15),'move',on);
    for(const s of rows)vector(at(s*6.5,s===1?29:26),at(s*.55,s===1?29:26),'move',end);
  } else {
    if(!archOnly) {
      vector(at(-4,lower-7.2),at(-4,lower+.6),'risk',start);
      vector(at(-9,32.4),at(-9,26),'move',open*(1-guide));
      vector(at(down-2.5,32.4),at(down-2.5,25.2),'contact',surface);
      vector(at(down-4.1,lower+6.3),at(down-4.1,lower),'move',end);
    }
    vector(at(4,41.2),at(4,35.9),'risk',on,true);
    vector(at(up+2.45,23.2),at(up+2.45,30.3),'contact',surface);
    vector(at(up+4,upper-6.3),at(up+4,upper),'move',end);
  }
  if(cut&&id!=='open') vector(at(-1,13.7),at(5.6,17.5),'move',on);
}
