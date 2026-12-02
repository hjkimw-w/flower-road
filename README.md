# Flower Road

Flower Road는 꽃이 빛나는 밤의 계곡을 날아가는 인터랙티브 웹 페이지입니다. 카메라는 가만히 두면 천천히 전진합니다. 휠을 돌리거나 화면을 쓸어 올리면 경로를 더 빠르게 따라가고, 반대 방향으로 움직이면 지나온 풍경을 다시 볼 수 있습니다.

![Flower Road에서 스크롤로 꽃 사이를 지나고, 원형 화살표에 포인터를 올리자 꽃들이 빛나는 입자로 흩어졌다가 돌아오는 장면](docs/flower-road-demo.gif)

마우스를 움직이면 가까운 꽃이 커서에서 밀려나며 밝아집니다. 가운데 화살표에 포인터를 올리면 비행이 느려지고 꽃이 흩어집니다. 환경음은 오른쪽 아래 스피커 버튼으로 켤 수 있습니다. 휴대폰에서는 같은 버튼이 하단 중앙에 표시됩니다.

## 로컬 실행

Node.js 20.9 이상에서 실행합니다.

```sh
npm ci
npm run dev
```

브라우저에서 [개발 서버](http://localhost:3000)를 엽니다. WebGL을 지원하는 브라우저가 필요합니다.

## 소스 구조

화면은 Next.js App Router와 React 컴포넌트로 구성합니다. 3D 장면에는 Gladeye의 원본 three.js r154 엔진을 사용합니다. React Three Fiber는 원본 카메라와 렌더러를 공유하며, 꽃 텍스처·카메라 경로·환경음·글꼴은 프로젝트에서 로컬로 불러옵니다.

| 수정할 부분 | 소스 |
| --- | --- |
| 메인 페이지와 화면 조합 | [app/page.tsx](app/page.tsx) · [FlowerValley](components/flower-valley.tsx) |
| 헤더와 중앙 헤드라인 | [SiteHeader](components/site-header.tsx) · [Hero](components/hero.tsx) |
| 소리 버튼과 로딩 표시 | [SoundControl](components/sound-control.tsx) · [ValleyLoader](components/valley-loader.tsx) |
| 반응형 레이아웃·서체·전환 | [app/globals.css](app/globals.css) |
| 엔진 생명주기·호버·음향 | [useValley](hooks/use-valley.ts) · [엔진 로더](lib/valley-engine.ts) |
| 원본 3D 엔진과 자산 | [public/valley/](public/valley/) · [public/fonts/](public/fonts/) |

## 빌드와 검증

- `npm run build`는 HTML, JavaScript, CSS, 자산을 개별 파일로 담은 정적 사이트를 `out/`에 생성합니다. 정적 웹 서버에는 이 디렉터리를 배포합니다.
- `npm run build:standalone`은 같은 TSX 화면을 파일 하나로 전달할 때 사용합니다. 생성된 `dist/flower-road.html`은 서버나 인터넷 연결 없이 브라우저에서 열 수 있습니다.
- `npm run typecheck`와 `npm run lint`로 소스 코드를 검사합니다.
- Google Chrome이 설치된 환경에서 `npm test`를 실행하면 오프라인 버전을 생성한 뒤 휠·호버·음향, 모바일 레이아웃, 엔진 로딩 실패 시 안내를 검증합니다.
