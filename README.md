# 🦷 JH의 덴탈시냅스

임상 치과 레퍼런스를 한곳에 모은 **확장형 노트 허브**입니다. 메인(`index.html`)이 허브이고, 각 주제는 독립 하위 페이지로 분리해 계속 추가합니다.

> 기준: 국내 임상 환경 + 국제 가이드라인 · 언어: 한국어 · 개인 임상 노트

## 페이지 구성

| 페이지 | 파일 | 내용 |
|---|---|---|
| 🏠 **메인 허브** | `index.html` | 빠른 진입, 분야 필터, 통합 검색을 제공하는 임상 노트 허브 |
| 💊 **치과 약물·처방 가이드** | `drug-guide.html` | 술식·상황별 처방 프로토콜, 약물 카탈로그, 알레르기 대체, 소아 용량, 응급·구강내과 복약지도 |
| 🦴 **MRONJ 임상권고안 2025** | `mronj.html` | 약물관련 악골괴사의 진단·위험요인·예방/휴약·병기·보존/수술·재발·의사결정 |
| 🦷 **프리올소 (PreOrtho)** | `preortho.html` | 혼합치열기 5개 증례의 원인과 Type I·II·III의 구조, 접촉 반력 및 자세 변화 시뮬레이션 |
| 🫦 **교합학 (Occlusion)** | `occlusion.html` | CR/MIP·하악운동·교합 양식·교합기·임플란트 교합·TMD·스플린트·교합조정 |
| 🦷 **측두하악장애와 저작근장애** | `tmd-mmd.html` | DC/TMD 기반 감별, 자가관리·약물·교합장치·운동·물리치료·주사·관절 술식 |
| 🦷 **임플란트 주위질환 · 합병증** | `peri-implant.html` | **텍스트 중심 임상 핸드북**. 건강·점막염·주위염 진단, 기준 탐침·방사선, 감별진단, 위험요인, 예방, 비수술·수술 치료, 보철·기계적 합병증, SPIC 유지관리, 차팅 템플릿 |
| 🧬 **PDRN 치과 임상 총정리** | `pdrn.html` | PDRN·PN 기전, 국내 치과 활용, TMD·임플란트·치주·발치·MRONJ 근거와 안전 |
| 🛠️ **현대 발치술과 발치 기구** | `extraction.html` | elevator·forceps부터 periotome·축방향 견인·piezosurgery·잔존치근·관상절제술 |
| 💎 **라미네이트 (베니어)** | `veneer.html` | 무삭제·최소삭제 베니어의 적응증·삭제·재료·제작·접착·브랜드·장기 근거 |
| 🩸 **항혈전제 환자 치과치료** | `antithrombotic.html` | 항혈소판제·Warfarin·DOAC 환자의 시술 출혈위험, 약물 조정, 국소 지혈과 상호작용 |
| 📖 **KCD 치과 코드 뷰어** | `kcd.html` | 치과 관련 KCD 코드 계층 검색·복사·교차참조 |
| 🚨 **치과 진료 중 응급상황 대응** | `emergency.html` | 실신·쇼크·아나필락시스·흉통·천식·저혈당·경련·기도폐쇄의 첫 대응, 응급약물, BLS |
| 🎗️ **암 치료 환자의 치과진료** | `cancer-care.html` | 암 수술·항암·방사선 전후 발치·임플란트, CBC 판단, ORN·MRONJ, 협진 기준 |
| 🩺 **전신질환자 치과관리** | `systemic.html` | 심혈관·당뇨·신장·간·임신·내분비·항암·면역억제 환자의 치과관리 |

## 프리올소 시뮬레이션

