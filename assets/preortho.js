import {pose,buildScene} from './preortho-model.js?v=2';
import {family,applianceParts} from './preortho-appliance.js?v=2';
import {camera,renderer,detailCamera} from './preortho-render.js?v=2';
import {annotate,labelParts} from './preortho-forces.js?v=2';
import {section,deviceSection} from './preortho-section.js?v=2';

const examples = {
  overjet: {
    type:1, name:'윗앞니 돌출', view:'angle', focus:'수평피개',
    indication:'윗앞니가 앞으로 기울고 수평피개가 큰 경우',
    block:'아랫입술이 끼어 윗앞니를 밖으로, 아랫앞니를 안으로 미는 압력을 줄입니다.',
    principle:'바깥 유도면이 윗앞니에 닿으면 치관에 입천장 쪽 힘이 작용할 수 있습니다.',
    posture:'아랫입술은 범퍼 밖에 둡니다. 혀는 받침에 얹고 혀끝은 윗앞니 뒤로 올립니다.',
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
    posture:'혀는 받침 위에 두고 입술은 범퍼 밖에서 힘을 뺍니다.',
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
    posture:'혀끝을 윗앞니 뒤로 올리고 코로 숨쉬기 편할 때 입술을 살짝 다뭅니다.',
    check:'휴식 시 혀 위치와 손가락 빨기, 수직 골격 양상을 함께 살핍니다.',
    steps:[
      '앞니 사이가 열려 있고 혀끝이 그 틈에 들어와 있습니다.',
      '앞니 교합판에는 관통창이 있고 어금니 쪽 림은 두껍습니다. 장치를 물면 일시적으로 더 벌어져 보입니다.',
      '혀끝이 올라가 앞니 사이에서 빠집니다. 청록색 화살표는 뒤쪽 림을 물 때 위아래 어금니가 받는 힘입니다.',
      '평소 혀가 앞니 사이에 덜 끼고 앞니의 수직 틈이 줄어든 예입니다.'
    ]
  },
  cross: {
    type:3, name:'전치부 반대교합', view:'side', focus:'앞니의 역피개',
    indication:'앞니가 먼저 걸려 입을 다물 때 아래턱이 앞으로 밀리는 기능성 반대교합',
    block:'교합 림이 앞니 걸림을 풀고 상순 범퍼가 윗입술이 미는 압력을 줄입니다.',
    principle:'안쪽 유도면이 윗앞니를 입술 쪽으로, 바깥 유도면이 아랫앞니를 혀 쪽으로 안내합니다.',
    posture:'혀는 아래 받침에 얹고 혀끝은 윗앞니 뒤로 올립니다. 윗입술은 범퍼 바깥에 둡니다.',
    check:'유도 폐구 시 전방 변위를 확인하고 골격성 III급과 감별합니다.',
    steps:[
      '앞니가 걸리면서 아래턱이 앞으로 밀려 아랫앞니가 윗앞니보다 앞에 놓인 예입니다.',
      '앞니가 떨어지면 걸림이 풀리고 아래턱이 앞으로 미끄러질 필요가 줄어듭니다.',
      '윗앞니 뒤쪽과 아랫앞니 바깥쪽에 유도면이 닿으면 서로 반대 방향으로 힘이 걸립니다.',
      '전치 경사가 달라져 윗앞니가 앞에 놓인 예입니다. 아래턱의 성장 억제를 뜻하지 않습니다.'
    ]
  }
};

