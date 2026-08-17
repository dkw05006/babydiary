# 똘망이 기록장

2027년 2월 23일에 만날 똘망이의 열 달을 기록하는 가족용 페이지입니다.

## 공개 주소

<https://dkw05006.github.io/babydiary/>

`main` 브랜치에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 자동으로 배포합니다.
보통 1~2분 걸립니다. 진행 상황은 저장소의 Actions 탭에서 볼 수 있습니다.

> **이 주소는 누구나 열 수 있습니다.** GitHub Pages에는 암호를 거는 기능이 없고,
> 저장소도 공개 상태입니다. 검색엔진 차단(`noindex`)은 넣어두었지만 그것뿐입니다.
> 정말 가족만 보게 하려면 Cloudflare Pages + Cloudflare Access 같은 방식이 필요합니다.

## 내용 고치고 다시 올리기

```
# assets/data.js 를 수정한 뒤
git add -A
git commit -m "8월 기록 추가"
git push
```

## 보는 방법 (로컬)

```
node serve.mjs
```

브라우저에서 <http://localhost:5173> 을 엽니다. (서버를 끄려면 터미널에서 Ctrl+C)

> `index.html` 을 그냥 더블클릭해도 열리지만, 동영상 재생이 불안정하므로 위 방법을 권장합니다.

## 파일 구조

| 경로 | 하는 일 |
|------|---------|
| `index.html` | 페이지 전체. 디자인·기능·일러스트가 모두 들어 있습니다. |
| `assets/data.js` | **내용을 고치는 곳.** 날짜, 기록, 사진 목록, 가족 메시지, 편지 |
| `assets/*.jpg`, `*.mp4` | 원본 파일. 손대지 않고 그대로 보관되어 있습니다. |
| `media/` | 사이트가 실제로 사용하는 파일 (회전·가림 처리를 마친 사본) |
| `serve.mjs` | 로컬 미리보기 서버 |
| `_모바일미리보기.html` | 휴대폰 화면에서 어떻게 보이는지 확인용 |

## 사진·영상 처리 내역

초음파 사진 5장은 원본이 90도 누워 있어 **반시계 방향으로 회전**해 `media/` 에 저장했습니다.
사진에 찍혀 있던 **병원명**과, 8월 11일 사진의 **환자 등록번호·생년월일**은 검은 사각형으로 가렸습니다.
검진 주수(예: `12w0d`)와 촬영 날짜는 기록으로서 의미가 있어 남겨두었습니다.

동영상 4개는 ffmpeg으로 **개인정보를 영상 자체에 지워 넣어 다시 인코딩**했습니다.
화면에 덮는 방식이 아니라 픽셀이 실제로 지워졌으므로, 파일을 내려받아도 볼 수 없습니다.
심장 소리 오디오는 원본 그대로 보존했습니다. 용량은 46MB → 6.8MB로 줄었습니다.

```
drawbox=x=1195:y=0:w=285:h=56       # GE Voluson (6/30, 7/10, 7/24) — 병원명
drawbox=x=215:y=0:w=290:h=90        # WS80A (8/11) — 환자번호 + 생년월일
drawbox=x=868:y=0:w=540:h=42        # WS80A (8/11) — 병원명
```

가림 처리 전 원본 영상은 `media/_원본영상/` 에 그대로 두었고, `.gitignore` 로
**GitHub 에는 올라가지 않습니다.**

## 화면 위쪽의 작은 영상

7월 24일 영상에서 젤리곰이 움직이는 부분만 확대해 히어로 오른쪽 아래에서 반복 재생합니다.
`assets/data.js` 의 `highlight` 에서 바꿀 수 있습니다.

```js
highlight: {
  src: "media/2026-07-24-jellybean.mp4",
  crop: { x: 42, y: 15, w: 46, h: 46 },   // 영상에서 잘라낼 영역 (%)
  label: "9주 3일",
  caption: "젤리곰처럼 꼬물꼬물"
}
```

`crop` 의 `x`, `y` 는 잘라낼 영역의 왼쪽 위 모서리, `w`, `h` 는 크기입니다.
숫자를 줄이면 더 크게 확대됩니다.

## 새 검진 기록 추가하기

`assets/data.js` 의 `entries` 배열에 날짜순으로 넣으면 됩니다.

```js
{
  date: "2026-09-08",
  status: "done",          // 지나간 기록은 "done", 앞으로의 일정은 "upcoming"
  icon: "sono",            // test | sono | heart | move | check | scan | gift | baby
  title: "16주 정기 검진",
  place: "산부인과",
  note: "그날의 이야기를 자유롭게 적어주세요.",
  tags: [{ k: "머리둘레", v: "112 mm" }],
  media: [
    { type: "image", src: "media/2026-09-08.jpg", caption: "16주 0일" },
    { type: "video", src: "media/2026-09-08.mp4", caption: "태동" }
  ]
}
```

임신 주수·D-day·진행 막대는 `dueDate` 를 기준으로 **자동 계산**되므로 따로 고칠 필요가 없습니다.
파일이 아직 없으면 그 자리에 일러스트가 대신 보입니다.

## 가족의 한마디

페이지 아래쪽에서 관계와 메시지를 입력하면 바로 카드로 표시됩니다.

**다만 그 글은 입력한 사람의 브라우저에만 저장됩니다.** 정적 사이트라 저장할 서버가 없어서,
다른 가족에게는 보이지 않습니다. 카드의 복사 버튼을 누르면 글이 클립보드에 복사되니
엄마·아빠에게 보내주면 `assets/data.js` 의 `messages` 에 넣어 모두에게 보이게 할 수 있습니다.

> 진짜로 공유되는 방명록이 필요하면 Firebase나 Google Apps Script 같은
> 간단한 백엔드를 붙이면 됩니다.

## 배포에서 제외되는 것

`.gitignore` 로 아래는 GitHub 에 올라가지 않습니다.

- `assets/` 의 초음파 원본·참고 이미지 (`assets/data.js` 만 예외)
- `media/_원본영상/` — 가림 처리 전 영상
- `_모바일미리보기.html`

## 디자인

[supanova-design-skill](https://github.com/uxjoseph/supanova-design-skill) 의
`taste-skill` · `soft-skill` · `output-skill` 규칙을 따랐습니다.

- 서체: Pretendard (한글) + Fraunces (영문 디스플레이)
- 아이콘: Iconify Solar
- 무드: Warm Editorial — 크림 배경 + 테라코타 포인트 한 가지
- 태아·아기 일러스트는 참고 이미지(굵은 갈색 아웃라인, 큰 볼터치, 감은 웃는 눈) 스타일로
  직접 그린 인라인 SVG입니다. 주수별로 5단계(6·10·16·28·38주)가 있고 인터넷 없이도 보입니다.
