import {origins,originPose} from './preortho-origin.js?v=6';
import {contactMap,bearing} from './preortho-load.js?v=6';
import {deepPaths} from './preortho-deep.js?v=6';
import {pose,buildScene} from './preortho-model.js?v=6';
import {family,applianceParts} from './preortho-appliance.js?v=6';
import {camera,renderer,detailCamera} from './preortho-render.js?v=6';
import {annotate,labelParts} from './preortho-forces.js?v=6';
import {section,deviceSection} from './preortho-section.js?v=6';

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
  deep: {type:1,name:'과개교합',view:'angle',focus:'수직피개'},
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
      '양옆에서 들어오는 볼의 압력이 차폐벽에 닿습니다. 볼 쪽 여유와 림 접촉은 ‘구치 단면’에서 확인하세요.',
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

// Keep the actual appliance phase separate from the possible later changes.
const deepInfo={
  combined:{
    title:'구치 높이와 전치 경사',
    result:'어금니가 더 맹출해 하악이 아래·뒤로 회전하고 앞니도 기울어집니다. 하악 기준을 눌러 앞니가 함입되지 않아도 피개가 줄어드는 원리를 확인하세요.',
    lower:'아래턱을 고정해 보면 어금니가 올라오고 앞니가 기울어집니다. 앞니 치경부 높이는 처음과 같습니다.',
    notes:[
      ['장착 중','앞니가 림에 먼저 닿아 깊게 물리는 것을 막습니다. 구치도 림에 닿으면 이 예와 달리 뒤쪽 여유가 줄어듭니다.'],
      ['구치 맹출','앞니의 추가 맹출이 제한되고 구치가 더 맹출하면 앞니가 상대적으로 낮아집니다. 하악의 후하방 회전도 피개를 줄일 수 있습니다.'],
      ['전치 경사','앞니가 입술 쪽으로 기울면 절단연의 수직 위치도 달라집니다. 치아 전체의 함입과 구분합니다.']
    ]},
  eruption:{
    title:'맹출과 하악 회전',
    result:'구치 높이가 커져 하악이 아래·뒤로 회전한 예입니다. 하악을 기준으로 앞니 높이는 그대로입니다. 측면의 점선은 처음 하악 기준선입니다.',
    lower:'앞니 높이를 유지한 채 구치가 더 맹출합니다. 앞니와 구치의 상대적인 높이 차이가 줄면서 스피 만곡이 완만해집니다.',
    notes:[
      ['구치부 여유','Type I은 구치도 덮습니다. 이 예처럼 전치가 먼저 닿는지, 구치도 림에 닿는지 확인해야 합니다.'],
      ['상대적 함입','성장 중 앞니의 추가 맹출이 제한되고 구치가 더 맹출하면, 앞니가 뼈 안으로 들어가지 않아도 상대적으로 낮아집니다.'],
      ['하악 회전','구치 높이가 증가한 상태로 맞물리면 하악이 후하방으로 회전할 수 있습니다. 하안면 높이와 골격 양상도 살핍니다.']
    ]},
  angle:{
    title:'전치 경사와 절단연',
    result:'앞니가 입술 쪽으로 기울면서 절단연이 호를 따라 움직입니다. 구치 높이와 턱 위치를 그대로 둔 채 피개가 조금 줄어드는 예입니다.',
    lower:'치경부를 기준으로 치관은 입술 쪽으로, 치근은 반대쪽으로 기울어집니다. 어금니 높이는 그대로입니다.',
    notes:[
      ['치축 변화','앞니의 처음 경사와 장치 유도면의 접촉 위치에 따라 방향이 달라집니다. 이 예에서는 치관이 순측으로 기울어집니다.'],
      ['절단연','치축이 기울면 치아의 수직 투영 길이가 달라집니다. 절단연만 보고 실제 함입이라고 판단하기 어렵습니다.'],
      ['비교','치근을 켜고 측면에서 치관과 치근의 기울기를 비교하세요. 수평피개와 치조골 범위도 함께 평가합니다.']
    ]},
  intrusion:{
    title:'실제 함입의 비교 예시',
    result:'아랫앞니의 절단연과 치근단을 함께 아래로 옮긴 비교 모형입니다. 림에 닿는 힘만으로 이런 치아 이동을 확정할 수 없습니다.',
    lower:'아랫앞니가 치축을 유지하며 뿌리 방향으로 이동합니다. 구치와 하악 기준선은 움직이지 않습니다.',
    notes:[
      ['접촉 반력','림과 닿는 순간의 반력은 접촉 위치를 보여 줍니다. 힘의 지속 시간이나 실제 함입량을 알 수는 없습니다.'],
      ['실제 함입','하악 기준으로 아랫앞니의 절단연과 치근단이 함께 뿌리 방향으로 이동하는 원리를 따로 보여 줍니다.'],
      ['감별','구치가 더 맹출하거나 전치 경사가 달라져도 수직피개는 줄 수 있습니다. 전후 자료를 같은 기준으로 중첩해 봅니다.']
    ]}
};