const form={
  I:{
    title:'Type I · 이어진 전치 교합 림',indication:'윗앞니 돌출 · 과개교합 · 경도 총생',
    anterior:'위아래 앞니 홈 사이가 얇은 판으로 이어져 있습니다. 정중부 위아래에는 소대가 지나는 패임이 있습니다.',
    molar:'양쪽 어금니가 얇은 림을 사이에 두고 물립니다. 닫는 힘이 가해지면 치아는 반대 방향으로 힘을 받습니다.',
    lip:'아랫입술이 앞니 사이에 말려 들어오는 것을 막고 입술 압력이 치열에 직접 전달되는 것을 줄입니다.',
    guide:'위아래 치아가 서로 다른 홈에 놓입니다. 돌출된 윗앞니가 바깥 유도면에 닿으면 입천장 쪽으로 힘을 받습니다.',
    size:'M · 66.5 × 40.6 × 25.8 mm',hint:'앞니 단면에서 위아래 홈을 가르는 얇은 판을 확인하세요.'
  },
  II:{
    title:'Type II · 전치부 관통창',indication:'앞니가 닿지 않는 전치부 개방교합',
    anterior:'앞니가 놓이는 교합판에 활 모양 창이 있습니다. 위쪽에서 창을 통해 아래를 볼 수 있습니다.',
    molar:'Type I보다 두꺼운 구치부 림을 물면 어금니가 압하 방향으로 힘을 받습니다. 앞니에는 맹출할 공간을 남깁니다.',
    lip:'앞니 앞의 립 범퍼는 좌우로 이어집니다. 창 안쪽 벽은 혀가 앞니 틈으로 들어오는 것을 줄입니다.',
    guide:'앞니 사이에 놓이던 혀끝을 뒤로 빼고 위로 올리도록 유도합니다. 창을 통해 앞니에 직접 수직력을 주지는 않습니다.',
    size:'M · 66.5 × 40.6 × 25.8 mm',hint:'교합면의 관통창과 정면의 이어진 립 범퍼를 비교하세요.'
  },
  III:{
    title:'Type III · 높은 상순 범퍼',indication:'기능성 전방 이동을 동반한 전치부 반대교합',
    anterior:'가운데가 패인 높은 상순 범퍼와 두툼한 하순 쪽 벽이 있습니다. 전치 교합판은 이어져 있습니다.',
    molar:'위아래 치아를 벌려 앞니 걸림을 풉니다. 다물 때 아래턱이 앞으로 미끄러지는 양상이 줄어들 수 있습니다.',
    lip:'상순 범퍼가 윗입술을 윗앞니에서 띄워 안쪽으로 누르는 압력을 줄입니다. 아래쪽 벽은 아랫앞니 바깥에 놓입니다.',
    guide:'구개측 유도면의 세 줄 비드가 윗앞니 뒤에 닿으면 입술 쪽으로, 하순 쪽 벽은 아랫앞니를 혀 쪽으로 안내합니다.',
    size:'M · 62.4 × 43.2 × 27.7 mm',hint:'앞니 단면과 일본 신형을 번갈아 보며 상순 범퍼와 비드를 비교하세요.'
  },
  'III-R':{
    title:'Type III · 상순 쪽 개방',indication:'기능성 전방 이동을 동반한 전치부 반대교합',
    anterior:'윗앞니 앞의 립 범퍼가 제거됐습니다. 앞니 받침은 아래로 기울어지며 Type II의 관통창과는 위치가 다릅니다.',
    molar:'양쪽 구치부가 물릴 때 앞니 걸림을 풉니다. 바깥쪽 상부 범퍼는 Type I과 같은 윤곽입니다.',
    lip:'상순이 닿는 앞쪽이 열려 있어 기존형의 상순 차폐 작용은 표시하지 않습니다. 하순 쪽 받침은 남아 있습니다.',
    guide:'제조사 자료에서 상악 구개측 유도면은 70°에서 80°로 바뀌고 비드는 약 1 mm 더 돌출됩니다. 윗앞니 뒤에 닿는 위치가 달라집니다.',
    size:'일본 2026 변경형 · 추정 윤곽',hint:'정면에서 열린 윗입술 쪽과 남아 있는 아래쪽 받침을 확인하세요.'
  }
};
const cheek='볼 쪽으로 벌어진 위아래 벽이 볼과 어금니 사이를 띄웁니다. 볼이 치열 안쪽으로 미는 압력은 이 벽에 먼저 닿습니다.';
const tongue='설측 벽 아래에서 안쪽으로 이어지는 두 날개가 혀 밑을 받칩니다. 중앙에 혀 소대가 지나는 틈이 있고 혀끝은 윗앞니 뒤로 올라갑니다.';
function describe(p,key) {
  const info=form[family(p)];
  const rear='혀 아래의 좌우 날개 사이에 소대가 움직일 공간을 남긴 구조입니다. 설측 벽이 아래로 휘어 두 날개로 이어집니다.';
  const frontGuide=p.id==='cross'?(p.revised?'앞니 받침이 아래로 기울고 상순 쪽이 열립니다. 세 줄 비드가 있는 면은 윗앞니의 입천장 쪽에 놓입니다.':'높은 상순 범퍼와 두꺼운 하순 쪽 벽 사이에 앞니 받침이 이어집니다. 윗앞니 안쪽에는 세 줄의 비드가 있습니다.'):
    p.id==='open'?'립 범퍼와 안쪽 벽 사이에 판이 끊긴 곳이 관통창입니다. 앞니가 교합판에 먼저 닿지 않도록 공간을 둡니다.':
    '윗앞니의 홈이 아랫앞니의 홈보다 입술 쪽으로 나와 있어 수평피개를 허용합니다. 가운데 판은 두 홈을 나눕니다.';
  const rows={
    whole:['구조와 적응증',info.anterior],
    top:[p.id==='open'?'전치 관통창':'전치 교합면',info.anterior],
    front:[p.revised?'상순부 개방':'립 범퍼',info.lip],
    rear:['설측 벽과 혀 받침',rear],
    cut:[p.id==='cross'?'전치 유도면':'전치부 구조',frontGuide],
    molar:['구치부 교합 림',p.id==='open'?'중앙의 두꺼운 판이 구치부 림입니다. 이 시점에서 Type I을 선택해 림 두께를 비교해 보세요.':'왼쪽과 오른쪽에서 가장 바깥에 벌어진 벽이 협측 범퍼입니다. 수평으로 가로지르는 교합 림은 안쪽 설측 벽과 연결됩니다.']
  };
  return rows[key]||rows.whole;
}

