import {pose} from './preortho-model.js?v=5';
import {deepOrigin} from './preortho-deep.js?v=5';

const ramp=(x,a,b)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return t*t*(3-2*t);
};

// Each short demonstration ends in the initial bite of its own case.
// These are separate observations, not a treatment trajectory played backwards.
export function originPose(id,step,revised=false){
  if(id==='deep')return deepOrigin(step);
  const p={...pose(id,0,revised),step,cause:true,emerging:0};
  if(id==='overjet'){
    const lean=ramp(step,1.24,2.94);
    p.tipU=.182+.112*lean;
    p.tipL=.088-.043*lean;
    p.lipTrap=ramp(step,.06,1.11);
  }else if(id==='crowd'){
    p.emerging=4.26*(1-ramp(step,.6,2.94));
    p.crowd=.73+.27*ramp(step,.1,2.4);
  }else if(id==='open'){
    // Posterior teeth close first. The habit can also be secondary to an
    // existing gap. Do not imply a single swallow caused an open bite.
    p.space=p.posterior=3.8*(1-ramp(step,0,1));
    p.tongueFront=ramp(step,1.12,2.4);
    p.tongueLift=.62*(1-ramp(step,.98,1.76));
  }else if(id==='cross'){
    // Close to the edge contact, slide around it, then seat the posterior
    // segment. The clearance envelope is fitted to the illustrated crowns.
    const slide=ramp(step,1.03,2.85);
    const z=-1+4.6*slide;
    const approach=1-ramp(step,0,1);
    p.protrusion=z;
    p.space=3.76*approach+Math.min(2.37,Math.max(0,1.966-1.001*z));
    p.posterior=2.88*approach+1.5*(1-ramp(step,1.12,2.28))+.24*(1-ramp(z,3.11,3.6));
  }
  return p;
}