function deepCaption(p,info,view,compare){
  const back=view==='molar',fixed=view==='lower';
  if(compare||p.step>=3.04){
    if(fixed)return info.lower;
    if(back)return p.route<2?'아래 어금니 높이가 증가한 뒤 다시 맞물린 예입니다. 하악 기준에서 치아 자체의 맹출을 확인하세요.':
      '구치 높이와 하악 위치를 고정한 예입니다. 앞니의 변화는 측면에서 확인하세요.';
    if(view==='cut'&&p.route===1)return '하악이 아래·뒤로 회전하면서 앞니가 턱과 함께 내려갑니다. 하악 기준에서 구치가 올라온 높이를 비교하세요.';
    return info.result;
  }
  if(fixed)return '하악을 고정해 치아 자체의 이동만 표시합니다. 장치를 빼고 다시 물 때까지 치아는 그대로입니다. 위의 변화 원리를 눌러 비교하세요.';
  if(p.step<.14)return back?'지금은 구치가 맞물립니다. 림 접촉 단계와 비교해 아래 어금니 위 공간을 보세요.':
    '구치가 맞물릴 때 윗앞니가 아랫앞니를 깊게 덮습니다. 보라색 눈금은 앞니가 겹친 높이입니다.';
  if(p.step<.94)return '상악을 고정하고 아래턱을 열어 장치가 들어갈 공간을 만듭니다. 앞니는 턱과 함께 움직입니다.';
  if(p.step<1.89)return back?'주황색 눈금은 하악 구치와 림 사이의 여유입니다. 볼의 압력은 협측 범퍼에 먼저 닿습니다.':
    '아래턱이 닫히면서 앞니가 림에 가까워집니다. 장착 중 벌어지는 간격에는 장치 두께와 하악의 개방이 포함됩니다.';
  if(p.step<2.11)return back?'아래 어금니와 림 사이에 여유가 남아 이 부위에는 접촉력이 없습니다. 실제 접촉은 환자마다 다릅니다.':
    view==='cut'?'림에 앞니가 닿고 혀끝은 윗앞니 뒤로 올라갑니다. 입술은 범퍼 바깥에서 모입니다. 이 순간의 반력과 이후의 치아 이동을 구분하세요.':
    '앞니가 림에 먼저 닿아 깊게 물리는 것을 막습니다. 청록색은 그 순간의 반력입니다. 구치 단면에서 뒤쪽의 여유를 보세요.';
  if(p.step<2.95)return '림에서 치아를 떼고 장치를 뺀 뒤 다시 다뭅니다. 턱이 회전하며 벌어졌던 앞니 간격이 줄어듭니다.';
  return '제거 직후에는 처음과 같은 물림으로 돌아옵니다. 다음 장면은 시간이 지난 뒤의 가능한 변화를 따로 보여 줍니다.';
}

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
const views={lower:[1.35,.13],whole:[.55,.83],top:[0,Math.PI/2],rear:[Math.PI,.54],molar:[0,0],front:[0,.025], angle:[.88,.042], side:[Math.PI/2,0], arch:[0,-1.46], cut:[Math.PI/2,0]};
const icons={
  play:'M7 4l13 8-13 8Z', pause:'M6 5h4v14H6ZM14 5h4v14h-4Z',
  replay:'M4 10a8 8 0 1 1 1.5 7 M4 4v6h6'
};
const names={play:'재생',pause:'일시정지',replay:'다시 재생'};
const stages=steps.slice(0,4).map(b=>b.textContent);
const deepStages=['처음','장착','림 접촉','제거 직후','변화 예시'];
const mechanisms=buttons('mechanism');
let mechanism='combined',lowerOnly=false;
let cause=false,lesson='',normalMode=false;
const deepMode=()=>id==='deep'&&!solo&&!cause;
const scenePose=t=>{
  const p=cause?originPose(id,t,revised):pose(id,t,revised,mechanism);
  p.normalMode=normalMode&&lesson==='load';
  return p;
};
const targets=buttons('target');
const endStep=()=>deepMode()?4:3;
let id='overjet', example=examples[id], selectedI=id;
let labels=true,manualView=false,free=false,holdUntil=0;
let solo=true,posterior=false,revised=false,selectedView='whole';
let step=0, comparing=false, playing=false, yaw=0, pitch=0, archOnly=false, orbit;
let activeStage, animation, lastTime, frame, previousIcon;
let currentParts,beforeParts,sceneKey;
let cut=false, roots=false, vectors=true, magnify=1, panX=0, panY=0;
let tint=.5, draggingRange=false;

