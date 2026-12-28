import {pose,buildScene} from './preortho-model.js';
import {camera,renderer} from './preortho-render.js';
import {annotate} from './preortho-forces.js';
import {section} from './preortho-section.js';

const examples = {
  overjet: {
    type:1, name:'윗앞니 돌출', view:'angle', focus:'수평피개',
    indication:'윗앞니가 앞으로 기울고 수평피개가 큰 경우',
    block:'아랫입술이 끼어 윗앞니를 밖으로, 아랫앞니를 안으로 미는 압력을 줄입니다.',
    principle:'바깥 유도면이 윗앞니에 닿으면 치관에 입천장 쪽 힘이 작용할 수 있습니다.',
    posture:'아랫입술은 범퍼 밖에 두고 혀끝은 윗앞니 뒤 받침 위에 둡니다.',
    check:'앞니 경사와 위아래 턱의 위치 차이를 구분합니다.',
    steps:[
      '아랫입술이 윗앞니 뒤로 말려 들어간 모습은 ‘혀·입술 단면’에서 확인할 수 있습니다.',
      '립 범퍼가 아랫입술이 앞니 사이로 들어가는 것을 막습니다.',
      '아랫입술이 빠지고 혀끝이 올라갑니다. 윗앞니에 닿은 유도면이 치관을 안쪽으로 안내합니다.',
      '윗앞니의 기울기가 줄어 앞뒤 간격이 좁아진 예입니다.'
    ]
  },
  deep: {
    type:1, name:'과개교합', view:'front', focus:'수직피개',
    indication:'입을 다물 때 윗앞니가 아랫앞니를 지나치게 깊게 덮는 경우',
    block:'위아래 치아 사이의 교합 림이 깊게 물리는 것을 막습니다.',
    principle:'림과 닿은 윗니는 위로, 아랫니는 아래로 반력을 받습니다.',
    posture:'혀끝은 받침 위에 두고 입술은 범퍼 밖에서 힘을 뺍니다.',
    check:'장치를 빼고 앞니의 겹침과 어금니의 맹출·접촉을 확인합니다.',
    steps:[
      '아랫앞니가 윗앞니에 가려집니다. 정면에서 보이는 아랫앞니의 높이를 보세요.',
      '교합 림의 두께만큼 위아래 치아가 떨어집니다.',
      '림에 닿는 치아가 받는 힘의 방향입니다. 장착 중에 보이는 간격에는 장치 두께가 포함됩니다.',
      '장치를 뺀 뒤에도 앞니의 수직 겹침이 줄어든 경우입니다.'
    ]
  },
  crowd: {
    type:1, name:'앞니 총생', view:'arch', focus:'치열궁과 배열',
    indication:'영구 앞니가 나면서 일부 치아가 겹치거나 돌아간 경도 총생',
    block:'볼과 입술이 치열을 안쪽으로 누르는 압력을 바깥벽이 받습니다.',
    principle:'공간이 있으면 측절치가 입술 쪽으로 배열될 수 있습니다. 차폐만으로 확장력은 알 수 없습니다.',
    posture:'혀를 받침 위에 편안히 두고 볼과 입술은 장치 바깥에 둡니다.',
    check:'치아 크기와 배열 공간을 비교합니다. 골격 확장량은 별도로 평가합니다.',
    steps:[
      '상악을 아래에서 본 모습입니다. 양쪽 두 번째 앞니가 치열 안쪽으로 들어와 있습니다.',
      '파란색 바깥벽이 볼과 치열 사이에 놓입니다.',
      '양옆에서 들어오는 볼의 압력이 차폐벽에 닿습니다. 점선은 측절치의 배열 방향 예시입니다.',
      '배열에 필요한 공간이 있을 때 앞니의 겹침과 회전이 줄어든 예입니다.'
    ]
  },
  open: {
    type:2, name:'전치부 개방교합', view:'cut', focus:'앞니 틈과 혀 위치',
    indication:'어금니가 닿아도 앞니가 벌어지고 평소 혀가 그 틈에 놓이는 경우',
    block:'혀가 앞니 틈에 오래 머물며 미는 압력을 줄이도록 혀 받침이 위치를 안내합니다.',
    principle:'두꺼운 림을 물면 위아래 어금니에 압하 방향의 힘이 걸립니다. 앞쪽은 맹출 공간을 남깁니다.',
    posture:'혀끝을 받침 위로 올리고 코로 숨쉬기 편할 때 입술을 살짝 다뭅니다.',
    check:'휴식 시 혀 위치와 손가락 빨기, 수직 골격 양상을 함께 살핍니다.',
    steps:[
      '앞니 사이가 열려 있고 혀끝이 그 틈에 들어와 있습니다.',
      '앞쪽은 열려 있고 어금니 쪽 림은 두껍습니다. 장치를 물면 일시적으로 더 벌어져 보입니다.',
      '혀끝은 받침 위에 놓입니다. 청록색 화살표는 뒤쪽 림을 물 때 위아래 어금니가 받는 힘입니다.',
      '평소 혀가 앞니 사이에 덜 끼고 앞니의 수직 틈이 줄어든 예입니다.'
    ]
  },
  cross: {
    type:3, name:'전치부 반대교합', view:'side', focus:'앞니의 역피개',
    indication:'앞니가 먼저 걸려 입을 다물 때 아래턱이 앞으로 밀리는 기능성 반대교합',
    block:'림으로 앞니 걸림을 풀고, 바깥벽으로 윗입술이 미는 압력을 줄입니다.',
    principle:'안쪽 유도면이 윗앞니를 입술 쪽으로, 바깥 유도면이 아랫앞니를 혀 쪽으로 안내합니다.',
    posture:'혀끝은 윗앞니 뒤 받침 위에 둡니다. 윗입술은 바깥벽 위에 편하게 놓습니다.',
    check:'유도 폐구 시 전방 변위를 확인하고 골격성 III급과 감별합니다.',
    steps:[
      '앞니가 걸리면서 아래턱이 앞으로 밀려 아랫앞니가 윗앞니보다 앞에 놓인 예입니다.',
      '앞니가 떨어지면 걸림이 풀리고 아래턱이 앞으로 미끄러질 필요가 줄어듭니다.',
      '윗앞니 뒤쪽과 아랫앞니 바깥쪽에 유도면이 닿으면 서로 반대 방향으로 힘이 걸립니다.',
      '전치 경사가 달라져 윗앞니가 앞에 놓인 예입니다. 아래턱의 성장 억제를 뜻하지 않습니다.'
    ]
  }
};

