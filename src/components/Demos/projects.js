const github = "https://github.com/sugowslt/";

export const fraud = {
  name: "Oddmark",
  category: "이상 거래 탐지",
  route: "/demos/oddmark/",
  repository: github + "Fraud_Lab",
  anchor: "oddmark",
};

export const relay = {
  name: "Roundpost",
  category: "웹훅 전송·복구",
  route: "/demos/roundpost/",
  repository: github + "Kotlin_Webhook_Platform",
  anchor: "roundpost",
};

export const backend = {
  name: "SettleSpan",
  category: "결제·정산·장애 감지",
  route: "/demos/settlespan/",
  repository: github + "kotlin-backendgo-workspace",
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