function select(group, value, key) {
  for (const b of group) b.setAttribute('aria-pressed',String(b.dataset[key]===String(value)));
}

function updateButton() {
  const key=playing?'pause':step>=endStep()&&!comparing?'replay':'play';
  if(key===previousIcon)return;
  previousIcon=key;
  $('play').setAttribute('aria-label',names[key]);
  $('play').title=names[key];
  const path=$('play').querySelector('path');
  path.setAttribute('d',icons[key]);
  path.classList.toggle('replay',key==='replay');
}

// Material load, muscular pressure and post-removal movement are
// different events. Select a time and a plane that actually show each.
function targetPose(name){
  switch(name){
    case 'shield':return [1,id==='overjet'||id==='cross'&&!revised?'cut':'molar'];
    case 'load':return [2,id==='deep'?'side':id==='open'||id==='crowd'?'molar':'cut'];
    case 'tongue':return [2,'cut'];
    case 'result':return [endStep(),id==='crowd'?'arch':id==='open'?'cut':'side'];
  }
}
function teachingPoint(name){
  if(name==='shield'){
    if(id==='overjet')return '아랫입술이 범퍼 바깥으로 빠집니다. 빨간 화살표 끝의 막대는 아랫입술이 안쪽으로 미는 압력을 받는 지점입니다.';
    if(id==='cross'&&!revised)return '기존형의 상순 범퍼가 윗입술 압력을 받습니다. 일본 신형으로 바꾸면 윗입술 앞 범퍼가 사라집니다.';
    return (id==='cross'?'일본 신형에서는 상순 범퍼가 없어졌습니다. ':'')+'볼의 압력을 바깥 범퍼가 받습니다. 파란 가로 눈금은 치열과 협측 범퍼 사이의 여유입니다.';
  }
  if(name==='tongue')return example.posture||'혀를 받침에 얹고 혀끝을 윗앞니 뒤쪽으로 올립니다. 입술은 범퍼 바깥에서 가볍게 모읍니다.';
  if(name==='load'&&normalMode)return ({
    cross:'짧은 남색 선은 비드와 하악 벽의 접선입니다. 마찰을 무시하면 반력은 이 선에 수직입니다. 모형에서는 비드의 볼록한 면에 닿아 순측과 위쪽 성분이 함께 보입니다.',
    overjet:'짧은 남색 선은 바깥 유도면의 접선입니다. 마찰을 무시하면 반력은 이 선에 수직이며 이 예에서는 대부분 구개 쪽으로 향합니다.',
    open:'구치 단면의 짧은 남색 선은 림의 접선입니다. 마찰을 무시하면 반력은 이 선에 거의 수직으로 위아래 구치를 향합니다. 장기간의 함입량은 알 수 없습니다.',
    crowd:'남색 선은 교합 림의 접선입니다. 마찰을 무시한 반력은 이 선에 수직입니다. 협측 범퍼와 치관 사이에 여유가 있어 옆으로 미는 힘은 표시하지 않습니다.',
    deep:'거의 수평인 전치부 림에서 마찰을 무시하면 반력은 거의 수직입니다. 주황색 간격이 남은 하악 구치에는 반력이 없습니다. 남색 선은 접선입니다.'
  })[id];
  if(name==='load')return ({
    overjet:'윗앞니의 입술 쪽 치관이 바깥 유도면에 닿습니다. 청록색 점에서 구개 쪽으로 작용할 수 있는 힘을 보세요.',
    crowd:'구치가 림을 물면 위아래로 반력을 받습니다. 양옆의 파란 여유 공간은 볼의 압력이 줄어드는 부분입니다. 측절치의 확장력을 뜻하지 않습니다.',
    open:'두꺼운 구치부 림을 물면 윗어금니는 위로, 아랫어금니는 아래로 반력을 받습니다. 관통창이 있는 앞니 쪽에는 교합판 접촉을 표시하지 않습니다.',
    deep:'앞니가 먼저 닿아 림이 닫힘을 막습니다. 주황색 눈금만큼 떨어진 아래 어금니에는 접촉 반력이 없습니다. 전치 반력만으로 함입을 판단할 수 없습니다.',
    cross:'구개측 비드에 닿은 윗앞니는 입술 쪽, 아래쪽 벽에 닿은 아랫앞니는 혀 쪽으로 힘을 받는 예입니다. 앞니가 걸려 하악이 앞으로 미끄러지는 경로도 달라집니다.'
  })[id];
}
function updateText() {
  const deep=deepMode(),last=endStep();
  const p=scenePose(comparing?last:step);
  const stage=deep&&p.step>=3.04?4:Math.round(p.step);
  const stageName=(cause?origins[id].stages:deep?deepStages:stages)[stage];
  const molarLoad=!solo&&posterior&&p.load>.02&&contactMap(p).molars.every(site=>bearing(p,site));
  const phase=deep?[.14,.94,1.89,2.11,2.95,3.04].filter(t=>p.step>=t).length:0;
  const key=[id,cause,lesson,normalMode,molarLoad,stage,solo,comparing,selectedView,mechanism,phase,p.appliance>.12,p.load>.2,step>=1.51&&step<1.85,step>=2.16&&step<2.9,step>=2.9].join('/');
  if(activeStage!==key) {
    activeStage=key;
    const [headline,note]=describe(p,selectedView);
    const back=posterior||solo&&selectedView==='rear';
    const showContact=!comparing&&posterior&&p.appliance>.12;
    const info=form[family(p)];
    let words='';
    if(cause){
      const origin=origins[id];
      words=origin.text[stage];
      $('focus').textContent=origin.title;
      $('plane').textContent=origin.plane;
    }else if(deep){
      const detail=deepInfo[mechanism];
      words=deepCaption(p,detail,selectedView,comparing);
      $('focus').textContent=phase===6?detail.title:phase===5?'제거 직후':phase===3?'전치 선접촉':'수직피개';
      $('plane').textContent='측면 · 상악 고정';
    }else{
      words=example.steps?.[stage]||'';
      if(step>=1.51&&step<1.85) words='혀끝을 윗앞니 뒤로 올리고 입술을 가볍게 모읍니다. 어금니가 양쪽 교합 림에 가까워집니다.';
      if(step>=2.16&&step<2.9)words='장치를 뺀 뒤 다시 물어 보는 과정입니다. 전치 변화는 시간이 지난 뒤 가능한 예시를 압축해 보여 줍니다.';
      if(posterior&&step<.77)words='양쪽 바깥의 붉은 조직은 볼입니다. 볼은 어금니를 안쪽으로 누르고, 혀는 치열 안쪽에 놓입니다.';
      if(posterior&&step>=2.9)words='장치를 뺀 상태에서 어금니가 다시 맞물립니다. 전치부 변화는 혀·입술 단면에서 확인하세요.';
      if(showContact)words=molarLoad?(id==='open'?'두꺼운 구치부 림이 힘을 받습니다. ':'')+'림을 물면 윗어금니는 위로, 아랫어금니는 아래로 반력을 받습니다.':'볼이 안쪽으로 미는 압력을 바깥 범퍼가 받습니다. 혀는 양쪽 설측 벽 사이에서 받침 위에 놓입니다.';
      if(comparing)words=(wide.open?'처음과 변화 예시를 같은 시점에서 비교합니다. ':'설명 그림의 점선은 처음 위치입니다. ')+example.steps[3];
      if(solo)words=note;
      $('focus').textContent=solo?headline:showContact?'어금니 접촉':example.focus;
      $('plane').textContent=solo||showContact?(back?'구치 단면 · 왼쪽이 볼 쪽':'앞니 단면 · 왼쪽이 입술 쪽'):
        id==='crowd'?'상악 교합면':'앞니 단면 · 왼쪽이 입술 쪽';
    }
    if(lesson&&lesson!=='result'){
      words=teachingPoint(lesson);
      $('focus').textContent=lesson==='shield'?'압력이 닿는 곳':lesson==='tongue'?'혀와 입술의 위치':normalMode?'접촉면 법선':'접촉 반력';
    }
    select(targets,lesson,'target');
    $('normal-mode').hidden=lesson!=='load';
    select(buttons('normal'),Number(normalMode),'normal');
    $('caption').textContent=words;
    $('live-caption').textContent=comparing&&!deep?'처음과 변화 예시를 같은 시점에서 비교합니다. '+example.steps[3]:words;
    $('feature').textContent=info.size;
    $('tip').textContent=id==='deep'&&selectedView==='molar'?'교정 과정을 재생해 림과 아래 어금니 사이의 여유를 확인하세요.':selectedView==='molar'?'장착 후 유도 단계에서 구치 단면을 보면 볼의 압력과 림의 반력을 함께 볼 수 있습니다.':info.hint;
    models.setAttribute('aria-label',solo?info.title+' · '+headline:example.name+' 3D 모형 · '+(comparing?'처음과 변화 예시 비교':stageName));
    $('progress').setAttribute('aria-valuetext',comparing?'처음과 변화 예시 비교':stageName);
    select(steps,comparing?null:stage,'step');
  }
  $('progress').value=Math.round((comparing?last:step)*100);
  $('progress').style.setProperty('--percent',$('progress').value/last+'%');
  updateButton();
}

