# TheSun Command Center

TheSun의 프로젝트, 업무, 성과, 일정, 회계·재무를 한 화면에서 관리하는 로컬 우선 관리자 도구입니다.

## 실행

```bash
pnpm install
pnpm dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 데이터 저장 방식

- 최초 데이터는 [`data/initial-data.json`](./data/initial-data.json)에서 읽습니다.
- 화면에서 추가한 데이터는 현재 브라우저의 `localStorage`에 저장됩니다.
- 상단의 `JSON 내보내기`와 `가져오기`로 백업하거나 다른 기기로 옮길 수 있습니다.
- `초기화`는 브라우저 데이터를 지우고 최초 JSON으로 되돌립니다.

Vercel의 배포 파일 시스템은 영구 쓰기 저장소가 아니므로, 현재 버전은 별도 DB 없이 브라우저에 저장합니다. 여러 기기나 여러 사람이 같은 데이터를 실시간 공유해야 할 때 Vercel Postgres, Supabase 같은 저장소로 교체할 수 있습니다.

## Vercel 배포

GitHub 저장소를 Vercel에 연결하고 Next.js 프레임워크 기본 설정으로 배포하면 됩니다. 환경 변수는 필요하지 않습니다.

```bash
pnpm build
```

위 명령으로 배포 전 빌드를 확인할 수 있습니다.