const $=id=>document.getElementById(id);
const buttons=key=>[...document.querySelectorAll('button[data-'+key+']')];
const types=buttons('type'), cases=buttons('case'), angles=buttons('view'), steps=buttons('step');
const wide=$('wide-view'), expand=$('expand'), demo=document.querySelector('.demo');
const models=$('models'), teeth=$('teeth'), initial=$('initial').querySelector('canvas');
const draw=renderer(teeth), drawBefore=renderer(initial);
const views={whole:[.55,.83],top:[0,Math.PI/2],rear:[Math.PI,.54],molar:[0,0],front:[0,.025], angle:[1.18,.075], side:[Math.PI/2,0], arch:[0,-1.46], cut:[Math.PI/2,0]};
const icons={
  play:'M7 4l13 8-13 8Z', pause:'M6 5h4v14H6ZM14 5h4v14h-4Z',
  replay:'M4 10a8 8 0 1 1 1.5 7 M4 4v6h6'
};
const names={play:'재생',pause:'일시정지',replay:'다시 재생'};
const stages=steps.map(b=>b.textContent);
let id='overjet', example=examples[id], selectedI=id;
let labels=true,manualView=false,free=false,holdUntil=0;
let solo=true,posterior=false,revised=false,selectedView='whole';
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
  const p=pose(id,step,revised);
  const key=[stage,solo,comparing,selectedView,p.appliance>.12,p.load>.2,step>=1.51&&step<1.85,step>=2.16&&step<2.9,step>=2.9].join('/');
  if(activeStage!==key) {
    activeStage=key;
    const [headline,note]=describe(p,selectedView);
    const back=posterior||solo&&selectedView==='rear';
    const showContact=!comparing&&posterior&&p.appliance>.12;
    const info=form[family(p)];
    let words=example.steps[stage];
    if(step>=1.51&&step<1.85) words='혀끝을 윗앞니 뒤로 올리고 입술을 가볍게 모읍니다. 어금니가 양쪽 교합 림에 가까워집니다.';
    if(step>=2.16&&step<2.9)words='장치를 뺀 뒤 다시 물어 보는 과정입니다. 전치 변화는 시간이 지난 뒤 가능한 예시를 압축해 보여 줍니다.';
    if(posterior&&step<.77)words='양쪽 바깥의 붉은 조직은 볼입니다. 볼은 어금니를 안쪽으로 누르고, 혀는 치열 안쪽에 놓입니다.';
    if(posterior&&step>=2.9)words='장치를 뺀 상태에서 어금니가 다시 맞물립니다. 전치부 변화는 혀·입술 단면에서 확인하세요.';
    if(showContact)words=p.load>.2?(id==='open'?'두꺼운 구치부 림이 힘을 받습니다. ':'')+'림을 물면 윗어금니는 위로, 아랫어금니는 아래로 반력을 받습니다.':'볼이 안쪽으로 미는 압력을 바깥 범퍼가 받습니다. 혀는 양쪽 설측 벽 사이에서 받침 위에 놓입니다.';
    if(comparing)words=(wide.open?'처음과 변화 예시를 같은 시점에서 비교합니다. ':'설명 그림의 점선은 처음 위치입니다. ')+example.steps[3];
    if(solo)words=note;
    $('focus').textContent=solo?headline:showContact?'어금니 접촉':example.focus;
    $('plane').textContent=solo||showContact?(back?'구치 단면 · 왼쪽이 볼 쪽':'앞니 단면 · 왼쪽이 입술 쪽'):
      id==='crowd'?'상악 교합면':'앞니 단면 · 왼쪽이 입술 쪽';
    $('caption').textContent=words;
    $('live-caption').textContent=comparing?'처음과 변화 예시를 같은 시점에서 비교합니다. '+example.steps[3]:words;
    $('feature').textContent=info.size;
    $('tip').textContent=selectedView==='molar'?'장착 후 유도 단계에서 구치 단면을 보면 볼의 압력과 림의 반력을 함께 볼 수 있습니다.':info.hint;
    models.setAttribute('aria-label',solo?info.title+' · '+headline:example.name+' 3D 모형 · '+(comparing?'처음과 변화 예시 비교':stages[stage]));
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
  const density=fast?Math.min(1.25,660/rect.width,520/rect.height):
    Math.min(2.4,limit/rect.width,1350/rect.height);
  const w=Math.round(rect.width*density),h=Math.round(rect.height*density);
  const value=solo?2:comparing?3:step;
  const key=[id,value,revised,solo,comparing,selectedView,roots].join('/');
  const p=pose(id,value,revised);
  if(sceneKey!==key) {
    if(solo){
      const focus={front:'shield',rear:'guide',top:'rim',cut:id==='cross'?'bead':'rim',molar:'rim'}[selectedView];
      currentParts=applianceParts(p,{cut,posterior,solo,focus});
    }else currentParts=buildScene(p,archOnly,cut,roots,posterior);
    if(comparing)beforeParts=buildScene(pose(id,0,revised),archOnly,cut,roots,posterior);
    $('section').innerHTML=solo||posterior&&p.appliance>.12?
      deviceSection(p,posterior||selectedView==='rear',!solo):section(p,comparing);
    sceneKey=key;
  }
  const view=solo||posterior?detailCamera(w,h,yaw,pitch,currentParts,!solo&&posterior,roots):
    camera(w,h,yaw,pitch,archOnly,cut,roots);
  view.fast=!!fast;
  view.zoom*=magnify;
  view.cx=w*(.5+panX)+(view.cx-w*.5)*magnify;
  view.cy=h*(.5+panY)+(view.cy-h*.5)*magnify;
  function paint(canvas,fn,parts) {
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    fn(parts,view);
  }
  paint(teeth,draw,currentParts);
  if(solo&&labels&&!free&&magnify===1&&teeth.getContext('2d').roundRect){
    labelParts(teeth,view,p,selectedView,density);
  }
  if(comparing)paint(initial,drawBefore,beforeParts);
  else if(!solo&&vectors)annotate(teeth,view,p,{cut,posterior,archOnly,scale:density});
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
  holdUntil=0;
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
  if(now<holdUntil){
    lastTime=now;animation=requestAnimationFrame(advance);return;
  }
  const next=Math.min(3,step+Math.min(now-lastTime,380)/3170);
  if(step<2&&next>=2){
    step=2;holdUntil=now+1900;
  }else step=next;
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
  $('labels').setAttribute('aria-pressed',String(labels&&!free&&magnify===1));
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
  selectedView=key;
  free=false;
  [yaw,pitch]=views[key];
  archOnly=key==='arch';
  cut=key==='cut';
  posterior=key==='molar';
  zoom(1);
  select(angles,key,'view');
  updateText();
  redraw();
}