function render() {
  frame=0;
  const fast=(playing&&performance.now()>=holdUntil)||orbit||draggingRange;
  const rect=teeth.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const hardware=teeth.dataset.engine==='webgl2';
  const limit=wide.open?2460:1640;
  const density=fast?(hardware?Math.min(1.62,1000/rect.width,820/rect.height):
    Math.min(1.23,646/rect.width,486/rect.height)):
    Math.min(3,limit/rect.width,1670/rect.height);
  const w=Math.round(rect.width*density),h=Math.round(rect.height*density);
  const value=solo?2:comparing?endStep():step;
  const key=[id,value,revised,cause,lesson,normalMode,solo,comparing,selectedView,roots,mechanism].join('/');
  const p=scenePose(value);
  if(sceneKey!==key) {
    if(solo){
      const focus={front:'shield',rear:'guide',top:'rim',cut:id==='cross'?'bead':'rim',molar:'rim'}[selectedView];
      currentParts=applianceParts(p,{cut,posterior,solo,focus});
    }else currentParts=buildScene(p,archOnly,cut,roots,posterior,lowerOnly);
    const worn=!solo&&!lowerOnly&&!comparing&&p.appliance>.001;
    $('density').hidden=!worn;
    if(comparing)beforeParts=buildScene(scenePose(0),archOnly,cut,roots,posterior,lowerOnly);
    $('section').innerHTML=solo||!deepMode()&&posterior&&p.appliance>.12?
      deviceSection(p,posterior||selectedView==='rear',!solo):section(p,comparing);
    sceneKey=key;
  }
  const view=solo||posterior?detailCamera(w,h,yaw,pitch,currentParts,!solo&&posterior,roots,!solo&&id==='deep'):
    camera(w,h,yaw,pitch,archOnly,cut,roots,id==='deep',lowerOnly);
  view.fast=!!fast;
  view.zoom*=magnify;
  view.cx=w*(.5+panX)+(view.cx-w*.5)*magnify;
  view.cy=h*(.5+panY)+(view.cy-h*.5)*magnify;
  function paint(canvas,fn,parts) {
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    fn(parts,view);
  }
  // Keep the current section and the original per-surface optical densities
  // when dragging the tint slider. No new geometry or contact calculation.
  const visible=$('density').hidden||tint===.5?currentParts:currentParts.map(part=>{
    if(!part.part)return part;
    const a=part.alpha/p.appliance;
    const alpha=p.appliance*(tint<.5?a*tint*2:a+(1-a)*1.8*(tint-.5));
    return {...part,alpha};
  });
  paint(teeth,draw,visible);
  if(solo&&labels&&!free&&magnify===1&&teeth.getContext('2d').roundRect){
    labelParts(teeth,view,p,selectedView,density);
  }
  if(comparing)paint(initial,drawBefore,beforeParts);
  else if(!solo&&vectors){
    const keys=annotate(teeth,view,p,{cut,posterior,archOnly,lowerOnly,scale:density,callouts:!free&&magnify===1});
    if(keys)legend(keys);
  }
}

