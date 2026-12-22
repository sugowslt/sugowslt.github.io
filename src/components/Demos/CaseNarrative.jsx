import React from "react";
import { engineeringCases } from "./engineeringCases";
import "./narrative-polish.css";

const aiReview = {
  roundpost: {
    title: "선점·재시도 시각의 정밀도",
    problem: "PostgreSQL은 시각을 마이크로초 단위로 저장합니다. 만료 1ns 전을 반올림하면 아직 다른 워커가 맡고 있는 작업을 가져갈 수 있었습니다.",
    method: "로컬 PostgreSQL 17 환경에서 만료 1ns 전과 만료 시각에 같은 작업을 다시 선점해 봤습니다. 재시도 작업도 예정 시각 전후에 대기열의 상태와 실제 선점 결과를 비교했습니다.",
    decision: "워커가 작업을 일찍 가져가지 않도록 현재 시각은 마이크로초 단위로 내리고 만료·재시도 시각은 올렸습니다. 만료 직전에는 선점이 거절됐고 만료 시각에 새 토큰이 발급됐습니다. 재시도 작업도 예정 시각 전까지 대기 상태를 유지했습니다.",
  },
  settlespan: {
    title: "모니터 재시작 후 정산 누락 추적",
    problem: "자정 이후 결제·정산 조회 API가 모두 0건을 반환하자 모니터가 누락을 0건으로 표시했습니다. 실제로는 취소 한 건이 아직 정산에 반영되지 않은 상태였습니다.",
    method: "모의 서버가 양쪽 모두 HTTP 200과 빈 배열을 반환할 때 모니터를 재시작했습니다. 수집 성공 지표와 재조회할 날짜를 확인한 뒤 결제 내역을 먼저 복구하고 정산에 취소를 반영했습니다.",
    decision: "조회 결과가 0건이라는 이유만으로 추적을 끝내지 않도록 했습니다. 재시작 뒤에도 같은 날짜를 다시 조회했고 취소 ID와 금액이 일치한 뒤에만 추적을 끝냈습니다. Node.js 18과 24에서 각각 39개 테스트가 통과했습니다.",
  },
  oddmark: {
    title: "화면 표시값과 계산용 특징의 불일치",
    problem: "월요일 이체의 표시값은 그대로 두고 계산용 요일만 화요일로 바꿔도 기존 검사를 통과했습니다. 화면에 표시할 값만 확인해서는 잘못된 판정을 걸러낼 수 없었습니다.",
    method: "거래 이력과 화면 표시값은 그대로 두고 계산용 특징값만 바꾼 모의 응답 14종을 한 테스트에서 확인했습니다. Kotlin 서버의 응답 코드와 H2에 저장된 판정 건수를 함께 비교했습니다.",
    decision: "14종 모두 HTTP 502를 반환했고 H2의 기존 판정 6건 외에 추가 저장은 0건이었습니다. 저장을 거부한 뒤에도 재시도가 가능해야 하므로 같은 키로 다시 요청했습니다. 올바른 응답을 받자 한 건만 저장됐습니다. 실제 HGB 추론 실험과는 별개입니다.",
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
            {story.followUp && <Record label={story.followUp.label}>{story.followUp.text}</Record>}
            <Record label="검증 범위">{story.limit}</Record>
            <Record label="배운 점">{story.lesson}</Record>
            <Record label="다음 검증">{story.next}</Record>
          </dl>
        </div>
      </section>

      <details className="case-audit" id="case-ai">
        <summary>AI 검증사례 · {ai.title}</summary>
        <div className="case-chapter-content">
          <dl className="case-record">
            <Record label="문제 설정">{ai.problem}</Record>
            <Record label="검증 방법">{ai.method}</Record>
            <Record label="결과와 판단" result>{ai.decision}</Record>
          </dl>
        </div>
      </details>
    </>
  );
}
