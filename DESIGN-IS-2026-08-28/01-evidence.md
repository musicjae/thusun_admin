# Evidence

## Structure

- 초기 화면 조작 요소는 9개다: 메뉴 6개와 백업/불러오기/추가 3개 (`index.html:15-17`).
- 기본 대시보드의 최대 중첩은 `main` 아래 6단계다 (`index.html:17,23`).
- 배포본은 35줄의 단일 파일이며 CSS·데이터·렌더링·입력을 한곳에 둔다 (`index.html:1-35`).
- 동일 기능이 Next.js 화면에도 별도로 존재해 문구와 동작이 이미 갈라졌다 (`app/**`, `components/**`, `index.html:20-32`).

## Visual

- 9단계 글자 크기(10–28px), 약 21개 색상 값, 반복되는 4/6/8/10/12/14/16/18/20/24px 간격이 관찰된다 (`index.html:9-11`).
- 카드·라운드·중성 배경·파란 강조색은 일관적이지만 10–12px 보조 문구가 많다 (`index.html:9`).
- 대비 실패: 파랑/옅은 파랑 3.30:1, 흰색/파랑 3.71:1, 회색 `#8b95a1`/흰색 3.04:1, 비활성 달력 1.94:1 (`index.html:9`).

## Copy and honesty

- `LIVE BRIEFING`, `오늘`, `현재 순현금`, `우선순위가 높은 업무`는 실시간·은행잔액·정렬 기능이 없는 실제 동작보다 강한 표현이다 (`index.html:23`).
- `초기화`와 `가져오기`는 데이터 삭제·덮어쓰기 결과를 충분히 설명하지 않는다 (`components/operations/data-tools.tsx:6`).
- `인사이트`, `설정`, `알림`, `전체 흐름`, `재무 보기`, 달력 이전/다음에는 실제 동작이 없거나 대상 화면이 없다 (`components/app-shell/sidebar.tsx:2-3`, `app/page.tsx:11`, `components/dashboard/operation-ribbon.tsx:3`, `components/dashboard/cash-overview.tsx:2`, `app/schedule/page.tsx:1`).
- 성과가 없을 때 전역 빈 상태와 Desilo 0건을 중복 표시한다 (`index.html:26`, `app/outcomes/page.tsx:7`).

## Weight and friction

- 배포 HTML은 19,975B, gzip 6,584B이며 최초 네트워크 요청은 문서 1개다 (`index.html:1-35`).
- 인라인 JS는 12,181B, gzip 4,106B이며 외부 번들이 없다 (`index.html:19-33`).
- 유휴 애니메이션은 없고 저장 토스트 전환만 있다 (`index.html:9,21`).
- 모달은 Escape, 포커스 이동·가두기·복귀를 지원하지 않는다 (`index.html:18,30-32`).

## Accessibility and states

- `lang=ko`, `aside/nav/main` 랜드마크, 네이티브 버튼 키보드 접근은 갖췄다 (`index.html:2,15-17`).
- 건너뛰기 링크, `aria-current`, `aria-selected`, dialog 역할, live status가 없다 (`index.html:15-18,29-32`).
- 빈 상태와 성공 토스트는 있으나 로딩·비활성·구조화된 오류 상태가 부족하다 (`index.html:18,21-32`).
- 달력은 의미 없는 div 그리드라 요일과 날짜 관계가 보조기술에 전달되지 않는다 (`index.html:28`).