function redraw() {
  if(!frame)frame=requestAnimationFrame(render);
}

function clearLesson(){
  if(!lesson)return;
  lesson='';normalMode=false;
  updateHash();
}
function compare(value) {
  clearLesson();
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
  clearLesson();
  pause();
  step=Math.min(endStep(),value);
  if(comparing)compare(false);
  updateText();
}

function advance(now) {
  if(!playing)return;
  if(now<holdUntil){
    lastTime=now;animation=requestAnimationFrame(advance);return;
  }
  const last=endStep();
  const duration=deepMode()?(step>=3?3350:2240):3170;
  const next=Math.min(last,step+Math.max(0,Math.min(now-lastTime,380))/duration);
  if(cause&&step<1&&next>=1){
    step=1;holdUntil=now+1200;
  }else if(step<2&&next>=2){
    step=2;holdUntil=now+1900;
  }else if(deepMode()&&step<3&&next>=3){
    step=3;holdUntil=now+1550;
  }else step=next;
  lastTime=now;
  updateText();
  redraw();
  if(step>=last)pause();
  else animation=requestAnimationFrame(advance);
}

const maxZoom=4;
function zoom(z,x=0,y=0) {
  const previous=magnify;
  magnify=Math.max(1,Math.min(maxZoom,z));
  // Use panel coordinates in both canvases, including stacked comparison.
  // Re-centre the picked landmark where the viewport permits it.
  const limit=(magnify-1)/2;
  const adjust=v=>Math.max(-limit,Math.min(limit,v*magnify/previous));
  panX=adjust(panX-x);
  panY=adjust(panY-y);
  $('size').textContent=Math.round(magnify*100)+'%';
  $('smaller').disabled=magnify===1;
  $('larger').disabled=magnify===maxZoom;
  $('gesture').textContent=magnify===1?'드래그로 회전':'드래그로 이동';
  models.classList.toggle('enlarged',magnify>1);
  $('labels').setAttribute('aria-pressed',String(labels&&!free&&magnify===1));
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
  clearLesson();
  selectedView=key;
  free=false;
  [yaw,pitch]=views[key];
  archOnly=key==='arch';
  lowerOnly=key==='lower';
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

// Show only the cues drawn for this camera and phase.
function legend(keys){
  const defaults={risk:'압력·간섭',contact:'접촉 반력',height:'수직피개',gap:'수직 여유',lateral:'협측 여유',motion:'위치 변화'};
  for(const name in defaults){
    const el=$(name+'-key'),value=keys[name];
    const hidden=!value;
    if(el.hidden!==hidden)el.hidden=hidden;
    const title=typeof value==='string'?value:defaults[name];
    if(el.textContent!==title)el.textContent=title;
  }
  $('height-key').classList.toggle('curve',lowerOnly);
}

function updateMechanism(){
  const deep=deepMode();
  const names=cause?origins[id].stages:deep?deepStages:stages;
  demo.classList.toggle('cause',cause);
  $('targets').hidden=solo||cause;
  $('origin-notes').hidden=$('to-treatment').hidden=!cause;
  if(cause)$('origin-notes').innerHTML=origins[id].notes.map(([t,d])=>'<div><dt>'+t+'</dt><dd>'+d+'</dd></div>').join('');
  demo.classList.toggle('deep',deep);
  $('deep-options').hidden=$('deep-notes').hidden=!deep;
  $('clinical').hidden=solo||deep||cause;
  $('compare').hidden=solo||cause;
  $('vectors').textContent=cause?'방향 표시':'힘 표시';
  $('progress').max=100*endStep();
  for(const [i,b] of steps.entries()){
    b.hidden=i>=names.length;
    if(!b.hidden)b.textContent=names[i];
  }
  if(!deep){
    legend({});
    return;
  }
  select(mechanisms,mechanism,'mechanism');
  const rows=[...deepInfo[mechanism].notes,
    ['혀·입술','혀끝은 윗앞니 뒤로 올리고 입술은 범퍼 밖에 둡니다. 볼과 입술이 치열을 누르는 압력을 덜어 줍니다.'],
    ['해석','구치 저위와 전치 과맹출을 구분해 봅니다. 각 변화는 가능한 예시이며 Type I의 효과는 증례마다 다릅니다.']];
  $('deep-notes').innerHTML=rows.map(([t,d])=>'<div><dt>'+t+'</dt><dd>'+d+'</dd></div>').join('');
}

function updateHash(){
  const name=deepMode()&&mechanism!=='combined'?'deep-'+mechanism:id;
  const target=lesson&&!solo&&!cause?'-'+(normalMode&&lesson==='load'?'normal':lesson):'';
  const hash=(solo?'type'+example.type:cause?'cause-'+id:name)+(id==='cross'&&revised?'-new':'')+target;
  if(location.hash.slice(1)!==hash)history.replaceState(null,'','#'+hash);
}

function choose(key,keep=false) {
  if(!Object.hasOwn(examples,key))return;
  const atEnd=step===endStep(),time=keep?step:0;
  const previous=selectedView;
  const inspectAgain=keep&&key===id&&id==='cross'&&lesson;
  const retainNormal=normalMode;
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
  normalMode=false;
  $('versions').hidden=!cross||cause;
  $('series').hidden=cross&&!cause;
  $('series').textContent=solo?'M 사이즈 기준':'혼합치열 예시';
  $('cases').hidden=solo||!first;
  $('case-title').hidden=!solo&&first;
  $('case-title').textContent=solo?info.title:example.name;
  for(const name of ['player','compare','layers','legend','clinical'])$(name).hidden=solo;
  for(const name of ['structure','explore','device-tools'])$(name).hidden=!solo;
  const rows=[['적응증',info.indication],['앞니 부위',info.guide],['구치부 림',info.molar],['협측 범퍼',cheek],['설측·혀',tongue]];
  $('structure').innerHTML=rows.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
  if(id!=='deep')for(const name of ['focus','indication','block','principle','posture','check'])$(name).textContent=example[name];
  updateMechanism();
  for(const b of angles){
    const v=b.dataset.view;
    b.hidden=solo?['side','angle','arch','lower'].includes(v):
      ['whole','rear','top'].includes(v)||(v==='lower'&&!deepMode())||(v==='arch'&&id==='deep');
    if(v==='cut')b.textContent=solo?'앞니 단면':'혀·입술 단면';
  }
  select(buttons('mode'),solo?'device':cause?'cause':'simulation','mode');
  select(buttons('revision'),Number(revised),'revision');
  select(types,example.type,'type');
  select(cases,id,'case');
  if(cross)drawSample(types[2],'cross');
  activeStage=null;
  seek(keep&&atEnd?endStep():time);
  setView(keep?previous:solo?(id==='open'?'top':'whole'):cause?origins[id].view:example.view);
  if(inspectAgain&&!solo&&!cause){
    inspect(inspectAgain);
    normalMode=retainNormal;
    updateText();
  }
  updateHash();
}

mechanisms.forEach(b=>b.addEventListener('click',()=>{
  pause();
  clearLesson();
  mechanism=b.dataset.mechanism;
  updateMechanism();
  activeStage=null;
  if(!free&&['front','molar'].includes(selectedView)&&['angle','intrusion'].includes(mechanism))setView('side');
  updateHash();
  if(comparing){updateText();redraw();return}
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)seek(4);
  else{
    seek(3);
    // Replay only the post-removal interval, keeping the chosen viewpoint.
    $('play').click();
  }
}));

