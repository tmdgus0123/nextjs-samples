# Next.js Samples

Next.js App Router 기반으로 UI 컴포넌트와 상태 관리, 이전에 사용했던 Library 예제를 정리한 샘플 프로젝트입니다.

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:3000 으로 접속하면 메인 페이지를 확인할 수 있습니다.

## 스크립트

- `npm run dev`: 개발 서버 실행
- `npm run build`: 프로덕션 빌드
- `npm run start`: 빌드 결과 실행
- `npm run lint`: ESLint 검사
- `npm run type-check`: TypeScript 타입 검사
- `npm run format`: Prettier 포맷 적용
- `npm run format:check`: Prettier 포맷 검사

## 페이지 구성

### 메인 페이지

- 경로: `src/app/page.tsx`
- 데모 컴포넌트: `src/components/features/UserInputDemo.tsx`
- 목적: 사용자 입력 UI와 폼 검증 흐름 시연
- 포함된 UI:
  - Input
  - Select
  - Checkbox
  - Textarea
  - Radio Group
  - Switch
  - Button
- 적용 기능:
  - react-hook-form 기반 폼 상태 관리
  - zod 스키마 기반 유효성 검사
  - 실시간 입력 상태 요약 패널

### Zustand 페이지

- 경로: `src/app/zustand/page.tsx`
- 데모 컴포넌트: `src/components/features/ZustandShowcase.tsx`
- store: `src/stores/useZustandDemoStore.ts`
- 목적: 여러 UI 블록이 하나의 Zustand store를 동시에 구독하는 패턴 시연
- 포함된 기능:
  - 공유 카운터 상태
  - 증감 step 제어
  - 모드 선택
  - 알림 토글
  - 최근 액션 로그 출력

### Grid 페이지

- 경로: `src/app/grid/page.tsx`
- 데모 컴포넌트: `src/components/features/YeomGridShowcase.tsx`
- 목적: 데이터 그리드 기반 목록 조회/필터/표현 패턴 시연
- 포함된 기능:
  - 커스텀 컬럼 정의 및 너비/정렬 제어
  - 상태(Status) 배지 렌더링
  - 다중 선택 필터(Multi Filter)
  - 진행률(%) 표현

### Leaflet 페이지

- 경로: `src/app/leaflet/page.tsx`
- 데모 컴포넌트: `src/components/features/LeafletShowcase.tsx`
- 관련 컴포넌트: `src/components/map/MapView.tsx`, `src/components/map/CustomPopup.tsx`, `src/components/map/ExternalDetailModal.tsx`
- 목적: 지도 상의 폴리곤 데이터 시각화 및 선택/상세 확인 흐름 시연
- 포함된 기능:
  - `next/dynamic` 기반 클라이언트 전용 지도 로딩(SSR 비활성)
  - 샘플 폴리곤 데이터 렌더링
  - 커스텀 팝업 표시
  - 외부 상세 모달 연동

### Chart.js 페이지

- 경로: `src/app/chartjs/page.tsx`
- 데모 컴포넌트: `src/components/features/ChartJsShowcase.tsx`
- 관련 차트 컴포넌트:
  - `src/components/charts/LineChart.tsx`
  - `src/components/charts/BarChart.tsx`
  - `src/components/charts/AreaChart.tsx`
  - `src/components/charts/MixedChart.tsx`
- 목적: 시계열/비교/혼합 차트 구성 패턴 시연
- 포함된 기능:
  - 월/일/주 라벨 데이터 생성
  - 라인/바/에어리어/혼합 차트 렌더링
  - 공통 옵션/타입 기반 재사용 구조

## 컴포넌트 구조

- `src/components/ui`
  - shadcn/ui 스타일로 로컬 구현한 공통 UI 컴포넌트
- `src/components/features`
  - 페이지에서 사용하는 기능 단위 데모 컴포넌트
- `src/stores`
  - Zustand store 정의
