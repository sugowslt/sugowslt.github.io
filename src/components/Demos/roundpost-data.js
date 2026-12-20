// 2026-12-11, docs/recipient-isolation.md. The chart uses the observed
// p95 (ms) and raw claim-query count. Each cell had 600 A+B successes.
export const comparisons = {
  2: {
    slow: [[17714, 30], [5363, 600]],
    fast: [[1556, 56], [941, 632]],
  },
  4: {
    slow: [[8486, 47], [1369, 620]],
    fast: [[818, 109], [897, 696]],
  },
};

export function axisSeconds(response) {
  const times = Object.values(comparisons).flatMap((set) => set[response].map(([ms]) => ms));
  return Math.ceil(Math.max(...times) / 1000);
}

export const successCount = 600;
export const seconds = (ms) => (ms / 1000).toFixed(3);
export const perSuccess = (queries) => (queries / successCount).toFixed(3);

export const architecture = [
  {
    title: "이벤트 접수",
    technology: "Spring Boot · Idempotency-Key",
    detail:
      "같은 키로 같은 이벤트를 다시 보내도 전송 작업을 중복 생성하지 않습니다. 이벤트와 구독별 전송 작업을 하나의 트랜잭션으로 저장한 뒤 HTTP 202를 반환합니다.",
  },
  {
    title: "작업 선점",
    technology: "PostgreSQL · FOR UPDATE SKIP LOCKED",
    detail:
      "다른 워커가 잠근 행은 건너뜁니다. 구독을 번갈아 선택해 전송 직전에 한 건만 가져옵니다. 이때 선점 토큰과 만료 시각을 기록합니다.",
  },
  {
    title: "웹훅 전송",
    technology: "HTTP · HMAC-SHA256",
    detail:
      "수신 주소를 확인하고 요청에 서명합니다. 선점이 만료된 작업은 보내지 않습니다. HTTP 제한 시간도 남은 선점 시간을 넘지 않게 합니다.",
  },
  {
    title: "결과 기록·복구",
    technology: "Lease token · Retry-After",
    detail:
      "현재 토큰을 가진 워커만 성공이나 실패를 기록합니다. 일시 오류가 나면 재시도합니다. 워커가 멈추면 선점 기한이 지난 뒤 다른 워커가 작업을 가져갑니다.",
  },
];

// A two-job thought experiment, not a replay of the 600-delivery benchmark.
// Matching step indices let readers change a condition at the same event.
export function delayFrames({ isolated, delayed, workers }) {
  const parallel = isolated && workers > 1;
  const firstStatus = delayed ? "응답 대기" : "전송 완료";
  const reason = !isolated
    ? "한 워커가 A와 B를 함께 가져갔습니다. 다른 워커가 비어 있어도 이 두 건은 나눠 처리할 수 없습니다."
    : workers === 1
      ? "워커가 하나뿐이면 한 건씩 가져와도 A가 응답한 뒤에야 B로 보낼 수 있습니다."
      : "한 번에 한 건만 가져갑니다. 한 워커가 A를 처리하는 사이 다른 워커가 B를 맡습니다.";
  return [
    {
      label: parallel ? "두 워커가 한 건씩 맡습니다" : "첫 워커가 A부터 보냅니다",
      detail: reason,
      a: firstStatus,
      b: parallel ? "전송 시작" : "전송 대기",
      active: parallel,
    },
    {
      label: parallel && delayed ? "A를 기다리지 않고 B에 도착합니다"
        : parallel ? "두 요청이 각각 도착합니다"
          : delayed ? "A의 응답이 올 때까지 B도 기다립니다" : "A의 응답 직후 B로 보냅니다",
      detail: parallel
        ? delayed ? "다른 워커가 B를 맡아 먼저 전달했습니다. ‘일괄’로 바꾸면 같은 시점에 B는 아직 대기합니다."
          : "A와 B가 모두 바로 응답합니다. 이 조건에서는 선점을 위한 추가 DB 조회가 더 큰 부담이 될 수 있습니다."
        : delayed && !isolated && workers > 1
          ? "한 워커가 두 건을 함께 가져갔습니다. ‘순환’으로 바꾸면 A의 응답을 기다리는 동안 B에 먼저 도착합니다."
          : delayed ? reason : "A가 바로 응답해 B는 오래 기다리지 않습니다. 워커 수에 따른 차이는 페이지 상단의 실측 그래프에서 확인할 수 있습니다.",
      a: delayed ? "응답 대기" : "전송 완료",
      b: parallel ? "전송 완료" : delayed ? "전송 대기" : "전송 시작",
      active: parallel || !delayed,
    },
    {
      label: parallel && delayed ? "A도 응답해 두 건 모두 끝났습니다" : "두 수신처에 모두 도착했습니다",
      detail: parallel
        ? "두 작업을 서로 다른 워커가 맡았습니다. ‘이전’을 눌러 A가 응답하기 전의 차이를 비교할 수 있습니다."
        : workers === 1
          ? "워커가 하나라서 A와 B를 차례로 보냈습니다. 워커를 두 개로 늘리고 순환 선점을 선택하면 두 건을 나눠 처리합니다."
          : "한 워커가 A와 B를 순서대로 보냈습니다. ‘이전’을 누르고 선점 방식을 바꾸면 두 방식의 차이가 보입니다.",
      a: "전송 완료",
      b: "전송 완료",
      active: true,
    },
  ];
}