function switchMode(mode) {
  if(solo===(mode==='device')&&cause===(mode==='cause'))return;
  const keepPlane=solo&&mode==='simulation'&&(posterior||cut);
  const previous=selectedView;
  solo=mode==='device';
  cause=mode==='cause';
  manualView=keepPlane;
  choose(id);
  if(keepPlane)setView(previous);
}
buttons('mode').forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.mode)));
function inspect(name){
  const [at,plane]=targetPose(name);
  vectors=true;manualView=false;normalMode=false;
  seek(at);setView(plane);
  lesson=name;
  updateHash();updateLayers();updateText();
  if(models.getBoundingClientRect().top<0)models.scrollIntoView({block:'start'});
}
buttons('normal').forEach(b=>b.addEventListener('click',()=>{
  normalMode=b.dataset.normal==='1';
  updateHash();vectors=true;
  updateLayers();updateText();
}));
targets.forEach(b=>b.addEventListener('click',()=>inspect(b.dataset.target)));
$('to-treatment').addEventListener('click',()=>{
  switchMode('simulation');inspect('load');
  $('play').focus({preventScroll:true});
});
buttons('revision').forEach(b=>b.addEventListener('click',()=>{
  revised=b.dataset.revision==='1';
  choose(id,true);
}));
$('watch').addEventListener('click',()=>{
  switchMode('simulation');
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
$('studio').addEventListener('click',()=>{
  const on=models.classList.toggle('studio');
  $('studio').setAttribute('aria-pressed',String(on));
  $('studio').title=on?'밝은 배경으로 전환':'어두운 배경으로 전환';
});
$('size').addEventListener('click',()=>zoom(1));
$('larger').addEventListener('click',()=>zoom(magnify+.25));
$('smaller').addEventListener('click',()=>zoom(magnify-.25));
// Drag a range at preview resolution, then return to the full-size image.
for(const range of [$('tint'),$('progress')]){
  range.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.button===0){
      draggingRange=true;
      range.setPointerCapture(e.pointerId);
    }
  });
  range.addEventListener('lostpointercapture',()=>{draggingRange=false;redraw()});
}
$('tint').addEventListener('input',e=>{
  pause();
  tint=Number(e.target.value)/100;
  redraw();
});
$('roots').addEventListener('click',()=>{roots=!roots;updateLayers()});
$('vectors').addEventListener('click',()=>{vectors=!vectors;updateLayers()});
$('compare').addEventListener('click',()=>{pause();compare(!comparing)});
$('progress').addEventListener('input',e=>seek(Number(e.target.value)/100));
$('play').addEventListener('click',()=>{
  if(playing)return pause();
  if(step>=endStep()||comparing)seek(0);
  clearLesson();
  playing=true;
  updateButton();
  lastTime=performance.now();
  animation=requestAnimationFrame(advance);
});

