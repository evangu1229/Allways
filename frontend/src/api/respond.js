// 가짜 데이터를 서버 응답처럼 돌려줍니다.
// 화면이 받은 값을 고쳐도 원본 가짜 데이터가 바뀌지 않도록 복사본을 돌려줍니다.
// 나중에 FastAPI 서버를 붙일 때는 각 함수에서 이 함수 대신 fetch를 부르면 됩니다.
export function respond(data) {
  return Promise.resolve(structuredClone(data));
}