const received = {
  label: "이벤트와 전송 작업을 저장합니다",
  detail: "API가 HTTP 202로 접수를 확인합니다. 수신처에 웹훅이 도착했다는 뜻은 아닙니다.",
  state: "PENDING", owner: "선점 전", arrivals: 0, successes: 0,
};
const claimed = {
  label: "워커 1이 작업을 선점합니다",
  detail: "DB에 선점 토큰 T1과 만료 시각을 기록합니다. 이 예시에서 선점 기한은 30초입니다.",
  state: "PROCESSING", owner: "워커 1 · T1", arrivals: 0, successes: 0,
};
const succeeded = (arrivals, owner, detail) => ({
  label: "HTTP 204를 성공으로 기록합니다",
  detail, state: "SUCCEEDED", owner, arrivals, successes: 1,
});

// The order matches verifyLeaseHandoff in PostgreSqlIntegrationTest:
// first worker pauses, T2 records the 204, and only then does T1 resume.
export function recoveryFrames(afterArrival) {
  const arrivals = afterArrival ? 1 : 0;
  const saved = succeeded(arrivals + 1, "T2 기록 완료",
    afterArrival
      ? "워커 2가 같은 전송 ID로 다시 보냈습니다. 두 번째 요청에 HTTP 204가 돌아와 T2로 성공 이력 한 건을 남겼습니다."
      : "워커 2가 보낸 요청에 HTTP 204가 돌아왔습니다. 수신처에 도착한 요청과 DB 성공 기록 모두 한 건입니다.");
  return [
    claimed,
    {
      ...claimed, arrivals,
      label: afterArrival ? "503을 받은 뒤 기록 직전에 멈춥니다" : "전송 직전에 워커 1이 멈춥니다",
      detail: afterArrival
        ? "수신처가 첫 요청에 HTTP 503으로 응답했습니다. 워커 1이 이 결과를 쓰지 못해 DB에는 아직 처리 중으로 남습니다."
        : "작업은 가져왔지만 HTTP 요청을 보내지 못했습니다. 이때 수신처에 도착한 요청은 없습니다.",
    },
    {
      ...claimed, arrivals,
      label: "점유 기한 전에는 회수하지 않습니다",
      detail: "워커 1이 멈췄지만 T1은 아직 유효합니다. 만료 전에는 워커 2가 이 작업을 가져갈 수 없습니다.",
    },
    {
      ...claimed, arrivals, owner: "워커 2 · T2",
      label: "30초가 지나면 워커 2가 회수합니다",
      detail: "전송 ID는 그대로 두고 토큰 T2와 새 만료 시각을 기록합니다. 이제 T1로는 결과를 쓸 수 없습니다.",
    },
    saved,
    {
      ...saved,
      label: afterArrival ? "뒤늦은 503은 성공 기록을 덮지 못합니다" : "선점이 만료된 워커는 전송하지 않습니다",
      detail: afterArrival
        ? "T1의 503을 거절해 T2의 성공만 남았습니다. HTTP 요청은 이미 두 번 도착했으므로 수신처도 같은 전송 ID를 한 번만 처리해야 합니다."
        : "멈춰 있던 워커 1이 전송을 재개하려다 만료된 기한을 확인해 요청을 생략했습니다. 워커 2의 성공만 남습니다.",
    },
  ];
}

export function deliveryFrames(retry) {
  return [
    received, claimed,
    ...(retry ? [
      {
        label: "503을 기록하고 재시도를 예약합니다",
        detail: "워커 1이 HTTP 503을 기록했습니다. 중단된 작업과 달리 재시도 시각을 정해 대기열에 남깁니다.",
        state: "RETRY_WAIT", owner: "재시도 대기", arrivals: 1, successes: 0,
      },
      {
        ...claimed, owner: "새 토큰 · T2", arrivals: 1,
        label: "재시도 시각에 같은 작업을 가져옵니다",
        detail: "전송 ID는 바뀌지 않습니다. 워커가 새 토큰을 발급받아 같은 수신처에 보낼 준비를 합니다.",
      },
    ] : []),
    retry ? succeeded(2, "T2 기록 완료", "두 번째 요청에서 HTTP 204를 받았습니다. 첫 번째 503은 실패 이력이고 성공은 한 건입니다.")
      : succeeded(1, "T1 기록 완료", "수신처가 HTTP 204를 반환했습니다. 현재 토큰으로 성공 이력 한 건을 기록했습니다."),
  ];
}
