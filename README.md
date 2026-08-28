# TheSun 운영 대시보드

TheSun의 프로젝트, 업무, 성과, 일정, 회계·재무를 관리하는 모바일 우선 정적 앱입니다. DB와 계정 없이 브라우저에서 바로 사용할 수 있습니다.

업무는 프로젝트·시작일·종료일을 입력하면 6주 간트차트와 월간 일정에 함께 표시됩니다. 날짜가 없는 기존 업무는 일정 미정 목록에 남습니다.

## 로컬 실행

```bash
pnpm install
pnpm build
pnpm preview
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 데이터

- 최초 데이터의 유일한 원본은 [`data/initial-data.json`](./data/initial-data.json)입니다.
- 입력한 데이터와 업무 완료 상태는 현재 브라우저의 `localStorage`에 저장됩니다.
- PC와 휴대폰 데이터는 자동 동기화되지 않습니다.
- `백업 저장`으로 JSON 파일을 받은 뒤 다른 기기의 `백업 불러오기`로 옮길 수 있습니다.
- 백업 불러오기는 현재 브라우저 데이터를 덮어쓰기 전에 확인을 요청합니다.

## Vercel

저장소를 Vercel에 연결하면 [`vercel.json`](./vercel.json)의 설정으로 `pnpm build:static`을 실행하고 `dist/`를 배포합니다. 환경 변수는 필요하지 않습니다.

## 구조

- `index.html`: 접근 가능한 문서 구조
- `styles.css`: 모바일·태블릿·데스크톱 반응형 디자인
- `static/app.js`: 화면과 사용자 입력
- `static/data-store.js`: 데이터 검증과 마이그레이션
- `scripts/build-static.mjs`: Vercel 정적 산출물 생성
- `data/initial-data.json`: 사람이 편집하는 초기 데이터
