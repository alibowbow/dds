// Run with node --test tests/preortho.mjs (Node 24+, no dependencies).
import test from 'node:test';
import assert from 'node:assert/strict';
import {originPose,origins} from '../assets/preortho-origin.js?v=5';
import {pose,tonguePoint,toothSurface} from '../assets/preortho-model.js?v=5';
import {contactMap,bearing,edge,near,reaction} from '../assets/preortho-load.js?v=5';
import {deepPaths,deepLandmarks} from '../assets/preortho-deep.js?v=5';
import {section,deviceSection} from '../assets/preortho-section.js?v=5';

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