function drawSample(button,key) {
  const canvas=button.querySelector('canvas');
  const p=pose(key,2,revised),parts=applianceParts(p,{solo:true});
  const [az,el]=p.id==='open'?[0,1.54]:p.id==='cross'?[.48,.57]:[.42,1.02];
  renderer(canvas)(parts,detailCamera(canvas.width,canvas.height,az,el,parts));
}

function choose(key,keep=false) {
  if(!Object.hasOwn(examples,key))return;
  const time=keep?step:0;
  const previous=selectedView;
  pause();
  id=key;
  example=examples[key];
  const first=example.type===1,cross=id==='cross';
  if(cross&&revised)example={...example,
    block:'교합 림이 앞니의 걸림을 풀어 줍니다. 일본 신형은 윗앞니 앞의 립 범퍼가 제거된 형태입니다.',
    posture:'혀는 두 날개 위에, 혀끝은 윗앞니 뒤에 둡니다. 하순은 아래쪽 벽 바깥에 둡니다.',
    principle:'더 곧게 세운 구개측 유도면과 비드가 윗앞니를 입술 쪽으로, 아래쪽 벽은 아랫앞니를 혀 쪽으로 유도합니다.'};
  const info=form[family({id,revised})];
  if(first)selectedI=key;
  $('versions').hidden=!cross;
  $('series').hidden=cross;
  $('series').textContent=solo?'M 사이즈 기준':'혼합치열 예시';
  $('cases').hidden=solo||!first;
  $('case-title').hidden=!solo&&first;
  $('case-title').textContent=solo?info.title:example.name;
  for(const name of ['player','compare','layers','legend','clinical'])$(name).hidden=solo;
  for(const name of ['structure','explore','device-tools'])$(name).hidden=!solo;
  const rows=[['적응증',info.indication],['앞니 부위',info.guide],['구치부 림',info.molar],['협측 범퍼',cheek],['설측·혀',tongue]];
  $('structure').innerHTML=rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
  for(const name of ['focus','indication','block','principle','posture','check'])$(name).textContent=example[name];
  for(const b of angles){
    const v=b.dataset.view;
    b.hidden=solo?['side','angle','arch'].includes(v):['whole','rear','top'].includes(v);
    if(v==='cut')b.textContent=solo?'앞니 단면':'혀·입술 단면';
  }
  select(buttons('mode'),solo?'device':'simulation','mode');
  select(buttons('revision'),Number(revised),'revision');
  select(types,example.type,'type');
  select(cases,id,'case');
  if(cross)drawSample(types[2],'cross');
  activeStage=null;
  seek(time);
  setView(keep?previous:solo?(id==='open'?'top':'whole'):example.view);
  const hash=(solo?'type'+example.type:key)+(cross&&revised?'-new':'');
  if(location.hash.slice(1)!==hash)history.replaceState(null,'','#'+hash);
}

