# SEEDO 프로토타입 배포본 (Vercel)

Claude 밖에서 돌아가는 사본입니다. AI 피드백(실습 1·2·5)은 `api/feedback.js`가 Claude API를 대신 불러서 만듭니다.

## 구성
- `public/` 화면 (index.html, assets)
- `api/feedback.js` AI 피드백 서버 함수. API 키는 여기서만 씀

## 배포 순서
1. **API 크레딧 받기**: claude.ai 설정에서 Max 요금제의 월 API 크레딧을 Claude Console 조직에 연결해 받습니다. (Max 가입 후 7일이 지나야 함)
2. **API 키 만들기**: Claude Console(platform.claude.com)에서 API 키를 만들고 복사해 둡니다. 키는 채팅, 노션, 깃허브 어디에도 붙여 넣지 않습니다.
3. **깃허브에 올리기**: 새 저장소(Private)를 만들고 이 폴더의 `public`, `api`, `README.md`를 올립니다.
4. **Vercel에 연결**: vercel.com에서 깃허브로 로그인 → Add New → Project → 방금 만든 저장소 Import. Framework Preset은 Other.
5. **키 넣기**: Import 화면의 Environment Variables에 이름 `ANTHROPIC_API_KEY`, 값에 2번의 키를 넣고 Deploy.
6. 나온 주소로 들어가 실습 1에서 답을 쓰고, 피드백 아래에 "AI(Claude)가 내 답을 읽고 쓴 피드백이에요."가 보이면 연결된 것입니다.

## 알아 둘 것
- 키를 넣지 않거나 크레딧이 떨어지면 자동으로 키워드 규칙 채점으로 바뀌고, 화면 아래에 그렇게 표시됩니다.
- 모델은 기본 `claude-haiku-5-5`. 바꾸려면 환경 변수 `SEEDO_MODEL`에 모델 이름을 넣습니다.
- 남용 방지: 이 사이트 화면에서 온 요청만 받고, 방문자 한 명당 1분에 12번, 요청 하나는 4,000자까지.
- 학습 기록은 방문자 브라우저에만 저장됩니다. 서버에는 아무것도 남지 않습니다.
- 화면을 고치면 Claude 쪽 프로토타입과 이 사본을 둘 다 갱신해야 합니다.