const $=id=>document.getElementById(id);
const buttons=key=>[...document.querySelectorAll('button[data-'+key+']')];
const types=buttons('type'), cases=buttons('case'), angles=buttons('view'), steps=buttons('step');
const wide=$('wide-view'), expand=$('expand'), demo=document.querySelector('.demo');
const models=$('models'), teeth=$('teeth'), initial=$('initial').querySelector('canvas');
const draw=renderer(teeth), drawBefore=renderer(initial);
const views={front:[0,.025], angle:[1.18,.075], side:[Math.PI/2,0], arch:[0,-1.46], cut:[Math.PI/2,0]};
const icons={
  play:'M7 4l13 8-13 8Z', pause:'M6 5h4v14H6ZM14 5h4v14h-4Z',
  replay:'M4 10a8 8 0 1 1 1.5 7 M4 4v6h6'
};
const names={play:'재생',pause:'일시정지',replay:'다시 재생'};
const stages=steps.map(b=>b.textContent);
let id='overjet', example=examples[id], selectedI=id;
let step=0, comparing=false, playing=false, yaw=0, pitch=0, archOnly=false, orbit;
let activeStage, animation, lastTime, frame, previousIcon;
let currentParts,beforeParts,sceneKey;
let cut=false, roots=false, vectors=true, magnify=1, panX=0, panY=0;

function select(group, value, key) {
  for (const b of group) b.setAttribute('aria-pressed',String(b.dataset[key]===String(value)));
}

