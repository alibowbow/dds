// Run with node --test tests/preortho.mjs (Node 24+, no dependencies).
import test from 'node:test';
import assert from 'node:assert/strict';
import {originPose,origins} from '../assets/preortho-origin.js?v=6';
import {studioShadows} from '../assets/preortho-shadow.js?v=6';
import {camera,detailCamera,renderer} from '../assets/preortho-render.js?v=6';
import {applianceParts} from '../assets/preortho-appliance.js?v=6';
import {previewFaces} from '../assets/preortho-mesh.js?v=6';
import {pose,tonguePoint,toothSurface,buildScene} from '../assets/preortho-model.js?v=6';
import {contactMap,bearing,edge,near,reaction} from '../assets/preortho-load.js?v=6';
import {deepPaths,deepLandmarks} from '../assets/preortho-deep.js?v=6';
import {section,deviceSection} from '../assets/preortho-section.js?v=6';

const close=(a,b)=>assert(Math.abs(a-b)<1e-7, a+' vs '+b);
for(const [id,rev] of [...Object.keys(origins).map(id=>[id,false]),['cross',true]]){
  const key=id+(rev?'-new':'');
  test(key+' · the formation example connects to the pretreatment bite',()=>{
    const end=originPose(id,3,rev),start=pose(id,0,rev);
    for(const s of [1,-1])for(const side of [-1,1])for(let i=0;i<6;i++){
      const a=toothSurface(start,s,i,side),b=toothSurface(end,s,i,side);
      for(const k of ['x','y','z','pitch','yaw'])close(a[k],b[k]);
    }
    tonguePoint(start).forEach((v,i)=>close(v,tonguePoint(end)[i]));
    for(let i=0;i<=60;i++){
      const p=originPose(id,i/20,rev);
      assert.equal(p.appliance,0);assert.equal(p.load,0);
      assert.doesNotMatch(section(p,false),/NaN|undefined|Infinity/);
    }
  });
  test(key+' · loading requires proximity and a bite',()=>{
    const p=pose(id,2,rev),{incisors,molars}=contactMap(p);
    assert.equal(incisors.length,({cross:2,deep:2,overjet:1})[id]||0);
    for(const group of [incisors,molars])for(const [i,site] of group.entries()){
      assert.equal(bearing(p,site),id!=='deep'||group===incisors);
      assert(!bearing(p,{...site,gap:near+.01}));
      assert(!bearing(pose(id,1,rev),site));
      assert(!bearing(pose(id,3,rev),site));
      const normal=reaction(site,true);
      close(Math.hypot(...normal),1);
      const dir=i===0?1:-1;
      if(group===molars||id==='deep')assert(normal[1]*dir>.9);
      else assert(normal[2]*(id==='cross'?dir:-1)>.5);
    }
    if(id==='deep')assert(molars[1].gap>1&&molars[0].inside>molars[0].outer);
    for(let i=0;i<=160;i++){
      const q=pose(id,i/40,rev);
      q.normalMode=true;
      assert.doesNotMatch(section(q,false)+deviceSection(q,true,true),/NaN|undefined|Infinity/);
      if(q.appliance>.95){
        const map=contactMap(q);
        for(const site of [...map.incisors,...map.molars]){
          assert(site.gap>=-near&&Number.isFinite(site.gap));
          close(Math.hypot(...site.normal),1);
        }
      }
    }
  });
}

test('mandibular slide, tongue interposition and eruption are distinct',()=>{
  const before=originPose('cross',1),after=originPose('cross',3);
  const travel=(s,i)=>edge(after,s,1,i)[2]-edge(before,s,1,i)[2];
  close(travel(1,0),0);assert(travel(-1,0)>4);
  close(travel(-1,0),travel(-1,4));
  const closed=originPose('open',1),habit=originPose('open',3);
  assert.equal(closed.posterior,0);assert.equal(closed.tongueFront,0);
  assert(tonguePoint(habit)[2]>tonguePoint(closed)[2]);
  const early=originPose('crowd',0),late=originPose('crowd',3);
  // Vertical clearance changes slightly as the lateral moves palatally.
  close(edge(early,1,1,1)[1]-edge(late,1,1,1)[1],
    early.emerging+(early.crowd-late.crowd)*1.12);
});
test('deep bite · four post-removal scenarios use independent movements',()=>{
  for(const path of deepPaths){
    const removal=pose('deep',3,false,path),end=pose('deep',4,false,path);
    assert.equal(removal.appliance,0);assert.equal(end.load,0);
    close(removal.change,0);close(end.change,1);
    const incisor=p=>edge(p,-1,1,0,true)[1];
    if(path==='eruption'){
      close(incisor(end),incisor(removal));
      assert(end.jaw>0&&end.growth>0);
    }else if(path==='intrusion'){
      assert(incisor(end)<incisor(removal));close(end.growth,0);close(end.jaw,0);
    }else if(path==='angle'){
      close(end.growth,0);close(end.jaw,0);
      close(deepLandmarks(end).gingiva[0],deepLandmarks(removal).gingiva[0]);
    }else{
      close(end.intrusion,0);
      assert(end.growth>0&&end.inclination>0);
    }
  }
});

