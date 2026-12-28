import { relay, backend, fraud } from "../Demos/projects";

export const background = [
  {
    id: "education",
    title: "Education",
    rows: [
      ["2027. 02", "원광대학교 졸업 예정", "컴퓨터 • 소프트웨어 공학과"],
      ["2021. 02", "우석고등학교 졸업"],
    ],
  },
  {
    id: "campus",
    title: "Campus Activities",
    rows: [
      ["2023. 09", "원광대학교 AWS OSS 캠프 수료"],
      ["2021. 03 -", "인공지능 융합학과 1학년 과대표"],
    ],
  },
  {
    id: "experience",
    title: "Experience",
    rows: [
      ["2025. 11", "원광대학교 소프트웨어 아이디어 경진대회 우수상"],
      ["2023. 11", "원광대학교 인공지능활용 경진대회 금상"],
    ],
  },
  {
    id: "stack",
    title: "Stack",
    rows: [
      ["Languages", "Kotlin, Python, Java, JavaScript, SQL"],
      ["Framework", "Spring Boot, Ktor"],
      ["Database", "PostgreSQL, Redis, MySQL"],
      ["Messaging", "Apache Kafka, Spring Kafka"],
      ["Infra", "Docker, GitHub Actions"],
      ["Monitoring", "OpenTelemetry, Prometheus, Grafana"],
    ],
  },
];

export const projects = [
  {
    id: relay.anchor,
    title: relay.name,
    repository: relay.repository,
    heading: "웹훅 전송 및 장애 복구 플랫폼",
    stack: "Kotlin · Spring Boot · PostgreSQL",
    description:
      "주문 완료 등의 이벤트를 여러 외부 서비스에 전달하는 웹훅 플랫폼입니다. 한 워커가 여러 전송 작업을 미리 가져가면서 특정한 수신처의 응답이 늦어지면 다른 수신처의 전송까지 지연되는 문제가 있었습니다.  워커가 수신처를 번갈아 선택하고 전송 직전에 한 건씩 가져오도록 변경했습니다. 작업을 한꺼번에 가져오는 방식보다 DB 조회 횟수는 늘어나지만, 응답이 느린 수신처가 다른 수신처의 전송에 미치는 영향을 줄일 수 있도록 개선했습니다",
  },
  {
    id: backend.anchor,
    title: "Settle Span",
    repository: backend.repository,
    heading: "이벤트 기반 결제·정산 시스템",
    stack: "Kotlin · Spring Boot · Kafka · MySQL",
    description:
      "결제 API와 정산 서비스를 Kafka로 연결하고 결제 승인과 부분 취소 내역을 정산 장부에 반영하는 시스템입니다.  동일한 취소 이벤트가 여러 번 전달돼도 한 번만 차감하도록 취소 ID를 기준으로 중복을 구분했습니다. 결제 내역과 정산 기록을 주기적으로 대조해 누락된 거래도 추적하기 때문에 결제와 정산이 서로 다른 시점에 처리되더라도 실제 결제 내역을 기준으로 정산 금액이 맞게 반영됐는지 확인할 수 있도록 구현했습니다.",
  },
  {
    id: fraud.anchor,
    title: fraud.name,
    repository: fraud.repository,
    heading: "머신러닝 기반 이상 거래 탐지 시스템",
    stack: "Kotlin · Spring Boot · Python · TabM · HGB",
    description:
      "카드 결제와 계좌이체 내역에서 이상 징후를 탐지하는 시스템입니다. 카드 결제에는 TabM, 계좌이체에는 HGB 모델을 적용했습니다. 거래 정보와 이전 거래 이력을 바탕으로 위험 지수를 계산하고, 추가 검토가 필요한 거래를 선별합니다. 계좌이체 모델이 반환한 주요 특징값은 서버에 저장된 거래 이력과 대조해 잘못된 판별 결과가 저장되지 않도록 구현했습니다.",
  },
];

export const contribution = {
  id: "open-source",
  title: "Kotlinx. serialization",
  heading: "Kotlin 공식 직렬화 라이브러리 오픈소스 기여",
  description:
    "JSON 직렬화 과정에서 BigDecimal이 Double로 변환되면서 숫자의 정밀도가 손실되는 문제를 재현하고 수정안을 제출했습니다.  JSON 객체와 배열 빌더에 BigDecimal 전용 오버로드를 추가했습니다. 메인테이너의 의견을 반영해 공통 직렬화 로직인 JsonLiteralSerializer도 수정했습니다.  공통 테스트와 JVM 전용 테스트를 분리하고 JVM, JavaScript, Wasm, mingwX64 환경에서 기존 기능과의 호환성을 검증했습니다.",
  issue: "https://github.com/Kotlin/kotlinx.serialization/issues/3257",
  pullRequest: "https://github.com/Kotlin/kotlinx.serialization/pull/3265",
};
