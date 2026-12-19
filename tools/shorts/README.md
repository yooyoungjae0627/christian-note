# 첫열매들 쇼츠 스크립트 수집 도구

메모리 뱅크 `memory-bank/첫열매들_강의스크립트/5_쇼츠/`를 만든다(2026-11-27). 작업 폴더는 저장소 밖 임시 폴더(예: `%TEMP%\ffshorts`)에 이 파일들을 복사해서 돌린다.

1. `curl -s -H "Accept-Language: ko-KR" https://www.youtube.com/@firstfruitskr/shorts -o shorts.html`
2. `node list.mjs shorts.html list.json` — 쇼츠 탭 전체 목록(영상 ID·제목)
3. `node fetch.mjs` — ANDROID 플레이어 API로 자막(json3)·게시일을 `data/<ID>.json`에. 이미 받은 것은 건너뛴다. 429(요청 차단)면 3분 쉬고 다시.
4. `node meta.mjs` — 자막을 못 받은 영상은 링크·날짜·길이만 `meta/<ID>.json`에(파일에 「받는 중」 표시)
5. `node gen.mjs <저장소>/memory-bank/첫열매들_강의스크립트` — 편마다 md(오래된 것부터 001번)와 `table.md`. 본 강의 스크립트(1~4 폴더)와 4글자 조각 대조로 원본 대목을 찾는다(일치 50% 이상).
6. `node readme.mjs <같은 폴더> <편수> <스크립트 편수> <줄 수> <본 강의 연결 수>` — 메모리 뱅크 README 갱신. 숫자는 gen.mjs 출력 그대로.

2026-11-27 수집 때는 41편째부터 YouTube가 자막 요청을 막아(429, 브라우저 플레이어도 「자막 사용 불가」) 162편이 「받는 중」으로 남았다. 차단이 풀린 뒤 3~6을 다시 돌리면 채워진다.

2026-12-20에는 3 대신 yt-dlp(`--skip-download --write-auto-subs --write-subs --sub-langs "ko.*,ko" --sub-format json3 --write-info-json --sleep-requests 1`)로 211편의 자막을 받았다. 받은 json3·info.json을 `data/<ID>.json` 형식(업로드 자막이 있으면 그것, 없으면 ko-orig 자동 자막)으로 옮기고, 이미 스크립트가 있던 편은 메모리 뱅크의 줄을 그대로 다시 넣고 번호가 바뀌지 않도록 `pub`을 「날짜T기존 번호」로 두어 5를 돌렸다.