test('render meshes · all views have finite surfaces and valid full and preview indices',()=>{
  const checked=new WeakSet();
  function check({mesh,material}){
    if(checked.has(mesh))return;
    checked.add(mesh);
    const count=mesh.points.length/7;
    assert(Number.isInteger(count)&&count>0&&count<=65536);
    assert(mesh.points.every(Number.isFinite),material);
    if(material==='enamel'){
      assert.equal(mesh.tone.length,count);
      assert(mesh.tone.every(t=>t>=0&&t<=1));
    }
    for(const faces of [mesh.faces,previewFaces(mesh)]){
      assert.equal(faces.length%3,0);
      assert(faces.every(i=>i<count),material);
    }
  }
  for(const id of Object.keys(origins).concat('cross-new')){
    const p=pose(id.replace('-new',''),2,id==='cross-new');
    for(const [cut,roots,posterior] of [[false,false,false],[true,false,false],
      [false,false,true],[false,true,true],[true,true,false]]){
      buildScene(p,false,cut,roots,posterior).forEach(check);
    }
    applianceParts(p,{solo:true}).forEach(check);
  }
});
test('lighting · shadows follow rotation, preserve contact vertices and reuse a zoomed pose',()=>{
  const parts=buildScene(pose('deep',2));
  const view=camera(510,330,.78,.17,false,false,false,true);
  const illuminate=studioShadows();
  const saved=parts[0].mesh.points.slice();
  const cast=illuminate(parts,view);
  assert.equal(cast,illuminate(parts,{...view,zoom:view.zoom*3}));
  assert.equal(illuminate(parts,{...view,fast:true}),parts);
  assert.notEqual(cast,illuminate(parts,{...view,az:1.23}));
  assert.deepEqual(saved,parts[0].mesh.points);
  let changed=0;
  for(const [i,part] of parts.entries()){
    const a=part.mesh.points,b=cast[i].mesh.points;
    assert.equal(cast[i].mesh.faces,part.mesh.faces);
    assert.equal(cast[i].mesh.tone,part.mesh.tone);
    for(let j=0;j<a.length;j++)if(a[j]!==b[j]){
      assert.equal(j%7,6);
      assert(b[j]>0&&b[j]<a[j]);
      changed++;
    }
  }
  assert(changed>1000);
});

// A small in-memory canvas runs the actual fallback path with no packages.
function drawFrame(parts,view,w,h){
  let result;
  const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),
    putImageData:image=>{result=image.data}};
  renderer({width:w,height:h,getContext:()=>ctx})(parts,view);
  return result;
}
test('software raster · Type II has an open anterior window and two separate posterior pads',()=>{
  const w=354,h=304;
  const samples=[];
  for(const id of ['overjet','open']){
    const parts=applianceParts(pose(id,2),{solo:true});
    const view=detailCamera(w,h,0,Math.PI/2,parts);
    const image=drawFrame(parts,view,w,h);
    const sample=(x,z)=>image[4*(Math.floor(view.cy+(z-12)*view.zoom)*w+Math.floor(view.cx+x*view.zoom))+3];
    for(const x of [-23,23])assert.equal(sample(x,5),255);
    // The curved slot runs closer to the lip at the midline. Check both
    // the sagittal section and the off-centre target of the top-view label.
    samples.push([sample(0,28.3),sample(-6,27.45),sample(6,27.45)]);
    assert.equal(sample(0,25.6),255);
    assert.equal(sample(0,31.6),255);
  }
  assert.deepEqual(samples,[[255,255,255],[0,0,0]]);
});
test('software raster · incisors, gingiva and translucent shield remain distinct',()=>{
  const w=432,h=280,parts=buildScene(pose('overjet',2));
  const view=camera(w,h,.7,.09,false);
  const image=drawFrame(parts,view,w,h);
  let soft=0,light=0,glass=0;
  for(let i=0;i<image.length;i+=4){
    const r=image[i],g=image[i+1],b=image[i+2],alpha=image[i+3];
    if(alpha===255&&r>g+42&&r>b+24)soft++;
    if(alpha===255&&r>173&&g>170&&b>165)light++;
    if(alpha>20&&alpha<235&&b>r+50)glass++;
  }
  assert(soft>900&&light>900&&glass>40,JSON.stringify({soft,light,glass}));
});