- 모형에서 확인할 부위를 두 번 누르면 250%로 확대됩니다. 전후 비교에서도 두 모형의 중심과 배율이 함께 바뀝니다. 드래그로 이동하고 + 버튼으로 최대 400%까지 확대할 수 있습니다. 다시 두 번 누르거나 배율을 누르면 원래 크기로 돌아갑니다.
- 반원 아이콘으로 모형 배경을 바꿀 수 있습니다. WebGL 2와 소프트웨어 렌더러에서 같은 코드로 만든 재질, 표면 무늬와 그림자를 사용합니다. 장치 진하기와 단면의 색은 관찰을 위한 표현입니다. 절단면의 색 띠는 실제 법랑질이나 상아질의 두께를 나타내지 않습니다.
- Node.js 24에서 `node --test tests/preortho.mjs`로 시작·종료 자세, 접촉 방향, 장치 제거, 과개교합의 이동 경로, 단면과 렌더링을 검사할 수 있습니다.
- `부정교합 원인`은 [아랫입술 끼임](preortho.html#cause-overjet), [전치 맹출과 폐구](preortho.html#cause-deep), [측절치 맹출 공간](preortho.html#cause-crowd), [구치 접촉과 혀 위치](preortho.html#cause-open), [전치 간섭과 전방 활주](preortho.html#cause-cross)를 보여 줍니다. 각 마지막 장면에서 해당 교정 과정의 시작 교합으로 이어집니다.
- `교정 과정`의 [압력 차단](preortho.html#overjet-shield)·[접촉 반력](preortho.html#deep-load)·[혀와 입술](preortho.html#open-tongue)·[치아 변화](preortho.html#crowd-result) 버튼으로 단계와 시점을 함께 바꿉니다. `접촉 반력`을 누르면 주요 성분과 [모형 단면의 법선 방향](preortho.html#cross-new-normal)을 전환할 수 있습니다. 후자는 접촉부 마찰을 무시하는 예시입니다. 대표 치관 표면과 장치 단면의 근접 여부 및 물림 단계로 반력 표시를 결정합니다. 파란 가로 눈금은 협측 여유, 주황 세로 눈금은 장치와 하악 구치 사이의 간격입니다. 접촉 허용 오차는 화면의 모형 좌표계에서만 의미가 있습니다. 재료 변형, 생체 조직 반응이나 환자의 치료 결과를 계산하지 않습니다.
- `장치 구조`에서 [Type I](preortho.html#type1)의 닫힌 전치 교합판, [Type II](preortho.html#type2)의 관통창과 두꺼운 구치부 림, [Type III 기존형](preortho.html#type3)과 [일본 신형](preortho.html#type3-new)의 상순 범퍼·비드를 비교합니다. 국내 공식 M 사이즈 사진과 2026년 일본 변경 안내를 바탕으로 한 교육용 근사 형상입니다.
- `구치 단면`에서 볼·협측 범퍼·어금니·교합 림·설측 벽·혀를 확인합니다. 이 시점에서 교정 과정을 재생하면 같은 단면에서 차폐와 접촉 방향이 표시됩니다.
- Type I에서 [돌출](preortho.html#overjet)·[과개교합](preortho.html#deep)·[총생](preortho.html#crowd), Type II에서 [개방교합](preortho.html#open), Type III에서 [반대교합](preortho.html#cross)을 선택합니다.
- 과개교합은 처음 → 장착 → 림 접촉 → 제거 직후 → 변화 예시의 다섯 단계로 봅니다. 앞니가 먼저 닿고 아래 어금니와 림 사이에 여유가 남는 예로, 장치를 빼고 다시 물면 처음의 피개로 돌아옵니다. 실제 접촉은 증례에 따라 다릅니다.
- 마지막 단계에서 [구치 맹출과 하악 회전](preortho.html#deep-eruption), [전치 경사](preortho.html#deep-angle), [하악 전치 함입](preortho.html#deep-intrusion)을 따로 재생합니다. 기본 복합 예시에는 구치 맹출과 전치 경사가 포함됩니다. `하악 기준`은 턱의 회전을 제외해 치아의 이동과 교합선 변화를 보여 줍니다. 각 기전은 교육용 가정이며 제품별 임상 효과를 보장하지 않습니다.
- `상악`에서 구개 주름과 어금니 교합면을, `구치 단면`에서 법랑질과 상아질 경계를 봅니다. 장착 중 `장치 진하기`를 낮추면 범퍼 안쪽의 치아가 보입니다.
- `혀·입술 단면`에서 장치 안쪽을 보고 `치근`을 켜서 전치 경사를 확인할 수 있습니다. 기본 크기에서 드래그하면 회전하고 확대 후에는 이동합니다.
- 빨강은 줄이려는 압력이나 간섭, 청록은 접촉했을 때의 힘, 보라색 점선은 위치 변화 예시입니다. 모형은 환자별 결과나 힘의 크기를 예측하지 않습니다.
- 치열·연조직·장치는 자바스크립트로 생성하며 별도 모델 파일과 외부 렌더링 라이브러리가 필요 없습니다. WebGL 2를 사용할 수 없으면 같은 모형을 소프트웨어로 그립니다. 아래 로컬 서버나 GitHub Pages에서 열 수 있습니다.

## 임플란트 주위질환 노트 편집 원칙

`peri-implant.html`은 잘못된 해부학적·임상적 인상을 줄 수 있는 자체 SVG 도식과 인터랙티브 시각화를 사용하지 않습니다.

- 진단 기준과 감별은 텍스트·표·체크리스트로 명확하게 기술
- 한 번의 PD나 방사선 한 장보다 **기준 대비 변화**를 강조
- 생물학적 질환과 보철·기계적 합병증을 분리해서 평가
- 특정 기구·보조제보다 원인조절과 청결 가능한 구조를 우선
- 실제 이미지가 필요할 경우 별도의 검증된 이미지 애셋을 사용하는 방향으로 확장

## 열람 방법

- **온라인**: GitHub Pages 배포 시 루트 주소의 `index.html`이 메인 허브입니다.
- **로컬**:
  ```bash
  python3 -m http.server 8000
  # http://localhost:8000/
  ```
- 약물 가이드의 일부 다이어그램은 Mermaid CDN을 사용합니다.

## 새 하위 페이지 추가

1. 새 HTML 파일을 만들고 공용 테마를 연결합니다.
   ```html
   <link rel="stylesheet" href="assets/theme.css" />
   <script src="assets/theme.js"></script>
   ```
2. `index.html`의 `notes` 배열에 메타데이터를 추가하면 메인 허브에 노출됩니다.

## 파일 구조

```text
index.html          # 메인 허브
drug-guide.html     # 약물·처방
mronj.html          # MRONJ
preortho.html       # 프리올소 교정 시뮬레이션
occlusion.html      # 교합학
tmd-mmd.html        # TMD·MMD
peri-implant.html   # 임플란트 주위질환·합병증 — 텍스트 중심
pdrn.html           # PDRN
extraction.html     # 발치술·기구
veneer.html         # 라미네이트
antithrombotic.html # 항혈전제
kcd.html            # KCD 코드
emergency.html      # 응급상황
cancer-care.html    # 암 치료 환자
systemic.html       # 전신질환
assets/preortho*    # 프리올소 화면과 치열 모형
assets/theme.css    # 공용 디자인 시스템
assets/theme.js     # 다크모드·모바일 목차·읽기 진행도
assets/charts.js    # 기존 노트에서 사용하는 경량 차트
assets/icons.svg    # 공용 아이콘 스프라이트
assets/favicon.svg  # 사이트 아이콘
```

## 면책 고지

본 노트는 **개인 정리 및 임상 보조 목적**이며 식약처 허가사항·최신 가이드라인·개별 임상판단을 대체하지 않습니다. 처방·시술 전 원전과 환자 상태를 확인하십시오.

## 주요 출처

ADA Oral Health Topics · AHA · AAPD · Korean MRONJ Position Paper 2025 · 2017 World Workshop · EFP S3 Peri-implant Guideline · AO/AAP Consensus · Korean Academy of Periodontology · 식약처/health.kr · 대한치과의사협회·치의신보. 각 페이지의 참고문헌을 우선합니다.
