const github = "https://github.com/sugowslt/";

export const fraud = {
  name: "Oddmark",
  category: "거래 이력 기반 모델 응답 검증",
  route: "/demos/oddmark/",
  repository: github + "Oddmark",
  anchor: "oddmark",
};

export const relay = {
  name: "Roundpost",
  category: "느린 수신처로 인한 웹훅 지연 개선",
  route: "/demos/roundpost/",
  repository: github + "Roundpost",
  anchor: "roundpost",
};

export const backend = {
  name: "SettleSpan",
  category: "중복 정산 방지와 거래 누락 추적",
  route: "/demos/settlespan/",
  repository: github + "SettleSpan",
  payment: github + "kotlin-payment-core-api",
  anchor: "settlespan",
  settlement: github + "kotlin-order-settlement-async",
  observability: github + "kotlin-backend-observability-lab",
};

export function projectLinks(project) {
  return [
    { text: "시연 보기", link: project.route },
    { text: "GitHub", link: project.repository },
  ];
}
