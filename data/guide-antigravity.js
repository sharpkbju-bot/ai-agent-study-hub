/**
 * VOL. 01 — 안티그래비티 원격 에이전트 (30p, 2026-12-28 기준)
 * AI상상력대장 (황민) 비공식 실무 자료집 전체 구조화 데이터
 */
(function (global) {
  const SAFETY_ADDON_P03 = `나는 자리를 비울 거야. 애매한 부분은 가장 안전한 가정을 정하고 “가정한 것” 목록에 적은 뒤 계속 진행해.
단, 파일 삭제, 외부 전송, 게시(배포), 계정 연결, 결제는 하지 말고 내 확인을 기다려.
실제 자료가 없는 후기, 수치, 가격은 만들지 말고 [입력 필요] 로 남겨.`;

  global.GuideRegistry.register({
    id: 'antigravity-remote',
    vol: 'VOL. 01',
    title: '안티그래비티 원격 에이전트',
    shortTitle: '안티그래비티 30p',
    subtitle: '노트북 꺼도 일하는 AI, 무료 계정 실습',
    sourceFile: '안티그래비티_원격에이전트_30p.pdf',
    pages: 30,
    updatedAt: '2026-12-28',
    author: 'AI상상력대장 (황민)',
    accent: 'indigo',
    badge: 'CLOUD VM · FREE',
    summary: '구글 클라우드 격리 환경(Ubuntu VM)에서 노트북을 덮어도 계속 일하는 안티그래비티 원격 에이전트를 무료 계정으로 설정하고, 반응형 랜딩페이지·잠재고객 리드 트래커·모바일 앱·/swarm까지 실습하는 30쪽 실무 가이드입니다.',
    tags: ['클라우드 VM', 'Helium 2x', '권한 Request Review', '랜딩페이지', '리드 트래커', '/swarm'],
    kpis: [
      { value: '2배', label: 'Helium 코딩 턴 속도 (내부 시험)', accent: 'indigo' },
      { value: '40%+', label: '출력 토큰 감소 (Hydrogen 대비)', accent: 'cyan' },
      { value: '54%', label: '같은 파일 반복 읽기 감소', accent: 'emerald' },
      { value: '14개', label: '실전 요청·점검 템플릿 (P/F)', accent: 'amber' }
    ],
    chapters: [
      {
        id: 'ag-start',
        title: '1. 시작하기 · 개념과 요금제',
        pageRange: 'p.4~8',
        accent: 'indigo',
        summary: '원격 에이전트는 내 PC가 아닌 구글 클라우드 VM에서 실행되어 노트북을 꺼도 작업이 이어집니다. 이름이 비슷한 원격 컨트롤·SSH와의 차이 및 요금제별 한도를 정리합니다.',
        flowSteps: [
          { step: '01', title: '원격 켜기', desc: '클라우드 VM 선택' },
          { step: '02', title: '권한 낮추기', desc: 'Request Review 설정' },
          { step: '03', title: '한 번에 맡기기', desc: '목표·가정·검수 조건' },
          { step: '04', title: '직접 확인', desc: '게시 전 사실·화면 점검' }
        ],
        tables: [
          {
            title: '이름이 비슷한 세 가지 비교 (p.6 · 공식 Working remotely 기준)',
            headers: ['구분', '원격 에이전트', '원격 컨트롤', 'SSH 연결'],
            rows: [
              ['실행 위치', '구글 클라우드', '내 컴퓨터', '내 리눅스 서버'],
              ['PC를 끄면', '계속 작업 ✓', 'PC가 켜져 있어야 함', '서버에서 계속'],
              ['쓰는 파일', 'Drive·GitHub·업로드', '내 PC 파일 그대로', '서버의 파일'],
              ['쓸 수 있는 사람', '모든 개인 요금제', '같은 구글 계정', '개인·업무 요금제']
            ]
          },
          {
            title: '요금제별 한도 및 기능 차이 (p.7 · 공식 문서 기준)',
            headers: ['요금제', '한도 초기화', '사용 모델', '원격·/swarm', '예약·Apps 게시·/boost'],
            rows: [
              ['Free · Google AI Plus', '주간 한도', 'Helium, Hydrogen', '가능', '불가'],
              ['AI Pro 체험판', '더 낮은 체험 한도', 'Gemini 일부 모델', '가능', '요금제별 상이'],
              ['유료 AI Pro', '5시간마다 (주간 상한)', 'Neon 등 상위 모델 포함', '가능', '가능'],
              ['AI Ultra', '5시간마다 (가장 큼)', '전체 모델', '가능', '가능']
            ]
          },
          {
            title: '영상 공개본 vs 공식 문서 사실 확인 (p.8 · 2026-12-28)',
            headers: ['영상 설명·화면', '공식 문서 확인 결과'],
            rows: [
              ['모바일 앱은 출시 예정', 'Android(14+)·iOS(26+) 앱 이미 출시됨'],
              ['입력창 기본 모델 Neon', 'Neon은 유료 전용. 무료·Plus 기본은 Helium'],
              ['병렬 작업자 최대 4명', 'Swarm 문서에 인원 상한 표기 없음 (미확인)'],
              ['가상 디스크 100GB', '화면 표시 98GB (보장 사양 여부 미확인)'],
              ['무료 Starter Tier로 게시', 'Antigravity Apps 게시는 AI Pro·Ultra 제공']
            ]
          }
        ]
      },
      {
        id: 'ag-project',
        title: '2. 원격 프로젝트 · 권한과 가상환경',
        pageRange: 'p.9~14',
        accent: 'cyan',
        summary: '새 프로젝트에서 "원격"을 선택하고, 보내기 전 3초 점검(구름 표시·프로젝트·Helium·권한)을 습관화합니다. 기본 권한 Turbo를 Request Review로 낮추는 것이 핵심입니다.',
        cards: [
          {
            title: '파일 연결 3가지 & 용량 한도 (p.11)',
            badge: '공식',
            accent: 'cyan',
            body: 'Google Drive(문서·시트·PDF), GitHub 저장소(개인 계정), 직접 업로드(/home/antigravity/upload). 업로드 한도: 파일당 최대 8 MiB · 프로젝트당 50개/100 MiB · 계정 전체 2 GiB. API 키는 환경변수 대신 Network secrets 사용.'
          },
          {
            title: '권한부터 낮추기: 기본값은 Turbo (p.12)',
            badge: '주의',
            accent: 'rose',
            body: '원격 에이전트와 모바일 신규 작업의 기본값은 Always proceed (Turbo)입니다. Settings > Permissions > Remote에서 반드시 Request Review로 낮추세요. 격리 VM이라도 연결된 Drive·Gmail·GitHub에는 실제 변화가 생깁니다.'
          },
          {
            title: '가상 컴퓨터 사양 & 보존 범위 (p.13~14)',
            badge: '영상 화면',
            accent: 'indigo',
            body: 'Ubuntu 24.04 Linux VM (예시 화면 98GB 중 85GB 가용). 같은 대화로 돌아오면 VM 파일이 유지되지만, 새 대화를 열면 새 환경에서 시작합니다. 패키지 재설치가 필요하면 /env-setup 또는 Setup script를 활용하세요.'
          },
          {
            title: '시작 경로 3가지 (p.9)',
            badge: '공식',
            accent: 'emerald',
            body: '데스크톱 앱(New Project > Remote), 웹(antigravity.google.com), 명령줄 CLI(agy --remote-agent). 이름은 "[고객 이름]-랜딩-원격"처럼 지으면 모바일에서 찾기 쉽습니다.'
          }
        ],
        checklistRef: 'ag-3sec'
      },
      {
        id: 'ag-delegate',
        title: '3. 일 맡기기 · Helium과 완결형 요청문',
        pageRange: 'p.15~17',
        accent: 'violet',
        summary: '무료·Plus 기본 모델인 Helium의 생각 수준(Low~Extra)을 선택하고, 자리를 비워도 멈추지 않는 5칸 완결형 요청문(P-03)을 작성합니다.',
        bars: [
          { label: '이전 방식 반복 읽기 기준', value: 100, display: '100', accent: 'slate' },
          { label: 'Helium 모델 반복 읽기 (54% 감소)', value: 46, display: '46 (-54%)', accent: 'indigo' },
          { label: '출력 토큰 절감률 (Hydrogen 대비)', value: 40, display: '40%+ 절감', accent: 'cyan' }
        ],
        tables: [
          {
            title: '생각 수준(Thinking Level) 선택 가이드 (p.15 · 저자 제안)',
            headers: ['생각 수준', '권장 작업'],
            rows: [
              ['Low · Medium', '문구 수정, 간단한 파일 정리'],
              ['High (기본)', '랜딩페이지, 리드 트래커 제작'],
              ['Extra', '여러 파일이 얽힌 복잡한 오류 수정']
            ]
          },
          {
            title: '멈추지 않는 요청문 5칸 구조 (p.16)',
            headers: ['필수 칸', '적는 내용', '빠지면 생기는 문제'],
            rows: [
              ['목표와 대상', '누구에게 무엇을 알리는 페이지인지', '일반적이고 뻔한 문구만 출력'],
              ['필수 구성', '섹션, 버튼, 입력 항목 목록', '원하는 핵심 요소가 누락됨'],
              ['환경', '스마트폰에서도 깨지지 않는 모바일 반응형', 'PC 화면 기준으로만 제작됨'],
              ['작업 순서', '점검 → 계획 → 구현 → 시험 → 요약', '테스트 없이 코드만 쓰고 종료'],
              ['질문 처리', '애매하면 안전한 가정 기록 후 진행, 위험 행동만 대기', '추가 질문을 던지며 중간에 멈춤']
            ]
          }
        ]
      },
      {
        id: 'ag-lab1',
        title: '4. 실습 1 · 반응형 랜딩페이지 & 검수',
        pageRange: 'p.18~20',
        accent: 'emerald',
        summary: 'AI 자동화 컨설팅 랜딩페이지를 한 번에 구축하고, PC·모바일(375px) 화면 깨짐 수정 및 AI가 지어낸 가짜 후기·수치를 반드시 삭제하는 검수 과정을 다룹니다.',
        flowSteps: [
          { step: '01', title: '히어로 섹션', desc: '한 줄 가치 제안 + 무료 상담 버튼' },
          { step: '02', title: '요금제 3단', desc: '기본형 · 성장형 · 맞춤형 비교' },
          { step: '03', title: '후기 점검', desc: '실제 동의 후기만 (없으면 삭제)' },
          { step: '04', title: '문의 폼', desc: '이름·이메일·문의 + 필수 검사' }
        ],
        cards: [
          {
            title: '가장 중요한 점검: 지어낸 후기·수치 지우기 (p.20)',
            badge: '필수 경고',
            accent: 'rose',
            body: '자료 없이 "후기 3개"를 요청하면 AI가 가상의 고객명과 "리드 응답 4시간 → 3분" 같은 수치를 지어냅니다. 그대로 게시하면 거짓·과장 광고 위험이 있으므로 F-03 프롬프트로 모두 찾아 삭제하거나 [입력 필요]로 바꾸세요.'
          },
          {
            title: '직접 눌러 보고 확인하기 (p.19)',
            badge: '실무 팁',
            accent: 'emerald',
            body: '에이전트가 "모바일 390×844 가로 넘침 0건"을 보고해도 반드시 직접 열어 버튼 이동, 빈 칸 제출 오류 문구, 375px 가로 스크롤, 이미지 깨짐을 점검합니다. 깨지면 F-02로 수정합니다.'
          }
        ]
      },
      {
        id: 'ag-lab2',
        title: '5. 실습 2 · 잠재고객 리드 트래커',
        pageRange: 'p.21~23',
        accent: 'amber',
        summary: '서브 에이전트를 병렬 활용해 데이터 구조·UI·테스트를 동시에 구축하고, localStorage의 한계를 넘어 실제 문의가 나에게 도착하도록 접수처를 연결하는 방법을 정리합니다.',
        tables: [
          {
            title: '실습 2 생성 파일 구조 (p.22 · 13/13 자동 시험 통과 기준)',
            headers: ['파일명', '역할'],
            rows: [
              ['index.html · styles.css · app.js', '반응형 랜딩페이지'],
              ['leads.html · leads.css · leads.js', '잠재고객 리드 트래커 (검색·상태 필터)'],
              ['leads-schema.js · DATA_SCHEMA.md', '데이터 구조 정의 (신규 → 상담 중 → 계약 완료)'],
              ['tests/test_leads.js', '자동 입력 및 필터 단위 테스트']
            ]
          },
          {
            title: '문의 신청을 실제로 받기 위한 3가지 방법 (p.23)',
            headers: ['방법', '특징 및 조건'],
            rows: [
              ['Google 설문지 연결', '무료. 폼 버튼을 설문지 링크로 연결 (가장 간편)'],
              ['외부 폼 서비스', '서비스별 요금제 및 개인정보 처리방침 확인 필요'],
              ['Antigravity Apps 게시', 'AI Pro·Ultra 제공. 자체 데이터베이스 + https 주소 발급']
            ]
          }
        ]
      },
      {
        id: 'ag-expand',
        title: '6. 확장 · 모바일·/swarm·사용량·7일 플랜',
        pageRange: 'p.24~30',
        accent: 'blue',
        summary: '원격 localhost 미리보기 규칙, Android/iOS 앱 활용, /swarm 멀티 에이전트 분업, 주간 한도 절약법, 일주일 실천 계획을 제공합니다.',
        cards: [
          {
            title: '미리보기와 localhost 규칙 (p.24)',
            badge: '공식',
            accent: 'blue',
            body: '원격 환경의 localhost는 외부 브라우저에서 열리지 않습니다. 데스크톱/웹의 프리뷰 카드·Overview 패널 또는 모바일 앱 내 미리보기(HTTP만 지원, WebSocket/SSE 미지원)로 확인하세요.'
          },
          {
            title: '모바일 앱 지원 사양 (p.25)',
            badge: '공식',
            accent: 'cyan',
            body: 'Android 14+ (Google Play), iOS·iPadOS 26+ (App Store). EEA·영국·스위스 제외. 알림(Needs you / Finished runs)을 켜 두고, 모바일에서 새 원격 실행 시에도 권한을 Request Review로 변경하세요.'
          },
          {
            title: '/swarm 여러 에이전트 분업 (p.26)',
            badge: '모든 요금제',
            accent: 'violet',
            body: '조정자가 작업자·검증자에게 일을 나눕니다. 파일·주제가 깔끔히 나뉠 때 효과적이며, 작업자가 많을수록 한도가 빨리 소모됩니다. 한도 도달로 멈춘 작업자는 초기화 후에도 자동 재개되지 않습니다.'
          },
          {
            title: '사용량 아끼기 5원칙 (p.27)',
            badge: '공식',
            accent: 'amber',
            body: '1) Settings > Usage 먼저 확인, 2) 고칠 파일·종료 조건 명시(F-07), 3) 페이지 단위 분할, 4) 큰 변경은 /plan 먼저, 5) /goal은 반복 상한이 없으므로 주의.'
          }
        ],
        checklistRef: 'ag-7day'
      }
    ],
    prompts: [
      {
        id: 'P-01', category: '프로젝트', title: '올린 자료 먼저 읽게 하기', page: 'p.11', badge: '템플릿',
        text: `첨부한 자료를 먼저 읽고 아래를 표로 정리해 줘.\n파일 이름 | 무엇이 들어 있는지 | 이번 작업에 쓸 내용\n읽지 못한 파일은 따로 알려 줘. 아직 아무것도 만들지 마.`
      },
      {
        id: 'P-02', category: '환경 점검', title: '작업 환경(VM) 점검', page: 'p.13', badge: '영상 프롬프트',
        text: `지금 폴더 상태는 어떻게 되어 있어? 그리고 너의 가상 저장소에 대한 정보를 알고 싶어.`
      },
      {
        id: 'P-03', category: '안전·완결', title: '자리 비울 때 덧붙이는 문장', page: 'p.16', badge: '핵심 템플릿',
        text: SAFETY_ADDON_P03
      },
      {
        id: 'P-04', category: '실습 1', title: 'AI 자동화 서비스 랜딩페이지', page: 'p.18', badge: '영상 프롬프트',
        safetyAddon: SAFETY_ADDON_P03,
        text: `[AI 자동화 및 컨설팅] 서비스를 소개하는 깔끔하고 전문적인 반응형 랜딩페이지를 만들어줘. 상단 히어로 섹션에는 한 줄 핵심 가치 제안과 [무료 상담 신청] 버튼을 넣어줘. 요금제 섹션에는 [기본형, 성장형, 맞춤형] 3단계 비교 카드를 구성해줘. 고객 후기 섹션에는 실제 도입 효과를 보여주는 후기 3개를 배치해줘(자료가 없으면 [입력 필요]로 남겨줘). 문의 폼 섹션에는 이름, 이메일, 문의 내용을 입력받는 폼을 만들어줘. 모든 화면은 스마트폰에서도 깨지지 않는 모바일 반응형으로 구성해줘. 먼저 프로젝트 구조를 점검하고, 전체 계획을 세운 뒤, 코드를 작성해 구현하고, 마지막으로 버튼과 폼이 정상 작동하는지 직접 테스트한 뒤 결과를 요약해줘.`
      },
      {
        id: 'P-05', category: '실습 2', title: '잠재고객 리드 트래커 자동 구축', page: 'p.21', badge: '영상 프롬프트',
        safetyAddon: SAFETY_ADDON_P03,
        text: `이메일 리스트에 새로 유입되는 잠재고객을 관리할 수 있는 간단한 웹 기반 리드 트래커를 만들어줘. 필수 항목은 이름, 이메일, 유입 경로, 현재 상담 상태야. 서브 에이전트를 활용해 데이터 구조 설계, 화면 구현, 입력 테스트를 병렬로 나눠 진행해줘. 완성 후 테스트 더미 데이터 [3]건을 넣어 검색과 필터 기능이 잘 작동하는지 확인해줘.`
      },
      {
        id: 'P-06', category: 'Swarm', title: '랜딩페이지 점검 나눠 맡기기 (/swarm)', page: 'p.26', badge: '템플릿',
        text: `/swarm 이 랜딩페이지를 점검해 줘.\n작업자 1: 모바일 화면과 버튼, 작업자 2: 문의 폼 입력 검사,\n작업자 3: 근거 없는 문구와 수치 찾기.\n파일은 고치지 말고 결과를 하나의 표로 모아 줘.`
      },
      {
        id: 'F-01', category: '마무리', title: '마무리 보고 요청', page: 'p.14', badge: '템플릿',
        text: `작업이 끝나면 만든 파일 목록과 각 파일의 역할,\n내려받는 방법, 아직 저장되지 않은 것을 알려 줘.`
      },
      {
        id: 'F-02', category: '검수', title: '화면이 깨졌을 때 수정 요청', page: 'p.19', badge: '템플릿',
        text: `[index.html]을 열면 화면이 깨져 보여. 원인을 먼저 설명하고 고친 뒤,\nPC 너비와 375px 휴대폰 너비에서 각각 확인한 결과를 알려 줘.`
      },
      {
        id: 'F-03', category: '검수', title: '시연용 가짜 후기·수치 정리', page: 'p.20', badge: '필수 템플릿',
        text: `페이지에서 고객 후기, 도입 수치, 가격, 회사 이름 중\n내가 자료를 주지 않은 것을 모두 찾아 표로 보여 줘.\n후기 섹션은 삭제하고, 가격은 [입력 필요] 로 바꿔.\n바꾼 곳을 전후로 보여 줘.`
      },
      {
        id: 'F-04', category: '검수', title: '시험 결과를 쉬운 말로 정리', page: 'p.22', badge: '템플릿',
        text: `어떤 동작을 어떻게 시험했는지 표로 알려 줘.\n통과/실패, 시험하지 않은 것을 나눠서 적어 줘.`
      },
      {
        id: 'F-05', category: '접수 연결', title: '문의 접수 방법 비교부터', page: 'p.23', badge: '템플릿',
        text: `신청을 실제로 받으려면 어떤 방법이 있는지 비용, 데이터 저장 위치,\n설정 난이도를 표로 비교해 줘. 아직 아무것도 연결하거나 게시하지 마.`
      },
      {
        id: 'F-06', category: '모바일', title: '휴대폰용 짧은 상태 확인', page: 'p.25', badge: '템플릿',
        text: `지금까지 끝낸 것, 남은 것, 내 확인이 필요한 것을\n각각 3줄 이내로 알려 줘.`
      },
      {
        id: 'F-07', category: '사용량', title: '범위 제한 문장 (한도 절약)', page: 'p.27', badge: '템플릿',
        text: `이번에는 [index.html] 의 [요금제 섹션] 만 수정해.\n다른 파일은 열어 보기만 하고 고치지 마.\n끝나는 조건: [휴대폰 화면에서 카드 3개가 세로로 보임] .`
      },
      {
        id: 'F-08', category: '문제 해결', title: '멈춤 원인부터 묻기', page: 'p.28', badge: '템플릿',
        text: `지금 멈춘 원인 후보를 쉬운 말로 알려 줘.\n확인하는 방법을 먼저 알려 주고, 내가 확인하기 전에는 파일을 고치지 마.`
      }
    ],
    checklists: [
      {
        id: 'ag-3sec',
        title: '보내기 전 3초 점검 & 게시 전 안전 체크리스트 (p.10 · p.20)',
        items: [
          '입력창에 구름 모양과 “원격” 표시가 보인다',
          '프로젝트 이름이 내가 만든 원격 프로젝트다',
          '권한 설정을 Request Review로 확인했다 (Turbo 주의)',
          '지어낸 가짜 고객 후기와 임의 이름이 남아 있지 않다',
          '도입 수치에 내가 확인한 근거가 있고 가격이 실제와 같다'
        ]
      },
      {
        id: 'ag-7day',
        title: '안티그래비티 원격 에이전트 일주일 실천 계획 (p.29 · 하루 30분)',
        items: [
          '1일차: 원격 프로젝트 생성 및 권한 Request Review 변경 (p.9~12)',
          '2일차: P-02로 가상 컴퓨터 환경 및 디스크 상태 점검',
          '3일차: P-04 + P-03으로 반응형 랜딩페이지 생성 맡기기',
          '4일차: F-02(화면 깨짐)·F-03(가짜 수치 삭제)으로 꼼꼼히 검수',
          '5일차: P-05로 잠재고객 리드 트래커 병렬 구축 & F-04 결과 확인',
          '6일차: 모바일 앱 설치·알림 켜기 후 F-06으로 상태 확인',
          '7일차: F-05로 실제 문의 접수처(구글 폼 등) 비교 및 결정'
        ]
      }
    ],
    troubleshooting: [
      { symptom: '원격 메뉴가 안 보인다', cause: '구버전 앱·브라우저, 순차 적용, 업무 계정 관리자 미허용', solution: '앱·브라우저 최신화, 업무용 계정은 관리자에게 Hosted remote agents 활성화 요청', page: 'p.8' },
      { symptom: 'PC를 끄니 작업이 멈췄다', cause: '실행 위치가 “원격”이 아니라 “이 컴퓨터”로 설정됨', solution: '입력창 상단의 구름 모양(원격) 여부를 반드시 확인 후 새 원격 프로젝트로 실행', page: 'p.10' },
      { symptom: '올려 둔 내 파일을 못 찾는다', cause: '새 대화를 열어 새 VM이 생성되었거나 파일 미업로드', solution: '기존 대화로 돌아가거나 프로젝트 업로드(/home/antigravity/upload)·Drive 연결 확인', page: 'p.14' },
      { symptom: '질문만 하고 작업이 멈춰 있다', cause: 'Request Review 승인 대기 또는 모호한 지시문', solution: '모바일 Needs you 알림 확인, 다음 요청 시 P-03(가정 규칙) 문장 덧붙이기', page: 'p.16', promptId: 'P-03' },
      { symptom: '만들어진 화면이 깨져 보인다', cause: 'CSS 레이아웃 오류 또는 모바일 뷰포트 미반영', solution: 'F-02 템플릿으로 원인 설명과 PC·375px 모바일 두 너비 재검증을 요청', page: 'p.19', promptId: 'F-02' },
      { symptom: 'localhost 링크가 외부에서 안 열린다', cause: '원격 VM의 localhost는 내부 프리뷰 전용 주소', solution: '채팅 프리뷰 카드·Overview 패널에서 확인하고, 외부 공유는 게시(https) 또는 파일 다운로드', page: 'p.24' },
      { symptom: '문의 신청이 나에게 안 들어온다', cause: '브라우저 localStorage에만 저장되는 정적 웹앱 상태', solution: 'F-05로 Google 설문지·외부 폼·Antigravity Apps 중 접수처 선택 후 연결', page: 'p.23', promptId: 'F-05' },
      { symptom: '밤새 돌렸는데 중간에 멈췄다', cause: '무료·Plus 주간 사용량 한도 소진 또는 오류 발생', solution: 'Settings > Usage에서 초기화 시각 확인, F-08로 원인 먼저 확인 후 F-07로 범위 축소', page: 'p.27~28', promptId: 'F-08' }
    ],
    glossary: [
      { term: '원격 에이전트 (Remote Agent)', desc: '구글 클라우드의 격리된 Ubuntu VM에서 실행되어 PC를 꺼도 작업이 이어지는 모드' },
      { term: 'Helium', desc: '무료·Plus 기본 코딩 모델. 반복 읽기 54% 감소, 출력 토큰 40%+ 절감, 최대 2배 속도(내부 시험)' },
      { term: 'Request Review', desc: '민감한 작업 전에 사용자 승인을 요청하는 안전 권한 설정 (기본값 Turbo 대신 권장)' },
      { term: '/swarm', desc: '조정자·작업자·검증자로 역할을 나눠 병렬 수행하는 멀티 에이전트 명령 (모든 요금제 지원)' },
      { term: 'Network secrets', desc: 'API 키 값을 원격 환경 내부에 노출하지 않고 안전하게 전달하는 공식 보안 기능' }
    ]
  });
})(window);
