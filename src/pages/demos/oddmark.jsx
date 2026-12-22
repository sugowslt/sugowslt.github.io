import React, { useState } from "react";
import { ReviewStudio } from "components/Demos/Studio";
import { usePreviewStep } from "components/Demos/preview-state";
import { FiRefreshCw } from "react-icons/fi";
import { Choice, Demo, won } from "components/Demos";
import SelectionRail from "components/Demos/SelectionRail";
import { fraud } from "components/Demos/projects";
import "components/Demos/oddmark-replay.css";

import { recentTransfers, attempts } from "components/Demos/oddmark-data";

function CountComparison({ reported }) {
  if (reported === null) return "재호출 없음";
  const match = reported === recentTransfers;
  return (
    <>
      <span className="om-count" aria-hidden="true">
        {recentTransfers}건 <b>{match ? "=" : "≠"}</b> {reported}건
      </span>
      <span className="om-screen-reader">
        저장 이력 {recentTransfers}건, 계산용 특징값에 해당하는 건수 {reported}건, {match ? "일치" : "불일치"}
      </span>
    </>
  );
}

function ModelResponseReplay() {
  const [step, setStep] = usePreviewStep(fraud);
  const current = attempts[step];
  return (
    <section className="primary-replay om-replay" aria-labelledby="om-title">
      <div className="primary-replay-head">
        <h2 id="om-title">이체 판정 저장과 재요청</h2>
      </div>
      <p className="primary-replay-lead">
        공개 HGB 모델로 3만 원 합성 이체를 평가했습니다. 최근 90일 이체 이력과 화면 표시값은 4건으로 두고, 추론이 끝난 뒤 응답의 계산용 특징값만 5건에 해당하는 값으로 바꿨습니다.
      </p>
      <table id="om-attempts" aria-label="최근 90일 이체 건수 비교와 같은 키로 요청한 판정의 누적 저장 건수">
        <thead>
          <tr>
            <th scope="col">요청</th>
            <th scope="col">이력 / 특징값</th>
            <th scope="col">HTTP</th>
            <th scope="col">누적 저장</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map(({ label, reported, code, total }, index) => (
            <tr key={label} aria-current={index === step ? "step" : undefined}>
              <th scope="row">{label}</th>
              <td>{index <= step ? <CountComparison reported={reported} /> : "대기"}</td>
              <td>{index <= step ? code : "–"}</td>
              <td>{index <= step ? total + "건" : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="primary-replay-actions">
        <button
          type="button"
          aria-controls="om-attempts"
          onClick={() => setStep((n) => (n + 1) % attempts.length)}
        >
          {step === attempts.length - 1 && <FiRefreshCw aria-hidden="true" />}{current.action}
        </button>
        <p className="primary-replay-status" role="status" aria-atomic="true">
          <span className="om-screen-reader">
            {current.label}, HTTP {current.code}, 이 요청의 누적 저장 {current.total}건.{" "}
          </span>
          {current.result}
        </p>
      </div>
    </section>
  );
}

// Normal examples keep the archived scores. Explicit demo-only cases illustrate
// a threshold crossing without attributing fictional scores to either real model.
const samples = [
  {
    threshold: 0.2921618095205925,
    records: [
      {
        id: "TRANSFER-01",
        label: "오전 이체",
        time: "9~11시",
        amount: 30000,
        score: 0.000005072700422130458,
      },
      {
        id: "TRANSFER-02",
        label: "새벽 이체",
        time: "3~5시",
        amount: 90000,
        score: 0.000005418629312621822,
      },
      {
        id: "TRANSFER-PREVIEW",
        label: "이체 경보 예시",
        time: "6~8시",
        amount: 120000,
        score: 0.47,
        simulated: true,
      },
    ],
  },
  {
    threshold: 0.9969149416896486,
    records: [
      {
        id: "DEMO-01",
        label: "일시불 결제",
        time: "14시",
        amount: 28000,
        score: 0.00006514846951121385,
      },
      {
        id: "DEMO-02",
        label: "새벽 결제",
        time: "2시",
        amount: 18000,
        score: 0.000014117950471360851,
      },
      {
        id: "CARD-PREVIEW",
        label: "카드 경보 예시",
        time: "2시",
        amount: 64000,
        score: 0.9985,
        simulated: true,
      },
    ],
  },
];

const report = fraud.repository + "/blob/main/reports/";

const lowScoreMax = 0.0001;
const highScoreMin = 0.995;

function ScoreAxis({ score, threshold, alert, min = 0, max = 1 }) {
  const ratio = (value) => (value - min) / (max - min);
  const percent = (value) => ratio(value) * 100 + "%";
  return (
    <div className="score-axis" aria-hidden="true">
      <span
        className={alert ? "score-fill score-alert" : "score-fill"}
        style={{ transform: "scaleX(" + ratio(score) + ")" }}
      />
      {threshold >= min && threshold <= max && (
        <span className="score-cut" style={{ left: percent(threshold) }} />
      )}
      <span className="score-position" style={{ transform: "translateX(" + percent(score) + ")" }}>
        <span className={alert ? "score-dot score-alert" : "score-dot"} />
      </span>
    </div>
  );
}

function ScoreDetail({ score, threshold, alert, simulated }) {
  const scoreText = score < 0.001 ? "≈ " + score.toFixed(8) : String(score);
  const low = score < lowScoreMax;
  const high = score >= highScoreMin && threshold >= highScoreMin;
  const axis = { score, threshold, alert };
  return (
    <div
      className="score-chart"
      role="group"
      aria-label="이상 점수와 경보 기준"
    >
      <div className="score-legend">
        <p>
          <span className="score-key">{simulated ? "가상 점수" : "초기 HGB 점수"}</span>
          <strong>{scoreText}</strong>
        </p>
        <p>
          <span className="cut-key">초기 HGB 기준</span>
          <strong>≈ {threshold.toFixed(6)}</strong>
        </p>
      </div>
      <div className="score-measure">
        <ScoreAxis {...axis} />
        <div className="line bounds" aria-hidden="true"><span>0</span><span>1</span></div>
      </div>
      {(low || high) && (
        <div className="score-measure score-zoom">
          <p>{low ? "0~0.0001" : "0.995~1"} 구간 확대</p>
          <ScoreAxis
            key={low ? "low" : "high"}
            {...axis}
            min={low ? 0 : highScoreMin}
            max={low ? lowScoreMax : 1}
          />
        </div>
      )}
    </div>
  );
}

export default function Oddmark() {
  const warningExample = 2;
  const [kind, setKind] = useState(0);
  const [selections, setSelections] = useState(() => samples.map(() => warningExample));
  const index = selections[kind];
  const { threshold, records } = samples[kind];
  const current = records[index];
  const alert = current.score >= threshold;
  const difference = current.score - threshold;

  return (
    <Demo
      project={fraud}
      primaryDemo={<ModelResponseReplay />}
      stack="Kotlin · Spring Boot · Python · H2"
      notes={[
        [
          "응답 변경 조건",
          <>모델 응답의 <code>sender_90d_count_log</code>를 <code>log1p(4)</code>에서 <code>log1p(5)</code>로 바꿨습니다. 표에는 로그 변환 전 건수를 표시했습니다. 거래를 추가하거나 모델을 다시 학습하지 않았습니다.</>,
        ],
        [
          "별도 회귀 테스트",
          "로컬 BankContextualEventControllerTest에서 기존 거래 6건을 저장하고 모의 모델의 특징값을 바꿨습니다. 응답 14종에 모두 502를 반환했고 거래와 판정은 각각 6건을 유지했습니다.",
        ],
        [
          "초기 HGB 점수 그래프",
          "초기 HGB 기록 4건과 가상 경보 2건을 표시합니다. 카드 TabM 평가나 저장 검증에 쓴 결과가 아닙니다.",
        ],
      ]}
      studio={
        <ReviewStudio
          samples={samples}
          initialKind={kind}
          initialId={current.id}
        />
      }
      evidence={[
        ["공개 HGB 연동과 재요청 검사", fraud.repository + "/blob/a9ee5fa93fda2cc8342f58a9479a42731dc3b509/scripts/check_hgb_api.py"],
        ["모델 연동·서버 테스트 CI", fraud.repository + "/actions/runs/50852589967"],
        [
          "모델 평가 기록",
          fraud.repository + "/blob/main/docs/model-validation.md",
        ],
        ["초기 HGB 이체 예시", report + "bank_demo_transactions.json"],
        ["초기 HGB 카드 예시", report + "demo_transactions.json"],
        ["초기 HGB 이체 기준", report + "bank_baseline.json"],
        ["초기 HGB 카드 기준", report + "card_baseline.json"],
      ]}
    >
      <p className="score-context">점수가 기준 이상이면 거래를 차단하지 않고 검토 대상으로 표시합니다. 초기 HGB 기록과 가상 경보 예시이며 판정 저장 실험과는 별개입니다.</p>
      <div className="console">
        <section className="controls">
          <Choice
            heading
            label="거래 종류"
            options={["계좌이체", "카드 결제"]}
            selected={kind}
            onChange={setKind}
          />
          <SelectionRail
            className="transactions"
            selected={index}
            variant="list"
            role="group"
            aria-label="거래 예시 선택"
          >
            {records.map((record, i) => (
              <button
                key={record.id}
                type="button"
                aria-pressed={i === index}
                onClick={() =>
                  setSelections((previous) =>
                    previous.map((selected, k) => (k === kind ? i : selected))
                  )
                }
              >
                <span>
                  {record.label}
                  <small>{record.time}</small>
                </span>
                <b>{won(record.amount)}</b>
              </button>
            ))}
          </SelectionRail>
        </section>
        <section aria-live="polite" aria-atomic="true" className="output">
          <div className="line">
            <h2>{current.label}</h2>
            <span className={alert ? "flag warn" : "flag"}>
              {alert ? "검토 필요" : "경보 없음"}
            </span>
          </div>
          <ScoreDetail
            score={current.score}
            simulated={current.simulated}
            threshold={threshold}
            alert={alert}
          />
          <p className="detail">
            <b className="keep-unit">
              {difference === 0
                ? "경보 기준과 같음"
                : `기준보다 약 ${Math.abs(difference).toFixed(6)} ${alert ? "높음" : "낮음"}`}
            </b>
          </p>
        </section>
      </div>
    </Demo>
  );
}
