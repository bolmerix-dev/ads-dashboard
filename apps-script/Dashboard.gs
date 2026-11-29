/**
 * BOLM ERIX 대시보드 — Apps Script 웹 앱 진입점 (방법 1)
 *
 * 설치 순서는 같은 폴더의 README.md 참고.
 *  1) 기존 스크립트 파일에서  function doGet(  을  function doGetData_(  으로 이름만 바꿉니다.
 *     (이름 끝의 _ 때문에 바깥에서는 호출할 수 없는 내부 함수가 됩니다.)
 *  2) 이 파일을 Dashboard.gs 로, index.html 을 HTML 파일 "index" 로 프로젝트에 추가합니다.
 *  3) 배포 > 새 배포 > 유형: 웹 앱 > 실행 사용자 "나", 액세스 권한 "나만" > 배포.
 *
 * 화면(index.html)은 이름이 _ 로 끝나지 않는 최상위 함수를 google.script.run 으로 부를 수 있습니다.
 * 화면에서 부를 필요가 없는 함수는 이름 끝에 _ 를 붙이면 화면 쪽에서 부를 수 없게 됩니다.
 * (단, 메뉴나 트리거에 연결된 함수는 이름을 바꾸면 그 연결도 다시 해 줘야 합니다.)
 */

/** 웹 앱 주소를 열면 대시보드 화면을 띄웁니다. */
function doGet(e) {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('BOLM ERIX — Sales Terminal')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0');
}

/**
 * 화면에서 google.script.run.dashboardData() 로 호출합니다.
 * 예전 doGet(지금은 doGetData_)이 만들던 JSON 문자열을 그대로 돌려줍니다.
 * 데이터를 읽고 정리하는 기존 로직은 전혀 바꾸지 않습니다.
 */
function dashboardData() {
  if (typeof doGetData_ !== 'function') {
    throw new Error('기존 스크립트의 doGet 함수 이름을 doGetData_ 로 바꿔 주세요.');
  }
  var out = doGetData_({ parameter: {}, parameters: {}, queryString: '', contextPath: '', contentLength: -1 });
  if (out === null || out === undefined) {
    throw new Error('doGetData_ 가 아무것도 돌려주지 않았습니다.');
  }
  if (typeof out === 'string') return out;                        // 이미 문자열이면 그대로
  if (typeof out.getContent === 'function') return out.getContent(); // ContentService.createTextOutput(...) 인 경우
  return JSON.stringify(out);                                       // 객체를 직접 돌려주는 경우
}
