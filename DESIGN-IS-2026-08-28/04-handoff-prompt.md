# Handoff

```text
/make-plan Redesign TheSun Command Center. Current design failed audit at 14/30 with critical gaps in principles #4 understandable, #6 honest, #8 thorough, #10 as little design as possible.

Verdict paragraph:
> 14/30이며 정합성과 단순성의 기반인 이해 가능성·정직성·세부 완성도가 낮아, 시각 스타일은 보존하되 배포 구조와 핵심 흐름을 한 번 다시 설계해야 한다.

Why redesign and not refine: 배포되는 정적 앱과 사용되지 않는 Next 앱이 동일 기능을 중복 구현해 정합성을 구조적으로 보장할 수 없다.

Preserve:
- 중성 배경, 흰 카드, 파란 강조색과 18px radius 토큰 (`index.html:9`).
- 프로젝트·업무·성과·일정·재무의 6개 핵심 정보 구조 (`index.html:16`).

Discard:
- 정적/Next 이중 구현 (`index.html:1-35`, `app/**`). Principle #10 실패 원인.
- 실제 동작보다 강한 실시간·잔액·우선순위 표현과 무동작 제어 (`index.html:23`, Next components). Principles #4/#6 실패 원인.

Top moves:
1. Principle #10 — 정적 앱 하나를 유일한 제품으로 만들고 Next.js 중복 구현을 제거한다.
2. Principle #6 — 모든 수치와 문구를 실제 데이터 의미에 맞추고 덮어쓰기·초기화 전에 결과를 명시한다.
3. Principle #2 — 업무 완료와 프로젝트 계층 입력을 추가하되 수정·삭제 같은 범위 확장은 다음 단계로 미룬다.
4. Principle #8 — 모달 접근성, 가져오기 오류, 저장 상태, 대비를 완성한다.
5. Principle #4 — 무동작 제어와 중복 영어 표제를 제거하고 화면당 한 가지 주요 행동만 남긴다.

Redesign principles in priority order:
1. #10 As little design as possible — 제품 구현과 데이터 정의가 하나씩만 존재한다.
2. #4 Understandable — 모든 버튼과 수치가 보이는 그대로 동작한다.
3. #6 Honest — 브라우저 저장과 재무 수치의 범위를 정확히 말한다.

Deliverables: 새 정보 구조, 핵심 흐름, 상태 체크리스트, 기존 localStorage 마이그레이션, 정적 배포 검증.
Guard against: 기존 구조를 새 스타일로 복사하기, 두 앱을 동시에 유지하기, 확인되지 않은 성과·일정·재무를 만들기.
```