- `src/lib/utils.ts`
  - `cn` 유틸 제공

## 사용 라이브러리

### Next.js

- 역할: App Router 기반 React 프레임워크
- 사용 이유: 파일 시스템 라우팅, 서버/클라이언트 컴포넌트 구조, 개발 편의성 제공

### Tailwind CSS

- 역할: 유틸리티 클래스 기반 스타일링 시스템
- 사용 이유: 빠른 UI 구성, 일관된 spacing/typography/색상 조합, 반응형 구현 용이

### Radix UI

- 역할: 접근성과 키보드 인터랙션이 검증된 low-level UI primitive 제공
- 사용 패키지:
  - `@radix-ui/react-select`
  - `@radix-ui/react-checkbox`
  - `@radix-ui/react-label`
  - `@radix-ui/react-radio-group`
  - `@radix-ui/react-switch`
- 사용 이유: Select, Checkbox, Switch 같은 상호작용 컴포넌트를 안정적으로 구현 가능

### shadcn/ui

- 역할: Radix UI + Tailwind 기반 컴포넌트 설계 패턴
- 적용 방식:
  - `src/components/ui` 하위에 프로젝트 맞춤형 컴포넌트를 직접 구성
  - 공통 유틸 `cn`으로 클래스 병합 처리
- 사용 이유: 디자인 커스터마이징 자유도가 높고, 프로젝트 내부에서 직접 제어 가능

### react-hook-form

- 역할: 폼 상태 관리와 제출 처리 최적화
- 사용 이유: 불필요한 리렌더를 줄이면서 다양한 입력 컴포넌트를 일관성 있게 제어 가능

### zod

- 역할: 타입 안전한 스키마 정의 및 유효성 검사
- 사용 이유: 폼 규칙을 코드로 명확히 선언하고 에러 메시지를 일관되게 관리 가능

### Zustand

- 역할: 간결한 전역 상태 관리 라이브러리
- 사용 이유: 보일러플레이트가 적고, 여러 컴포넌트에서 동일 상태를 쉽게 공유 가능
- 이 프로젝트 적용 방식:
  - `useZustandDemoStore`에서 상태와 액션을 함께 정의
  - 페이지 내 여러 카드가 동일 store를 구독해 즉시 동기화

### Chart.js (+ react-chartjs-2)

- 역할: 선형/막대/혼합 등 다양한 데이터 시각화 차트 렌더링
- 사용 패키지:
  - `chart.js`
  - `react-chartjs-2`
- 사용 이유: React 컴포넌트 방식으로 차트를 구성할 수 있고, 옵션/데이터 구조가 명확해 대시보드 UI 구현에 적합
- 이 프로젝트 적용 방식:
  - `src/components/charts` 하위에서 차트 공통 타입/유틸 분리
  - 기능 데모 컴포넌트에서 데이터와 옵션을 조합해 재사용

### Leaflet (+ react-leaflet)

- 역할: 인터랙티브 지도 렌더링(마커, 팝업, 레이어, 좌표 기반 표시)
- 사용 패키지:
  - `leaflet`
  - `react-leaflet`
- 사용 이유: 오픈소스 지도 생태계가 풍부하고, React와 결합해 지도 상태/이벤트를 컴포넌트 단위로 관리하기 용이
- 이 프로젝트 적용 방식:
  - 지도 영역과 상세 모달/팝업을 분리해 구성
  - `src/components/map` 하위에 지도 관련 컴포넌트와 타입을 모듈화

### clsx + tailwind-merge

- 역할: 조건부 클래스 조합 및 Tailwind 클래스 충돌 정리
- 사용 이유: shadcn/ui 스타일 컴포넌트에서 className 확장을 안전하게 처리 가능

### lucide-react

- 역할: 아이콘 컴포넌트 제공
- 사용 이유: 데모 카드와 상태 패널에 시각적 포인트를 추가하고 UI 의미 전달을 보강

