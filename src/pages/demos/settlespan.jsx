import { ReconciliationReplay } from "components/Demos/VerificationReplay";
import React, { useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import { usePreviewStep } from "components/Demos/preview-state";
import { FiArrowUpRight } from "react-icons/fi";
import { SettlementStudio } from "components/Demos/Studio";
import { Choice, Demo, Timeline, won } from "components/Demos";
import { backend } from "components/Demos/projects";
import "components/Demos/settlement-replay.css";

const observationReport =
  backend.observability + "/blob/main/week4-operations-report.md";

// The browser only replays this recorded, identical redelivery. The backend
// also compares payment ID, event ID, timestamp and amounts on duplicate IDs.
const approvalNet = 9700;
const adjustments = [
  { key: "partial", label: "부분 취소", gross: 3000, net: 2910 },
  { key: "final", label: "최종 취소", gross: 7000, net: 6790 },
];
const notifications = ["partial", "final", "final"];
const replayStages = [
  {
    action: "3,000원 부분 취소",
    detail: "승인 금액에서 수수료 300원을 뺀 금액을 기록했습니다.",
  },
  {
    action: "남은 7,000원 취소",
    detail: "승인일 기록은 그대로 두고 취소일에 2,910원을 차감했습니다.",
  },
  {
    action: "취소 알림 재전송",
    detail: "승인 1건과 취소 조정 2건이 장부에 남았습니다.",
  },
  {
    action: "초기화",
    detail: "같은 취소 ID의 내역이 일치해 6,790원을 다시 차감하지 않았습니다.",
  },
];

function SettlementDemo() {
  const [mode, setMode] = useState(0);
  return (
    <>
      <Choice variant="topics" label="정산 실험" options={["중복 취소", "정산 누락 추적"]}
        selected={mode} onChange={setMode} />
      <div hidden={mode !== 0}><SettlementReplay /></div>
      <div hidden={mode !== 1}><ReconciliationReplay /></div>
    </>
  );
}

function SettlementReplay() {
  const [step, setStep] = usePreviewStep(backend, 2);
  const stage = replayStages[step];
  const received = notifications.slice(0, step);
  const posted = adjustments.filter(({ key }) => received.includes(key));
  const total = posted.reduce((sum, row) => sum - row.net, approvalNet);
  const current = received[step - 1];

  return (
    <section className="primary-replay ss-replay" aria-labelledby="ss-replay-title">
      <div className="primary-replay-head">
        <h2 id="ss-replay-title">취소 조정 장부</h2>
      </div>
      <p className="primary-replay-lead">수수료 3%를 뺀 승인액에서 취소 금액을 두 번에 나눠 차감했습니다. 같은 취소 ID가 다시 오면 기존 내역과 대조합니다.</p>
      <table id="ss-book" className="ss-book" aria-label="거래별 취소 알림 수신 횟수와 정산 반영액">
        <thead>
          <tr>
            <th scope="col">거래</th>
            <th scope="col">거래 금액</th>
            <th scope="col">취소 알림</th>
            <th scope="col">정산 반영액</th>
          </tr>
        </thead>
        <tbody>
          <tr aria-current={!current ? "step" : undefined}>
            <th scope="row">승인</th>
            <td>10,000원</td>
            <td>해당 없음</td>
            <td>{won(approvalNet)}</td>
          </tr>
          {adjustments.map(({ key, label, gross, net }) => {
            const count = received.filter((id) => id === key).length;
            return (
              <tr
                key={key}
                aria-current={current === key ? "step" : undefined}
                className={count === 0 ? "ss-pending" : undefined}
              >
                <th scope="row">{label}</th>
                <td>{count ? won(gross) : "대기"}</td>
                <td data-repeat={count > 1}>{count}회</td>
                <td>{count ? "−" + won(net) : "미반영"}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={2}>정산 합계 (조정 {posted.length}건)</th>
            <td>{received.length}회</td>
            <td>{won(total)}</td>
          </tr>
        </tfoot>
      </table>
      <div className="primary-replay-actions">
        <button
          type="button"
          aria-controls="ss-book"
          onClick={() => setStep((value) => (value + 1) % replayStages.length)}
        >
          {step === 3 && <FiRefreshCw aria-hidden="true" />}{stage.action}
        </button>
        <p role="status" aria-atomic="true" className="primary-replay-status">
          <strong>{step === 3 ? "최종 취소 2회 수신 · 1회 반영" : "정산액 " + won(total)}</strong>{" "}
          {stage.detail}
        </p>
      </div>
    </section>
  );
}

const approval = {
  name: "10,000원 승인",
  amount: 0,
  count: 0,
  detail:
    "수수료 3%를 제외한 9,700원이 승인일 정산액입니다.",
};
const scenarios = [
  [
    approval,
    {
      name: "다음 날 3,000원 취소",
      action: "3,000원 부분 취소",
      amount: 3000,
      count: 1,
      detail:
        "취소 금액에서 수수료 90원을 뺀 2,910원만 차감합니다.",
    },
    {
      name: "취소 알림 재수신",
      action: "같은 알림 다시 받기",
      amount: 3000,
      count: 1,
      detail:
        "이미 반영한 취소 ID라서 정산액이 줄지 않습니다.",
    },
    {
      name: "2,000원 추가 취소",
      action: "2,000원 더 취소",
      amount: 5000,
      count: 2,
      detail:
        "새 취소 ID에 해당하는 1,940원만 더 차감합니다.",
    },
  ],
  [
    approval,
    {
      name: "정산 기록 저장 실패",
      action: "저장 실패 재현",
      amount: 0,
      count: 0,
      detail:
        "결제 API는 3,000원을 취소했지만 정산 서비스는 장부에 쓰지 못했습니다.",
    },
    {
      name: "실패 내역 보관",
      action: "DLT에 보관",
      amount: 0,
      count: 0,
      detail:
        "재시도에도 실패한 취소 내역은 Kafka의 별도 토픽(DLT)에 보관합니다.",
    },
    {
      name: "누락 건 재처리",
      action: "누락 건만 재처리",
      amount: 3000,
      count: 1,
      detail:
        "저장 문제를 고친 뒤 누락된 취소만 다시 처리해 취소일에 2,910원을 차감했습니다.",
    },
  ],
];

const drills = [
  { name: "1회차", wait: "5.02", latency: "15.01", error: "20.01" },
  { name: "2회차", wait: "20.01", latency: "10.00", error: "15.02" },
  { name: "3회차", wait: "15.01", latency: "10.00", error: "15.01" },
];

function Ledger({ event }) {
  // The recorded examples use whole-won fees. This is not a general payment calculator.
  const adjustment = (event.amount * 97) / 100;
  return (
    <>
      <h2>{event.name}</h2>
      <dl className="ledger">
        <div>
          <dt>승인일</dt>
          <dd>9,700원</dd>
        </div>
        <div>
          <dt>
            다음 날 <small>취소 {event.count}건</small>
          </dt>
          <dd>
            {adjustment > 0 && "−"}
            {won(adjustment)}
          </dd>
        </div>
        <div className="sum">
          <dt>정산 합계</dt>
          <dd>{won(9700 - adjustment)}</dd>
        </div>
      </dl>
      <p className="detail">{event.detail}</p>
    </>
  );
}

function Observations({ event }) {
  const difference = (metric) =>
    (Number(event[metric]) - Number(drills[0][metric]))
      .toFixed(2)
      .replace("-", "−");
  return (
    <>
      <h2>{event.name} 장애 조건 감지</h2>
      <p className="muted">
        Prometheus에서 5초마다 조회해 임계값을 처음 넘긴 시점을 쟀습니다.
        경보는 초과 상태가 2분간 이어져야 울립니다.
      </p>
      <table
        className="drill-results"
        aria-label="같은 조건에서 반복 측정한 장애 감지 시간"
      >
        <thead>
          <tr>
            <th scope="col">회차</th>
            <th scope="col">느린 응답 감지</th>
            <th scope="col">오류 감지</th>
          </tr>
        </thead>
        <tbody>
          {drills.map((run) => (
            <tr
              key={run.name}
              className={run === event ? "active-run" : undefined}
              aria-current={run === event ? "true" : undefined}
            >
              <th scope="row">{run.name}</th>
              <td>{run.latency}초</td>
              <td>{run.error}초</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="detail baseline-wait">
        <b>
          <span className="keep-unit">
            {event === drills[0] ? "3회 중앙값" : "1회차 대비 관측 차이"}
          </span>{" "}
          <span className="keep-unit">
            지연 {event === drills[0] ? "10.00" : difference("latency")}초 ·
            오류 {event === drills[0] ? "15.02" : difference("error")}초
          </span>
        </b>{" "}
        <span>
          {event.name} 시작 전 정상 확인{" "}
          <span className="keep-unit">{event.wait}초는 제외했습니다.</span>
        </span>
      </p>
    </>
  );
}

export default function SettleSpan() {
  const [mode, setMode] = useState(0);
  const [step, setStep] = useState(0);
  const observing = mode === 2;
  const steps = observing ? drills : scenarios[mode];
  const selected = steps[step];
  const last = step === steps.length - 1;
  const next = last
    ? "초기화"
    : observing
    ? steps[step + 1].name + " 보기"
    : steps[step + 1].action;
  return (
    <Demo
      project={backend}
      primaryDemo={<SettlementDemo />}
      stack="Kotlin · Spring Boot · Kafka · MySQL"
      notes={[
        [
          "취소 조회 결과가 1건에서 0건으로 줄어든 경우",
          <><code>scripts/settlement-monitor.test.mjs</code>에서 결제·정산 조회 API가 모두 HTTP 200과 빈 배열을 반환하도록 했습니다. <code>settlement_reconciliation_success</code>는 1에서 0으로 바뀌었고 기존 누락 집계는 그대로였습니다. 재시작 후에도 저장한 날짜를 다시 조회했습니다.</>,
        ],
        ["정산일 기준", "승인은 승인일에, 취소는 취소일에 기록합니다. 날짜는 서울 시각 기준이며 Kafka에 도착한 날과 다를 수 있습니다."],
        [
          "취소 ID가 같아도 오류로 처리하는 경우",
          "기존 기록과 결제 ID, 이벤트 ID, 요청 시각, 취소 금액, 정산액을 대조합니다. 하나라도 다르면 중복으로 넘기지 않고 오류로 처리합니다.",
        ],
        [
          "장애 감지 시간이 0초로 나온 이유",
          "직전 실험의 지연이 남아 있었습니다. 회차마다 120초를 기다리고 정상 상태를 두 번 연속 확인했습니다. 세 회차는 같은 코드로 측정했습니다.",
        ],
      ]}
      studio={
        observing ? (
          <div className="studio-launch">
            <a
              className="studio-open"
              href={observationReport}
              target="_blank"
              rel="noopener noreferrer"
            >
              관측 보고서 보기 <FiArrowUpRight aria-hidden />
            </a>
          </div>
        ) : (
          <SettlementStudio />
        )
      }
      evidence={[
        ["Kafka 재전송과 원장 대조", backend.repository + "/blob/908859bad2ecf7d2e5de3bc92fae4a8d6db6fc29/scripts/check-cancellation.mjs"],
        ["재전송·대사 CI", backend.repository + "/actions/runs/50852812250"],
        ["동시 소비 테스트", backend.settlement + "/blob/0b1e259825aba952bd953a19f3175ca169c532ad/app/src/test/kotlin/com/sugowslt/ordersettlementasync/approval/ApprovalSettlementLedgerTest.kt#L171"],
        ["정산 서비스 CI", backend.settlement + "/actions/runs/50852403137"],
        ["ID 교체 테스트", backend.repository + "/blob/908859bad2ecf7d2e5de3bc92fae4a8d6db6fc29/scripts/settlement-monitor.test.mjs#L455"],
        ["Async Settlement", backend.settlement],
        [
          "취소 ID 대조 코드",
          backend.settlement +
            "/blob/main/app/src/main/kotlin/com/sugowslt/ordersettlementasync/approval/CancellationSettlementLedger.kt#L14-L39",
        ],
        [
          "정산 복구 테스트",
          backend.settlement +
            "/blob/main/app/src/test/kotlin/com/sugowslt/ordersettlementasync/approval/ApprovalSettlementLedgerTest.kt#L126",
        ],
        [
          "부분 취소 검증",
          backend.settlement + "/blob/main/README.md#결제-부분-취소-정산",
        ],
        ["Observability Lab", backend.observability],
        ["관측 실험 보고서", observationReport],
      ]}
    >
      <div className="console">
        <section className="controls">
          <h2 className="control-heading">
            {observing ? "별도 장애 감지 실험" : "정산 계산 예시"}
          </h2>
          <Choice
            label="시나리오"
            options={["부분 취소", "정산 복구", "장애 감지"]}
            selected={mode}
            onChange={(value) => {
              setMode(value);
              setStep(0);
            }}
          />
          <Timeline
            steps={steps}
            active={step}
            select={setStep}
            label={observing ? "측정 회차" : "정산 단계"}
            numbered={!observing}
          />
          <button
            className="next"
            type="button"
            onClick={() => setStep(last ? 0 : step + 1)}
          >
            {last && <FiRefreshCw aria-hidden="true" />}{next}
          </button>
        </section>
        <section className="output">
          <div aria-live="polite" aria-atomic="true">
            {!observing && <Ledger event={selected} />}
          </div>
          {observing && <Observations event={selected} />}
        </section>
        <p
          className="drill-announcement"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {observing
            ? `${selected.name} 장애 감지. 느린 응답 ${selected.latency}초, 오류 ${selected.error}초.`
            : ""}
        </p>
      </div>
    </Demo>
  );
}