function switchMode(device) {
  if(solo===device)return;
  const previous=selectedView;
  solo=device;
  choose(id);
  manualView=previous==='molar'||previous==='cut';
  if(manualView)setView(previous);
}
buttons('mode').forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.mode==='device')));
buttons('revision').forEach(b=>b.addEventListener('click',()=>{
  revised=b.dataset.revision==='1';
  choose(id,true);
}));
$('watch').addEventListener('click',()=>{
  switchMode(false);
  $('play').focus({preventScroll:true});
  $('play').click();
});
types.forEach(b=>b.addEventListener('click',()=>{
  const maintain=manualView&&(solo||cut||posterior);
  choose([null,selectedI,'open','cross'][b.dataset.type],maintain);
  manualView=maintain;
}));
cases.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.case,manualView&&(cut||posterior))));
steps.forEach(b=>b.addEventListener('click',()=>seek(Number(b.dataset.step))));
angles.forEach(b=>b.addEventListener('click',()=>{
  manualView=true;
  setView(b.dataset.view);
}));
$('labels').addEventListener('click',()=>{
  if(free||magnify!==1){
    labels=true;setView(selectedView);
  }else{
    labels=!labels;
    $('labels').setAttribute('aria-pressed',String(labels));
    redraw();
  }
});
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
  if(solo&&!free){
    free=true;
    $('labels').setAttribute('aria-pressed','false');
  }
  yaw=orbit.yaw-(e.clientX-orbit.x)*.011;
  if(posterior)yaw=Math.max(-.72,Math.min(.72,yaw));
  if(cut)yaw=Math.max(.53,Math.min(2.61,yaw));
  pitch=Math.min(1.54,Math.max(-1.54,orbit.pitch+(e.clientY-orbit.y)*.009));
  if(posterior)pitch=Math.max(-.58,Math.min(.58,pitch));
  if(cut)pitch=Math.max(-.81,Math.min(.81,pitch));
  select(angles,cut||posterior||archOnly||solo?selectedView:null,'view');
  redraw();
});
models.addEventListener('lostpointercapture',()=>{orbit=null;redraw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(redraw).observe(models);
function readHash() {
  const key=location.hash.slice(1);
  if(key==='main-content'&&frame!==undefined)return;
  manualView=false;
  revised=key==='type3-new'||key==='cross-new';
  const name=key.replace(/-new$/,'');
  solo=!Object.hasOwn(examples,name);
  choose(solo?({type2:'open',type3:'cross'}[name]||'overjet'):name);
}
types.forEach((button,i)=>drawSample(button,['overjet','open','cross'][i]));
window.addEventListener('hashchange',readHash);
readHash();