function updateButton() {
  const key=playing?'pause':step>=3&&!comparing?'replay':'play';
  if(key===previousIcon)return;
  previousIcon=key;
  $('play').setAttribute('aria-label',names[key]);
  $('play').title=names[key];
  const path=$('play').querySelector('path');
  path.setAttribute('d',icons[key]);
  path.classList.toggle('replay',key==='replay');
}

function updateText() {
  const stage=Math.round(step);
  if(activeStage!==stage) {
    activeStage=stage;
    $('caption').textContent=comparing?'점선이 처음 위치입니다. '+example.steps[3]:example.steps[stage];
    $('live-caption').textContent=example.name+' · '+(comparing?example.steps[3]:example.steps[stage]);
    models.setAttribute('aria-label',example.name+' 3D 모형 · '+(comparing?'처음과 변화 예시 비교':stages[stage]));
    $('progress').setAttribute('aria-valuetext',comparing?'처음과 변화 예시 비교':stages[stage]);
    select(steps,comparing?null:stage,'step');
  }
  $('progress').value=Math.round((comparing?3:step)*100);
  $('progress').style.setProperty('--percent',$('progress').value/3+'%');
  updateButton();
}

function render() {
  frame=0;
  const fast=playing||orbit;
  const rect=teeth.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const limit=wide.open?1800:1250;
  const density=fast?Math.min(1.3,685/rect.width,535/rect.height):
    Math.min(2.4,limit/rect.width,1350/rect.height);
  const w=Math.round(rect.width*density), h=Math.round(rect.height*density);
  const view=camera(w,h,yaw,pitch,archOnly,cut,roots);
  view.fast=!!fast;
  view.zoom*=magnify;
  view.cx=w*(.5+panX)+(view.cx-w*.5)*magnify;
  view.cy=h*(.5+panY)+(view.cy-h*.5)*magnify;
  const value=comparing?3:step;
  const key=[id,value,archOnly,comparing,cut,roots].join('/');
  const p=pose(id,value);
  if(sceneKey!==key) {
    currentParts=buildScene(p,archOnly,cut,roots);
    if(comparing)beforeParts=buildScene(pose(id,0),archOnly,cut,roots);
    $('section').innerHTML=section(p,comparing);
    sceneKey=key;
  }
  function paint(canvas,fn,parts) {
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    fn(parts,view);
  }
  paint(teeth,draw,currentParts);
  if(comparing)paint(initial,drawBefore,beforeParts);
  else if(vectors)annotate(teeth,view,p,{cut,archOnly,scale:density});
}

function redraw() {
  if(!frame)frame=requestAnimationFrame(render);
}

function compare(value) {
  comparing=value;
  zoom(1);
  updateLayers();
  activeStage=null;
  $('initial').hidden=$('endpoint').hidden=!value;
  models.classList.toggle('compare',value);
  $('compare').setAttribute('aria-pressed',String(value));
  updateText();
  redraw();
}

function pause() {
  playing=false;
  cancelAnimationFrame(animation);
  updateButton();
  redraw();
}

function seek(value) {
  pause();
  step=value;
  if(comparing)compare(false);
  updateText();
}

function advance(now) {
  if(!playing)return;
  step=Math.min(3,step+Math.min(now-lastTime,480)/3550);
  lastTime=now;
  updateText();
  redraw();
  if(step>=3)pause();
  else animation=requestAnimationFrame(advance);
}

function zoom(z) {
  magnify=Math.max(1,Math.min(2.5,z));
  $('size').textContent=Math.round(magnify*100)+'%';
  $('smaller').disabled=magnify===1;
  $('larger').disabled=magnify===2.5;
  $('gesture').textContent=magnify===1?'드래그로 회전':'드래그로 이동';
  models.classList.toggle('enlarged',magnify>1);
  panX=panY=0;
  redraw();
}
function updateLayers() {
  $('vectors').disabled=comparing;
  $('vectors').setAttribute('aria-pressed',String(vectors&&!comparing));
  $('roots').setAttribute('aria-pressed',String(roots));
  $('legend').style.visibility=vectors&&!comparing?'visible':'hidden';
  redraw();
}

