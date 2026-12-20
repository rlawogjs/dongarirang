# 동아리랑

한국외국어대학교 글로벌캠퍼스 동아리를 한눈에 찾아볼 수 있는 안내 웹사이트입니다.

**바로 가기**: https://dongarirang.vercel.app/

## 주요 기능

- **홈**: 동아리를 검색하거나 분과별로 둘러볼 수 있습니다.
- **동아리 목록·상세**: 분과, 활동 내용, 동아리 종류(중앙동아리·준동아리)를 확인할 수 있습니다.
- **달력**: 동아리 모집 일정을 월별로 보여 주고, 주말과 공휴일을 색으로 구분합니다.
- **개설 가이드**: 새 동아리를 만드는 과정을 0단계부터 5단계까지 차례로 안내합니다.
- **동아리랑 도우미**: 검색창 옆의 "AI 도우미에게 물어보기" 버튼(넓은 화면에서는 위쪽 메뉴의 "AI 도우미"도 가능)을 누르면 열리는 AI 채팅입니다. 등록된 자료 안에서 동아리를 추천하고 개설 절차를 안내합니다. 대화 내용은 저장하지 않습니다.

휴대폰에서는 화면 아래 탭으로, 넓은 화면(폭 768px 이상)에서는 위쪽 메뉴로 이동합니다.

## 사용 기술

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui
- Supabase (동아리·일정 데이터 저장)
- Claude API (동아리랑 도우미, 모델 Claude Haiku 5.5)

## 실행 방법

### 1. 패키지 설치

```bash
npm install
```

### 2. Supabase 준비

1. Supabase에서 새 프로젝트를 만듭니다.
2. SQL Editor에서 `supabase/schema.sql`을 실행해 테이블을 만듭니다.
3. 이어서 `supabase/seed.sql`을 실행해 동아리 데이터를 넣습니다.

### 3. 환경 변수 설정

프로젝트 최상위 폴더에 `.env.local` 파일을 만들고 아래 두 값을 넣습니다. 값은 Supabase 프로젝트 설정의 API 항목에서 확인할 수 있습니다.

```
NEXT_PUBLIC_SUPABASE_URL=내 Supabase 프로젝트 주소
NEXT_PUBLIC_SUPABASE_ANON_KEY=내 Supabase 공개용(anon) 키
```

`.env.local` 파일은 저장소에 올라가지 않습니다. 공개용(anon) 키만 사용하고, service_role 키는 넣지 마세요.

동아리랑 도우미(AI 채팅)를 쓰려면 Anthropic API 키도 한 줄 더 넣습니다. 이 키는 서버에서만 읽으며 브라우저로 전달되지 않습니다. 이름 앞에 `NEXT_PUBLIC_`을 붙이면 브라우저에 노출되니 절대 붙이지 마세요.

```
ANTHROPIC_API_KEY=내 Anthropic API 키
```

키가 없어도 사이트의 다른 기능은 그대로 동작하고, 도우미만 "지금은 도우미를 사용할 수 없어요"라고 안내합니다. Vercel에 배포할 때는 프로젝트 설정의 Environment Variables에 같은 이름으로 넣어야 합니다.

### 4. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 열면 됩니다.

## 폴더 구조

```
src/app          화면 (홈, 동아리 목록·상세, 달력, 개설 가이드)
src/components   화면을 이루는 부품
src/lib          데이터 불러오기, 검색·필터, 형식 변환
src/data         동아리 원본 CSV, 공휴일 데이터
supabase         테이블 구조(schema.sql)와 초기 데이터(seed.sql)
```

## 명령어

| 명령어 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 빌드 |
| `npm run start` | 빌드한 결과 실행 |
| `npm run lint` | 코드 검사 |
