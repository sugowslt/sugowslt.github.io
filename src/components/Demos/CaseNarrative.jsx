import React from "react";
import { engineeringCases } from "./engineeringCases";
import "./narrative-polish.css";

const aiReview = {
  roundpost: {
    title: "선점·재시도 시각의 정밀도",
    use: "Codex와 함께 선점 만료 직전과 재시도 예정 시각을 다루는 테스트를 보강했습니다.",
    criteria: "PostgreSQL은 시각을 마이크로초 단위로 저장합니다. 현재 시각은 내림하고 만료·재시도 시각은 올려서 선점이 앞당겨지지 않는지 확인했습니다.",
    check: "로컬 PostgreSQL 17 테스트에서 만료 1ns 전과 만료 시각을 각각 입력했습니다. 만료 전에는 선점할 수 없었고 만료 시각에는 새 토큰이 발급됐습니다. 재시도 작업도 예정 시각 전에는 선점되지 않았습니다.",
  },
  settlespan: {
    title: "모니터 재시작 후 정산 누락 추적",
    use: "Codex와 함께 결제·정산 조회 API가 자정 이후 모두 0건을 반환하는 상황을 회귀 테스트로 만들었습니다.",
    criteria: "조회 결과가 0건이라는 이유로 추적을 끝내지 않는지 확인했습니다. 수집 성공 지표와 재조회할 날짜를 함께 점검했습니다.",
    check: "Node.js 18과 24에서 각각 39개 테스트를 통과했습니다. 재시작 후에도 모니터가 같은 날짜를 다시 조회했고 취소 금액이 정산에 반영된 뒤에만 추적을 끝냈습니다.",
  },
  oddmark: {
    title: "화면 표시값과 계산용 특징의 불일치",
    use: "Codex와 함께 거래일과 거래 이력의 경계 사례를 테스트로 만들고 Kotlin에서 대조할 특징값을 검토했습니다.",
    criteria: "화면 표시값이 맞아도 계산용 특징은 틀릴 수 있습니다. 표시값은 유지한 채 특징값만 바꿔서 Kotlin이 거래 이력과 다른 응답을 걸러내는지 확인했습니다.",
    check: "모의 응답 14종을 한 테스트에 넣었습니다. 모두 HTTP 502를 반환했고 H2의 기존 판정 6건 외에 추가 저장은 0건이었습니다. 실제 HGB 추론 뒤 응답을 바꾼 실험은 별개입니다.",
  },
};

function SectionLabel({ title, id }) {
  return (
    <div className="case-chapter-heading">
      <h2 id={id}>{title}</h2>
    </div>
  );
}

function Record({ label, children, result = false }) {
  return (
    <div className={result ? "case-record-result" : undefined}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function CaseNarrative({ project, children }) {
  const story = engineeringCases[project.anchor];
  const ai = aiReview[project.anchor];
  return (
    <>
      <section className="case-chapter" id="case-problem" tabIndex={-1} aria-labelledby="case-problem-title">
        <SectionLabel title="문제 정의" id="case-problem-title" />
        <div className="case-chapter-content">
          <h3>{story.incident}</h3>
          <p>{story.problem}</p>
          <dl className="case-record case-problem-evidence">
            <Record label="원인 확인">{story.investigation}</Record>
          </dl>
        </div>
      </section>

      <section className="case-chapter" id="case-design" tabIndex={-1} aria-labelledby="case-design-title">
        <SectionLabel title="해결 과정" id="case-design-title" />
        <div className="case-chapter-content">
          <h3>{story.thesis}</h3>
          <p>{story.change}</p>
          {children}
          <ol className="case-architecture" role="list" aria-label="데이터 처리 순서">
            {story.stages.map(({ title, technology, detail }, index) => (
              <li key={title}>
                <div className="case-stage-rail" aria-hidden="true">
                  <span className="case-stage-number">{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="case-stage-heading">
                  <h4>{title}</h4>
                  <p className="case-stage-stack">{technology}</p>
                </div>
                <p>{detail}</p>
              </li>
            ))}
          </ol>
          <dl className="case-record">
            <Record label="선택 이유">{story.decision}</Record>
          </dl>
        </div>
      </section>

      <section className="case-chapter" id="case-result" tabIndex={-1} aria-labelledby="case-result-title">
        <SectionLabel title="성과와 배운 점" id="case-result-title" />
        <div className="case-chapter-content">
          <h3>{story.resultTitle}</h3>
          <dl className="case-record">
            {story.replay && <Record label="취소 재전송" result>{story.replay}</Record>}
            <Record label={story.replay ? "누락 재현" : "검증 방법"}>{story.verification}</Record>
            <Record label={story.replay ? "누락 추적 결과" : "확인한 결과"} result>{story.evidence}</Record>
            <Record label="검증 범위">{story.limit}</Record>
            <Record label="배운 점">{story.lesson}</Record>
            <Record label="다음 검증">{story.next}</Record>
          </dl>
        </div>
      </section>

      <details className="case-audit" id="case-ai">
        <summary>AI와 검증한 사례 · {ai.title}</summary>
        <div className="case-chapter-content">
          <dl className="case-record">
            <Record label="함께한 작업">{ai.use}</Record>
            <Record label="검증 기준">{ai.criteria}</Record>
            <Record label="테스트 결과" result>{ai.check}</Record>
          </dl>
        </div>
      </details>
    </>
  );
}
