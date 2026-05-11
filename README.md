# 식단 기록 앱 - Health Diet Tracker

사진 + 칼로리를 직접 입력해서 매끼 식사를 기록하는 개인용 PWA 앱입니다.

## 핵심 특징 (초보자용 MVP)

- **로그인 없음** → 인증 버그 없음
- **서버 없음** → 네트워킹 버그 없음
- **외부 API 없음** → API 키/요금/장애 걱정 없음
- 모든 데이터는 **브라우저의 IndexedDB(로컬)에만** 저장됩니다
- PWA로 설치 가능 → 홈 화면 아이콘 + 오프라인 동작

## 시작하기

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 열기.

휴대폰에서 테스트하려면 같은 와이파이의 PC IP로 접속:
```
http://<PC-IP>:5173
```
Vite가 콘솔에 표시한 Network 주소를 그대로 휴대폰에서 입력하면 됩니다.

## 빌드 / 미리보기

```bash
npm run build      # dist/ 폴더에 정적 파일 생성
npm run preview    # 빌드 결과를 로컬 서버로 띄워보기
```

빌드 결과는 정적 파일이라서 GitHub Pages, Netlify, Vercel, Cloudflare Pages 어디든 그냥 올리면 됩니다.

## 아이콘 다시 생성

```bash
npm run icons
```

`public/app-icon.svg`을 수정한 뒤 위 명령으로 PNG들이 새로 생성됩니다.

## 주요 화면

- **기록 탭** (📝): 오늘의 식사 리스트 + 우측 하단 + 버튼으로 새 기록 추가
- **통계 탭** (📊): 7일 칼로리 추이 그래프 + 날짜별 조회
- **설정 탭** (⚙️): JSON 백업/복원, 모든 기록 삭제

## 기술 스택

- **Vite + React (JS)**: 가장 보편적, AI/문서 자료 풍부
- **Tailwind CSS v4**: 유틸리티 기반 스타일링
- **Dexie.js**: IndexedDB 래퍼 (로컬 DB)
- **vite-plugin-pwa**: 서비스 워커/매니페스트 자동 생성
- **Recharts**: 칼로리 막대 그래프

## 데이터 안전 메모

- 데이터는 **브라우저 안에만** 저장돼요. 폰을 바꾸거나 브라우저 데이터를 지우면 사라집니다.
- 주기적으로 **설정 → JSON으로 내보내기**로 백업해두세요.

## 폴더 구조

```
src/
  App.jsx                  탭 라우팅
  main.jsx                 React 부트스트랩
  index.css                Tailwind 진입점
  db.js                    Dexie 스키마 + CRUD
  components/
    BottomNav.jsx          하단 탭 바
    MealForm.jsx           새 식사 입력 폼
    MealCard.jsx           식사 카드
    PhotoView.jsx          사진 blob 표시
  pages/
    RecordPage.jsx         기록 탭
    StatsPage.jsx          통계 탭
    SettingsPage.jsx       설정 탭
  utils/
    dateUtils.js           날짜 포맷
    imageUtils.js          이미지 압축
public/
  app-icon.svg             아이콘 소스
  pwa-*.png                PWA 아이콘들
scripts/
  generate-icons.js        아이콘 PNG 생성기
```

## 다음 단계 (v2 후보)

- 한국 식약처 식품영양성분 API로 음식 검색 자동 채움
- AI 자동 음식 인식 (검증 후 추가)
- Supabase로 클라우드 동기화 + 로그인
- PWABuilder/Bubblewrap으로 구글 플레이 출시
