# 실시간 4글자 퀴즈 게임 (AI 판정 버전)

앞 2글자를 보고 뒤 2글자를 맞히는 Firebase Realtime Database 기반 실시간 교실 게임입니다.

기본 버전과의 차이: 정답 목록에 없는 답이라도 **AI(Gemini)가 실제 낱말이라고 판정하면 정답으로 인정**합니다.
예: 문제 "수박"의 정답이 "화채"로 등록되어 있어도, 학생이 "껍질"(수박껍질)을 내면 AI가 정답 처리합니다.

## 포함 파일

```text
index.html
database.rules.json
README.md
api/
└── ai-judge.js       AI 정답 판정 서버 함수 (Gemini)
```

## 강사 입장 방법

강사 입장에는 비밀번호가 없습니다. 배포된 주소 뒤에 `?mode=admin` 을 붙여 접속하면 바로 강사 화면이 열립니다.

```text
학생: https://내주소.vercel.app
강사: https://내주소.vercel.app/?mode=admin
```

강사 주소는 학생에게 알려주지 마세요.

## 배포 전에 할 일

### 1. Firebase (무료)

1. Firebase 프로젝트 생성 후 웹 앱 추가
2. 발급된 `firebaseConfig` 값을 `index.html` 상단의 `firebaseConfig` 자리에 붙여넣기
3. Authentication > Sign-in method > **Anonymous(익명)** 사용 설정
4. Realtime Database 생성 후 `database.rules.json`의 내용을 Rules 화면에 붙여넣고 게시

### 2. Gemini API 키 (무료)

1. https://aistudio.google.com/apikey 에서 API 키 발급
2. 키는 코드에 넣지 않고, 아래 Vercel 환경변수로 등록합니다

## 배포 방식 (Vercel)

1. GitHub 저장소를 만들고 `index.html`, `database.rules.json`, `README.md`, `api/ai-judge.js` 업로드
2. Vercel에서 GitHub 저장소를 연결
3. Settings > Environment Variables 에 아래 값 등록:

```text
Name: GEMINI_API_KEY
Value: 발급받은 Gemini API 키
Environment: Production 선택
```

4. Deploy (환경변수를 나중에 추가했다면 Redeploy)

## AI 판정 동작 방식

1. 학생 답이 정답 목록과 일치하면 → 바로 정답
2. 일치하지 않으면 → 서버 함수가 Gemini에게 "앞2글자+답"이 실제 낱말인지 질문
3. AI가 낱말이라고 하면 → 정답 처리
4. 같은 단어는 방에 판정 결과를 저장(캐시)해서 다시 물어보지 않습니다 (무료 사용량 절약)

키를 등록하지 않거나 무료 사용량을 다 쓰면, AI 판정 없이 정답 목록만으로 채점됩니다 (게임은 계속 작동).

## 문제 바꾸기

`index.html` 안의 단어 목록(`{ full: "스파게티", front: "스파", back: "게티", hint: "음식" }` 형식)을 수정하면 자기만의 문제로 바꿀 수 있습니다.
