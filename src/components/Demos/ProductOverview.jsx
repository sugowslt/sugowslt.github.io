import React from "react";
import {
  FiArrowRight, FiBell, FiDatabase, FiInbox, FiLayers, FiPackage, FiSearch,
} from "react-icons/fi";

export const productStories = {
  roundpost: {
    purpose: "느린 수신처 하나가 다른 웹훅까지 늦췄습니다",
    lead: "주문 완료 이벤트를 여러 수신처에 보내는 API와 전송 워커를 만들었습니다. 한 워커가 응답을 기다리는 동안 다른 워커가 알림을 보낼 수 있도록 PostgreSQL 큐의 선점 방식을 바꿨습니다.",
    evidence: "웹훅 전송 순서와 워커 복구 실험",
  },
  settlespan: {
    purpose: "중복 취소는 한 번만 반영하고 누락된 취소는 다시 찾습니다",
    lead: "결제 API와 Kafka 정산 서비스를 구현하고 두 서비스의 거래 내역을 대조하는 모니터를 만들었습니다. 이전보다 조회 건수가 줄어든 날짜는 대사를 보류하고 다시 조회합니다.",
    evidence: "정산 대사와 장애 복구 실험",
  },
  oddmark: {
    purpose: "이체 판정을 저장하기 전에 모델의 계산 근거를 확인합니다",
    lead: "이상 거래를 선별하는 Python 모델을 Kotlin 서버에 연결했습니다. 모델이 보낸 특징값 36개 중 16개를 거래 이력으로 다시 계산해 값이 다르면 판정을 저장하지 않도록 했습니다.",
    evidence: "이상 거래 점수와 모델 응답 검증",
  },
};

function Dispatch() {
  return (
    <figure className="product-map product-dispatch">
      <figcaption>전송 예시: 주문 완료 이벤트</figcaption>
      <div className="dispatch-flow">
        <div className="dispatch-node">
          <FiInbox aria-hidden="true" />
          <div><strong>주문 시스템</strong><span>이벤트 한 번 발행</span></div>
        </div>
        <FiArrowRight className="product-arrow" aria-hidden="true" />
        <div className="dispatch-node dispatch-hub">
          <FiDatabase aria-hidden="true" />
          <div><strong>Roundpost</strong><span>수신처별 전송 작업</span></div>
        </div>
        <div className="dispatch-targets">
          <div><FiPackage aria-hidden="true" /><span>A 재고 시스템</span></div>
          <div><FiBell aria-hidden="true" /><span>B 알림 서비스</span></div>
        </div>
      </div>
    </figure>
  );
}

function Ledgers() {
  return (
    <figure className="product-map product-ledgers">
      <figcaption>결제 장부와 정산 장부 대조</figcaption>
      <dl className="ledger-books">
        <div>
          <dt><FiLayers aria-hidden="true" /> 결제 장부</dt>
          <dd>반영돼야 할 금액</dd>
          <dd>승인·취소 이력으로 계산</dd>
        </div>
        <div>
          <dt><FiLayers aria-hidden="true" /> 정산 장부</dt>
          <dd>실제로 반영된 금액</dd>
          <dd>승인일 정산액과 취소일 차감액</dd>
        </div>
      </dl>
      <div className="ledger-match">
        <FiSearch aria-hidden="true" />
        <span>결제·취소 ID와 금액을 날짜별로 대조합니다. 유예 시간이 지나도 정산에 없는 건은 누락으로 봅니다.</span>
      </div>
    </figure>
  );
}

export function ProductOverview({ anchor }) {
  switch (anchor) {
    case "roundpost": return <Dispatch />;
    case "settlespan": return <Ledgers />;
    default: return null;
  }
}