export const origins={
  overjet:{
    view:'cut',title:'아랫입술과 전치 경사',plane:'앞니 단면',
    stages:['수평피개','입술 끼임','압력 방향','경사 변화'],
    text:[
      '윗앞니가 앞에 있어 입술을 편하게 다물기 어렵습니다. 치아의 기울기와 턱의 앞뒤 관계를 따로 봅니다.',
      '입을 다물려 할 때 아랫입술이 윗앞니 뒤로 말려 들어갑니다. 윗앞니와 아랫앞니 사이에 낀 아랫입술을 보세요.',
      '아랫입술이 오래 끼면 윗앞니 안쪽에는 입술 쪽으로, 아랫앞니 바깥에는 혀 쪽으로 압력이 걸릴 수 있습니다.',
      '앞니 경사가 달라지며 수평피개가 커진 예입니다. 입술 끼임은 돌출의 결과로 생겨 돌출을 유지하기도 합니다.'
    ],
    notes:[['치아와 턱','윗앞니의 순측 경사, 상악의 전방 위치, 하악 후퇴가 각각 또는 함께 수평피개를 키울 수 있습니다.'],['관찰점','편한 자세에서 아랫입술이 윗앞니 뒤에 놓이는지 봅니다. 이 장면은 치축과 입술만 바꿉니다.'],['Type I','립 범퍼가 입술을 앞니에서 띄웁니다. 바깥 유도면이 돌출된 치관에 닿을 때의 힘은 따로 표시합니다.']]
  },
  deep:{
    view:'side',title:'앞니 높이와 닫힘 경로',plane:'측면 · 상악 고정',
    stages:['높이 차이','전치 맹출','구치 여유','깊은 피개'],
    text:[
      '구치가 완전히 닿기 전입니다. 앞니가 얼마나 올라왔는지와 어금니가 맞물리는 높이를 따로 살펴봅니다.',
      '아래턱을 같은 위치에 두고 아랫앞니만 더 맹출하는 경우입니다. 치근을 켜면 뿌리도 함께 움직입니다.',
      '앞니가 높고 구치부가 상대적으로 낮은 예입니다. 앞니가 겹친 뒤에도 구치 사이에는 닫힐 여유가 남습니다.',
      '구치가 닿을 때까지 하악이 더 닫히며 수직피개가 깊어집니다. 앞니 맹출과 턱 회전은 다른 움직임입니다.'
    ],
    notes:[['치성 요인','전치의 과맹출, 구치의 상대적 저위, 앞니의 설측 경사, 깊은 스피 만곡을 구분합니다.'],['골격 요인','하안면 높이와 하악의 성장 방향도 피개에 관여합니다. 여기서는 맹출과 폐구만 분리해 봅니다.'],['Type I','전치 선접촉과 구치 림 접촉은 다릅니다. 장착 직후 벌어진 물림과 제거 후 나타날 수 있는 변화도 나눠 봅니다.']]
  },
  crowd:{
    view:'front',title:'앞니가 나올 자리',plane:'상악 교합면',
    stages:['공간 부족','맹출 경로','안쪽 맹출','겹침·회전'],
    text:[
      '가운데 앞니와 송곳니 사이에 두 번째 앞니가 들어갈 자리가 부족합니다. ‘상악’에서 공간을 확인해 보세요.',
      '옆 앞니가 입천장 쪽에서 나오기 시작합니다. 치아 폭은 유지하고 맹출 경로와 방향을 바꿔 보여 줍니다.',
      '옆 앞니가 치열 안쪽으로 비껴 나오고 가운데 앞니도 일부 돌아갑니다. ‘상악’에서 안으로 들어간 치아를 확인하세요.',
      '앞니가 겹쳐 나온 예입니다. 볼의 압력만으로 공간 부족의 원인을 설명할 수는 없습니다.'
    ],
    notes:[['공간 부족','치아 폭의 합과 치열궁에서 쓸 수 있는 길이를 비교합니다. 유치의 조기 상실로 자리가 줄어들 수도 있습니다.'],['맹출 경로','영구치가 나오는 방향과 순서, 이미 난 치아의 회전을 확인합니다. 같은 총생도 필요한 공간이 다릅니다.'],['Type I','협측 범퍼는 볼의 압력을 덜어 줍니다. 치열이 넓어지는 정도나 배열에 필요한 공간이 확보될지는 별도로 평가합니다.']]
  },
  open:{
    view:'cut',title:'앞니 틈과 혀의 휴식 위치',plane:'앞니 단면',
    stages:['다물기 전','구치 접촉','혀 개입','휴식 위치'],
    text:[
      '앞니의 수직 발육이 부족하거나 구치가 상대적으로 높으면 다물어도 앞니 틈이 남을 수 있습니다.',
      '뒤쪽 어금니는 맞물렸습니다. 앞니 사이에 남은 틈에 혀가 들어가는 과정도 살펴보세요.',
      '혀끝이 틈으로 들어갑니다. 먼저 생긴 공간에 혀가 적응한 것인지도 구분해야 합니다.',
      '휴식 때도 혀가 오래 머물면 틈이 유지될 수 있습니다. 삼킬 때만 잠시 닿는 현상과 구분합니다.'
    ],
    notes:[['성장과 맹출','전치 저위, 구치 고위와 골격성 수직 성장 양상을 함께 봅니다.'],['습관과 자세','손가락 빨기의 기간과 빈도, 혀가 평소 머무는 위치, 입술 폐쇄와 코 호흡의 어려움을 확인합니다.'],['Type II','전치부 창은 수직 공간을 남깁니다. 두꺼운 뒤쪽 림을 물 때의 반력과 혀 받침 위의 자세 변화를 비교합니다.']]
  },
  cross:{
    view:'side',title:'앞니의 간섭과 하악 변위',plane:'측면 · 기능성 예시',
    stages:['유도 폐구','전치 걸림','전방 활주','역피개'],
    text:[
      '아래턱이 앞으로 미끄러지기 전입니다. 안쪽으로 기운 윗앞니와 아랫앞니의 끝이 가까워집니다.',
      '앞니 끝이 먼저 만나고 구치 사이가 남습니다. 이 접촉에서 바로 물기 어려운 경우를 보여 줍니다.',
      '걸린 앞니를 피해 아래턱과 아랫니가 함께 앞으로 움직입니다. 보라색 점선은 턱의 이동 방향입니다.',
      '앞으로 미끄러진 위치에서 어금니가 맞물리고 아랫앞니가 앞에 놓입니다. 골격성 반대교합은 별도 감별이 필요합니다.'
    ],
    notes:[['기능성 변위','다물기 시작할 때의 전치 관계와 평소 꽉 물었을 때의 관계가 달라지는지 봅니다.'],['다른 원인','치성 경사, 상악 열성장, 하악 과성장도 역피개를 만들 수 있습니다. 이 모형은 기능성 전방 활주를 보여 줍니다.'],['Type III','교합 림이 앞니 걸림을 풀어 줍니다. 상악 구개측 비드와 하악 순측 벽의 접촉 방향을 확인하세요.']]
  }
};