function setView(key) {
  [yaw,pitch]=views[key];
  archOnly=key==='arch';
  cut=key==='cut';
  zoom(1);
  select(angles,key,'view');
  redraw();
}

function choose(key) {
  if(!Object.hasOwn(examples,key))return;
  id=key;
  example=examples[key];
  const first=example.type===1;
  if(first)selectedI=key;
  $('cases').hidden=!first;
  $('case-title').hidden=first;
  $('case-title').textContent=example.name;
  $('plane').textContent=key==='crowd'?'상악 교합면':'앞니 단면 · 왼쪽이 입술 쪽';
  for(const name of ['focus','indication','block','principle','posture','check'])$(name).textContent=example[name];
  select(types,example.type,'type');
  select(cases,id,'case');
  activeStage=null;
  seek(0);
  setView(example.view);
  if(location.hash.slice(1)!==key)history.replaceState(null,'','#'+key);
}

types.forEach(b=>b.addEventListener('click',()=>choose([null,selectedI,'open','cross'][b.dataset.type])));
cases.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.case)));
steps.forEach(b=>b.addEventListener('click',()=>seek(Number(b.dataset.step))));
angles.forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
function resizePanel(open) {
  const name=open?'작게 보기':'크게 보기';
  expand.title=name;
  expand.setAttribute('aria-label',name);
  expand.querySelector('path').setAttribute('d',open?
    'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5':
    'M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
  document.body.classList.toggle('expanded',open);
  if(open) {
    wide.prepend(demo);
    wide.showModal();
  } else document.querySelector('.workspace').prepend(demo);
  expand.focus({preventScroll:true});
  redraw();
}
expand.addEventListener('click',()=>wide.open?wide.close():resizePanel(true));
wide.addEventListener('close',()=>resizePanel(false));
$('size').addEventListener('click',()=>zoom(1));
$('larger').addEventListener('click',()=>zoom(magnify+.25));
$('smaller').addEventListener('click',()=>zoom(magnify-.25));
$('roots').addEventListener('click',()=>{roots=!roots;updateLayers()});
$('vectors').addEventListener('click',()=>{vectors=!vectors;updateLayers()});
$('compare').addEventListener('click',()=>{pause();compare(!comparing)});
$('progress').addEventListener('input',e=>seek(Number(e.target.value)/100));
$('play').addEventListener('click',()=>{
  if(playing)return pause();
  if(step>=3||comparing)seek(0);
  playing=true;
  updateButton();
  lastTime=performance.now();
  animation=requestAnimationFrame(advance);
});

models.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  orbit={x:e.clientX,y:e.clientY,yaw,pitch,panX,panY};
  models.setPointerCapture(e.pointerId);
});
models.addEventListener('pointermove',e=>{
  if(!orbit||!e.isPrimary)return;
  if(magnify>1) {
    const limit=(magnify-1)/2, bound=v=>Math.min(limit,Math.max(-limit,v));
    panX=bound(orbit.panX+(e.clientX-orbit.x)/teeth.clientWidth);
    panY=bound(orbit.panY+(e.clientY-orbit.y)/teeth.clientHeight);
    return redraw();
  }
  yaw=orbit.yaw-(e.clientX-orbit.x)*.011;
  if(cut)yaw=Math.max(.53,Math.min(2.61,yaw));
  pitch=Math.min(1.54,Math.max(-1.54,orbit.pitch+(e.clientY-orbit.y)*.009));
  if(cut)pitch=Math.max(-.81,Math.min(.81,pitch));
  select(angles,cut?'cut':archOnly?'arch':null,'view');
  redraw();
});
models.addEventListener('lostpointercapture',()=>{orbit=null;redraw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(redraw).observe(models);
function readHash() {
  const key=location.hash.slice(1);
  if(key==='main-content'&&frame!==undefined)return;
  choose(Object.hasOwn(examples,key)?key:'overjet');
}
window.addEventListener('hashchange',readHash);
readHash();