let lastTap=null;
models.addEventListener('pointerup',e=>{
  if(!e.isPrimary||!orbit||orbit.moved||performance.now()-orbit.time>400){
    lastTap=null;
    return;
  }
  const {clientX:x,clientY:y}=e;
  const panel=(comparing?[initial,teeth]:[teeth]).map(c=>c.getBoundingClientRect())
    .find(r=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom);
  if(!panel){lastTap=null;return}
  const now=performance.now();
  if(lastTap&&now-lastTap.time<355&&Math.hypot(x-lastTap.x,y-lastTap.y)<22){
    lastTap=null;
    if(magnify>1)zoom(1);
    else zoom(2.5,(x-panel.left)/panel.width-.5,(y-panel.top)/panel.height-.5);
  }else lastTap={time:now,x,y};
});
models.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  orbit={x:e.clientX,y:e.clientY,yaw,pitch,panX,panY,time:performance.now()};
  models.setPointerCapture(e.pointerId);
});
models.addEventListener('pointermove',e=>{
  if(!orbit||!e.isPrimary)return;
  if(!orbit.moved&&Math.hypot(e.clientX-orbit.x,e.clientY-orbit.y)<3)return;
  orbit.moved=true;
  lastTap=null;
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
  select(angles,cut||posterior||archOnly||lowerOnly||solo?selectedView:null,'view');
  redraw();
});
models.addEventListener('lostpointercapture',()=>{orbit=null;redraw()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
new ResizeObserver(redraw).observe(models);
function readHash() {
  let key=location.hash.slice(1);
  if(key==='main-content'&&frame!==undefined)return;
  manualView=false;
  const jump=key.match(/-(normal|load|shield|tongue|result)$/)?.[1];
  if(jump)key=key.slice(0,-jump.length-1);
  cause=key.startsWith('cause-')&&Object.hasOwn(examples,key.slice(6).replace(/-new$/,''));
  if(cause)key=key.slice(6);
  revised=key==='type3-new'||key==='cross-new';
  const part=key.startsWith('deep-')&&deepPaths.includes(key.slice(5))?key.slice(5):null;
  mechanism=part||'combined';
  const name=part?'deep':key.replace(/-new$/,'');
  solo=!Object.hasOwn(examples,name);
  choose(solo?({type2:'open',type3:'cross'}[name]||'overjet'):name);
  if(jump&&!solo&&!cause){
    inspect(jump==='normal'?'load':jump);
    if(jump==='normal'){normalMode=true;updateHash();updateText()}
  }else if(part)seek(4);
}
types.forEach((button,i)=>drawSample(button,['overjet','open','cross'][i]));
window.addEventListener('hashchange',readHash);
readHash();
