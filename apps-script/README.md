# 대시보드를 Apps Script 안으로 옮기기

이 폴더의 두 파일을 기존 Apps Script 프로젝트에 넣으면, 대시보드가 **Google 로그인 뒤에서만** 열립니다.
데이터는 Apps Script가 내 계정 권한으로 시트를 직접 읽으므로, 시트의 "웹에 게시"나 공개 웹 앱 주소가 필요 없습니다.

| 파일 | 역할 |
|---|---|
| `Dashboard.gs` | 웹 앱 진입점. 화면을 띄우고(`doGet`), 화면이 요청하면 기존 데이터 로직의 결과를 돌려줌(`dashboardData`) |
| `index.html` | 대시보드 화면. 시트 주소·배포 주소가 들어 있지 않음 |

루트 `index.html`(예전 공개 대시보드)과 다른 점:
- 데이터를 `fetch(공개 주소)` 대신 `google.script.run.dashboardData()`로 받음. CSV 대체 경로 삭제
- 시트에서 온 글자(제품명·채널명·매체명)를 화면에 넣을 때 `esc()`로 이스케이프
- 외부 파일 2개(Chart.js, Pretendard 글꼴 CSS)에 버전 고정 + `integrity`(무결성 검사)
- 차트·표·계산 로직은 그대로

## 이미 끝난 일
- 시트 2개 "웹에 게시" 중지
- 예전 공개 웹 앱 배포 보관(Archive)

## 설치 순서

### 1. 프로젝트 열기
예전 웹 앱 배포를 보관했던 그 Apps Script 프로젝트를 엽니다(시트에서 확장 프로그램 > Apps Script).

### 2. 기존 코드 확인
편집기에서 `Ctrl+F`로 `2PACX`를 검색합니다.
- 없으면 그대로 진행합니다.
- 있으면 게시 주소를 읽는 코드입니다. 게시를 중지했으므로 그 부분은 `SpreadsheetApp.openById(...)`로 원본을 읽도록 먼저 고쳐야 합니다.

### 3. 기존 `doGet` 이름 바꾸기
기존 코드에서 `function doGet(` 을 `function doGetData_(` 으로 바꾸고 저장합니다. 본문은 건드리지 않습니다.
이름 끝의 `_` 때문에 이 함수는 화면 쪽에서 직접 부를 수 없게 되고, `Dashboard.gs`의 `dashboardData()`만 안에서 호출합니다.

### 4. 파일 두 개 추가
- 파일 추가(+) > 스크립트, 이름 `Dashboard` → `Dashboard.gs` 내용을 붙여넣기
- 파일 추가(+) > HTML, 이름 `index` → `index.html` 내용을 붙여넣기 (이름이 정확히 `index`여야 합니다)

새 파일에 기본으로 들어 있는 내용은 모두 지우고 붙여넣습니다.

### 5. 새 배포 만들기
배포 > 새 배포 > 유형 선택(톱니바퀴) > 웹 앱:
- 실행 사용자: **나**
- 액세스 권한: **나만**
- 배포

화면에 나오는 웹 앱 URL이 새 대시보드 주소입니다. 즐겨찾기에 넣어 두세요. 이 주소는 저장소나 채팅에 적을 필요가 없습니다.

### 6. 열어 보기
웹 앱 URL을 엽니다. 첫 접속은 서버가 데이터를 계산하느라 30초 안팎 걸릴 수 있습니다.

**Google 계정을 여러 개 로그인한 브라우저에서는 열리지 않을 수 있습니다**("파일을 열 수 없습니다" 화면). Google은 웹 앱의 다중 로그인을 지원하지 않습니다. 시트 주인 계정만 로그인한 Chrome 프로필이나 시크릿 창에서 여세요.

### 7. 옛 공개 페이지 내리기
GitHub 저장소 Settings > Pages에서 사이트를 내립니다(Unpublish site). 루트 `index.html`은 이제 데이터를 받지 못합니다.

## 나중에 대시보드를 고칠 때
1. 이 폴더의 `index.html`을 고칩니다.
2. Apps Script의 `index` 파일 내용을 통째로 바꿔 붙여넣습니다.
3. 배포 > 배포 관리 > 연필 > 버전 "새 버전" > 배포. (주소는 그대로 유지됩니다.)

## 화면에 오류가 뜨면
| 화면 문구 | 원인 |
|---|---|
| `기존 스크립트의 doGet 함수 이름을 doGetData_ 로 바꿔 주세요` | 3단계가 안 됨 |
| `차트 라이브러리(Chart.js)를 불러오지 못했습니다` | 네트워크가 `cdn.jsdelivr.net`을 막았거나, 받은 파일이 무결성 값과 다름 |
| `데이터가 비어 있습니다` | Apps Script 편집기 왼쪽 "실행"에서 `dashboardData` 실행 기록 확인 |
| `이 화면은 Apps Script 웹 앱 안에서만 동작합니다` | 파일을 직접 연 것. 웹 앱 URL로 열어야 함 |
| 대시보드 대신 "파일을 열 수 없습니다" | 다중 로그인. 6단계 참고 |

## 무결성 값은 어떻게 만들었나
`index.html`의 `integrity` 값은 npm 공식 패키지에 들어 있는 원본 파일의 SHA-384입니다.

| 주소 | 패키지 안 경로 |
|---|---|
| `cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js` | `chart.js@4.4.1` 의 `dist/chart.umd.js` |
| `cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.css` | `pretendard@1.3.9` 의 `dist/web/static/pretendard.css` |

다시 계산하려면:

```bash
curl -s https://registry.npmjs.org/chart.js/-/chart.js-4.4.1.tgz | tar -xzO package/dist/chart.umd.js | openssl dgst -sha384 -binary | openssl base64 -A
```

버전을 올리면 주소와 `integrity` 값을 함께 바꿔야 합니다. 자동으로 압축해 주는 `.min.js`/`.min.css` 주소는 내용이 달라질 수 있어 무결성 검사와 함께 쓰지 않습니다.

## 시험한 것과 못 한 것
- 시험함(가짜 데이터, 헤드리스 Chromium): 화면 구성, 태그가 섞인 제품명·채널명이 글자로만 표시되는지, 파일이 변조되면 브라우저가 차단하는지
- 시험 못 함: 실제 Apps Script 안에서의 동작, CDN이 npm 원본과 같은 바이트를 주는지(작업 환경에서 CDN 접속이 막혀 있었음). 6단계에서 화면이 정상으로 뜨면 둘 다 확인된 것입니다.
