import React, { useEffect, useRef, useState } from "react";
import { FiMaximize2, FiX, FiRotateCcw } from "react-icons/fi";
import { backend, fraud } from "./projects";
import "./studio.css";
import SelectionRail from "./SelectionRail";

// Keep small scores exact when copied back into the threshold input.
const decimal = (value) => {
  const [digits, exponent] = String(value).split("e-");
  return exponent
    ? "0." + "0".repeat(Number(exponent) - 1) + digits.replace(".", "")
    : digits;
};
// Scores in these fixtures have up to 21 decimal places. Compare canonical
// 0–1 strings so that pasted boundaries cannot round into the next score.
const validCutoff = (s) =>
  /^(?:0(?:\.\d{0,21})?|\.\d{1,21}|1(?:\.0{0,21})?)$/.test(s);
const normalizeCutoff = (s) =>
  s.replace(/^\./, "0.").replace(/0+$/, "").replace(/\.$/, "") || "0";
const money = (v) => v.toLocaleString("ko-KR") + "원";

export function Studio({ project, title, caption, onOpen, children, action, secondaryAction }) {
  const ref = useRef(null);
  const launchers = (secondaryAction ? [action, secondaryAction] : [action]).map((label, i) => (
    <button
      key={label}
      className="studio-open"
      type="button"
      aria-haspopup="dialog"
      aria-label={"심화 시연: " + label}
      onClick={(event) => {
        if (secondaryAction) onOpen?.(i === 1);
        else onOpen?.();
        ref.current.dataset.pointer = String(event.detail > 0);
        ref.current.showModal();
        ref.current.scrollTop = 0;
      }}
    >
      <FiMaximize2 aria-hidden /> {label}
    </button>
  ));
  return (
    <div className="studio-launch">
      {secondaryAction ? <div className="rp-lab-launchers">{launchers}</div> : launchers[0]}
      <dialog ref={ref} className="studio" aria-label={title}>
        <header className="studio-head">
          <div>
            <h2>{title}</h2>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="studio-close"
              aria-label="심화 시연 닫기"
            >
              <FiX aria-hidden />
            </button>
          </form>
        </header>
        <p className="studio-lead">{caption}</p>
        {children}
      </dialog>
    </div>
  );
}

function Segments({ label, options, value, set }) {
  return (
    <SelectionRail className="studio-segments" role="group" aria-label={label} selected={value}>
      {options.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-pressed={i === value}
          onClick={() => {
            if (i !== value) set(i);
          }}
        >
          {name}
        </button>
      ))}
    </SelectionRail>
  );
}

function Reset({ onClick, children = "초기화" }) {
  return (
    <button type="button" className="studio-reset" onClick={onClick}>
      <FiRotateCcw aria-hidden />
      {children}
    </button>
  );
}

function Log({ items }) {
  return (
    <details className="studio-log">
      <summary>처리 기록 {items.length}건</summary>
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <span>{item}</span>
          </li>
        ))}
      </ol>
    </details>
  );
}

export function ReviewStudio({ samples, initialKind, initialId }) {
  const [kind, setKind] = useState(initialKind);
  const [filter, setFilter] = useState(0);
  const [chosen, choose] = useState(initialId);
  const [done, setDone] = useState([]);
  const [cutoff, setCutoff] = useState(null);
  const [draft, setDraft] = useState(null);
  const thresholdInput = useRef(null);
  const original = samples[kind].threshold;
  const threshold = decimal(cutoff ?? original);
  const updateThreshold = (value) => {
    setCutoff(value);
    setDraft(null);
  };
  const changeKind = (i) => {
    setKind(i);
    updateThreshold(null);
    choose(null);
  };
  const editThreshold = (text) => {
    setDraft(text);
    if (validCutoff(text)) setCutoff(normalizeCutoff(text));
  };
  const invalid = draft !== null && !validCutoff(draft);
  const records = samples[kind].records.map((r) => ({
    ...r,
    alert: decimal(r.score) >= threshold,
  }));
  const visible = records.filter(
    (r) => !filter || (filter === 1 ? r.alert : !r.alert)
  );
  const current = visible.find((r) => r.id === chosen) || visible[0];
  const reviewed = current && done.includes(current.id);

  const before = records.filter((r) => r.score >= original).length;
  const count = records.filter((r) => r.alert).length;
  const completed = records.filter((r) => done.includes(r.id)).length;
  const reset = () => {
    changeKind(initialKind);
    choose(initialId);
    setFilter(0);
    setDone([]);
  };
  const toggle = () =>
    setDone((list) =>
      list.includes(current.id)
        ? list.filter((id) => id !== current.id)
        : [...list, current.id]
    );
  return (
    <Studio
      project={fraud.name}
      title="이상 거래 검토"
      action="경보 기준 바꾸기"
      onOpen={() => {
        if (initialKind !== kind) changeKind(initialKind);
        choose(initialId);
        setFilter(0);
      }}
      caption="점수가 기준 이상이면 경보를 표시합니다."
    >
      <div className="studio-grid review-grid">
        <section
          className="studio-panel review-input"
          aria-label="거래 유형과 경보 기준"
        >
          <Segments
            label="거래 유형"
            options={["계좌이체", "카드 결제"]}
            value={kind}
            set={changeKind}
          />
          <label className="studio-field">
            <span>
              기준 <small>0~1</small>
            </span>
            <input
              ref={thresholdInput}
              type="text"
              aria-label="경보 기준 직접 입력"
              inputMode="decimal"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={invalid}
              aria-describedby="threshold-feedback"
              value={draft ?? threshold}
              onChange={(e) => editThreshold(e.target.value)}
            />
          </label>
          <div className="studio-range">
            <input
              aria-label="시연용 경보 기준"
              type="range"
              min="0"
              max="1"
              step="any"
              value={threshold}
              aria-valuetext={threshold}
              onChange={(e) =>
                updateThreshold(Number(Number(e.target.value).toFixed(8)))
              }
            />
            <button
              type="button"
              onClick={(event) => {
                if (event.detail === 0) thresholdInput.current?.focus();
                updateThreshold(null);
              }}
              disabled={draft === null && cutoff === null}
            >
              원래 기준으로
            </button>
          </div>
          <p className="studio-caption" id="threshold-feedback" role="status">
            {invalid
              ? "0부터 1까지 소수점 아래 21자리 이내로 입력하세요. 적용 기준: " +
                threshold
              : ""}
          </p>
          <div className="review-count" aria-live="polite" aria-atomic="true">
            <div>
              <span>경보 건수</span>
              <strong>
                {threshold !== decimal(original) && (
                  <span className="review-before">{before}건 → </span>
                )}
                {count}건
              </strong>
            </div>
            <small>
              전체 {records.length}건 · 검토 완료 {completed}건
            </small>
          </div>
        </section>
        <section
          className="studio-panel studio-result review-queue"
          aria-label="거래 목록"
        >
          <Segments
            label="검토 목록 필터"
            options={["전체", "경보만", "경보 없음"]}
            value={filter}
            set={setFilter}
          />
          {visible.length ? (
            <ul className="studio-queue">
              {visible.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    aria-pressed={r.id === current?.id}
                    onClick={() => choose(r.id)}
                  >
                    <span>
                      <span className="review-subject">
                        <b>{r.label}</b>
                        <small>
                          {money(r.amount)} · {r.time}
                        </small>
                      </span>
                      <small>
                        {r.simulated ? "시연용 가상 점수" : "초기 HGB 기록"}{" "}
                        <b>
                          {r.score < 0.001
                            ? "≈ " + r.score.toFixed(8)
                            : decimal(r.score)}
                        </b>
                      </small>
                    </span>
                    <span>
                      <b className={r.alert ? "studio-warn" : ""}>
                        {r.alert ? "기준 이상" : "기준 미만"}
                      </b>
                      <small>
                        {done.includes(r.id) ? "검토 완료" : "미검토"}
                      </small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="studio-empty">이 조건에 해당하는 거래가 없습니다.</p>
          )}
          <div className="studio-actions">
            {current && (
              <button
                className="studio-primary"
                type="button"
                onClick={toggle}
                aria-describedby="review-title"
              >
                {reviewed ? "검토 다시 열기" : "검토 완료로 표시"}
              </button>
            )}
            <Reset onClick={reset}>전체 초기화</Reset>
          </div>
        </section>
        <section
          className="studio-panel review-selection"
          aria-label="선택한 거래 상세"
        >
          <h3 id="review-title">{current?.label || "선택한 거래 없음"}</h3>
          {current && (
            <dl className="studio-metrics" aria-live="polite">
              <div>
                <dt>거래 점수</dt>
                <dd>{decimal(current.score)}</dd>
              </div>
              <div>
                <dt>경보 판정</dt>
                <dd className={current.alert ? "studio-warn" : ""}>
                  {current.alert ? "기준 이상" : "기준 미만"}
                </dd>
              </div>
              <div>
                <dt>검토 상태</dt>
                <dd>{reviewed ? "검토 완료" : "미검토"}</dd>
              </div>
            </dl>
          )}
          {current && (
            <button
              type="button"
              className="studio-set-score"
              onClick={() => updateThreshold(current.score)}
            >
              선택한 점수를 기준으로
            </button>
          )}
          <p className="studio-caption">
            목록에서 ≈는 반올림한 값입니다. 경보는 원래 점수로 판정하며 검토
            상태는 그대로 유지합니다.
          </p>
        </section>
      </div>
    </Studio>
  );
}

const initial = {
  approved: false,
  records: [],
  pending: null,
  last: null,
  log: [],
  duplicates: 0,
};
const approval = 10000;
// Demo inputs are in 1,000 won increments; fees are always whole won.
const net = (amount) => (amount * 97) / 100;
const posted = (state) =>
  state.records.reduce((sum, row) => sum + row.amount, 0);
const remaining = (state) =>
  state.approved ? approval - posted(state) - (state.pending?.amount || 0) : 0;

export function SettlementStudio() {
  const [state, setState] = useState(initial);
  const [amount, setAmount] = useState(3000);
  const [failure, setFailure] = useState(false);
  const failureSwitch = useRef(null);
  const amountChoice = useRef(null);
  const duplicateAction = useRef(null);
  const moveFocus = useRef(false);
  const approvedNet = state.approved ? net(approval) : 0;
  const adjustment = net(posted(state));
  const remain = remaining(state);
  const fullyCanceled = state.approved && remain === 0;
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    const nextControl = fullyCanceled ? duplicateAction : amountChoice;
    nextControl.current?.focus({ preventScroll: true });
  }, [state.approved, state.pending, state.records, fullyCanceled]);

  const cancel = () =>
    setState((s) => {
      // Recompute against the latest state even for clicks queued before render.
      const available = remaining(s);
      if (!s.approved || s.pending || amount > available) return s;
      const event = { id: "C-" + (s.records.length + 1), amount };
      const entry =
        event.id +
        ": " +
        money(amount) +
        (amount === available ? " 취소로 전액 취소" : " 부분 취소");
      return {
        ...s,
        last: event,
        duplicates: 0,
        pending: failure ? event : null,
        records: failure ? s.records : [...s.records, event],
        log: [
          ...s.log,
          entry +
            (failure
              ? " → 저장 실패로 DLT 보관"
              : " → 취소일 −" + money(net(amount))),
        ],
      };
    });

  const clear = () => {
    setState(initial);
    setAmount(3000);
    setFailure(false);
  };
  const approve = () =>
    setState((s) =>
      s.approved
        ? s
        : {
            ...initial,
            approved: true,
            log: ["1만 원 승인 → 승인일 정산 9,700원"],
          }
    );
  const duplicate = () =>
    setState((s) => {
      if (!s.last || s.pending) return s;
      const duplicates = s.duplicates + 1;
      const prior = s.duplicates ? s.log.slice(0, -1) : s.log;
      return {
        ...s,
        duplicates,
        log: [
          ...prior,
          s.last.id + ": 같은 알림 " + duplicates + "회 재수신, 추가 차감 없음",
        ],
      };
    });
  const replay = () =>
    setState((s) =>
      !s.pending || failure
        ? s
        : {
            ...s,
            records: [...s.records, s.pending],
            last: { ...s.pending, replayed: true },
            pending: null,
            log: [
              ...s.log,
              s.pending.id +
                ": 재처리 → 취소일 −" +
                money(net(s.pending.amount)),
            ],
          }
    );
  const advance = (event) => {
    if (!state.approved || state.pending) {
      // Keyboard users choose an amount before moving to the new cancel action.
      moveFocus.current = event.detail === 0;
      return state.pending ? replay() : approve();
    }
    // A double-click after approval or replay must not start a new cancel.
    if (event.detail > 1) return;
    if (failure) failureSwitch.current?.focus({ preventScroll: true });
    // Only move focus when the current action is about to become disabled.
    moveFocus.current = event.detail === 0 && !failure && amount > remain - amount;
    cancel();
  };
  const overLimit = state.approved && amount > remain;
  const primary = !state.approved
    ? "1만 원 승인"
    : state.pending
    ? "누락 건만 재처리"
    : fullyCanceled
    ? "전액 취소 완료"
    : amount === remain
    ? "남은 금액 취소"
    : "다음 날 부분 취소";
  const outcome = () => {
    if (!state.approved) return "먼저 1만 원을 승인하세요.";
    if (state.pending)
      return (
        <>
          {state.pending.id} 취소는 끝났지만 정산은 보류 중입니다.{" "}
          <span className="keep-unit">
            {failure
              ? "저장 실패 재현을 해제하세요."
              : "누락된 건만 다시 처리하세요."}
          </span>
        </>
      );
    if (state.duplicates)
      return (
        state.last.id +
        " 알림을 " +
        state.duplicates +
        "번 다시 받았지만 추가로 차감하지 않았습니다."
      );
    if (state.last)
      return (
        <>
          {state.last.id} {state.last.replayed ? "재처리" : "취소"}로 취소일에{" "}
          <span className="keep-unit">
            {money(net(state.last.amount))}을 차감했습니다.
          </span>{" "}
          {fullyCanceled && "전액 취소했습니다."}
        </>
      );
    return "승인일에 수수료 3%를 뺀 9,700원을 기록했습니다.";
  };
  return (
    <Studio
      project={backend.name}
      title="부분 취소 정산"
      action="새 결제로 실험"
      onOpen={clear}
      caption="별도 결제로 취소와 정산 복구를 재현합니다."
    >
      <div className="studio-grid settlement-grid">
        <section
          className="studio-panel settlement-control"
          aria-label="결제와 정산 요청"
        >
          <div className="studio-line">
            <h3>결제 요청</h3>
            <Reset onClick={clear} />
          </div>
          <label className="studio-field">
            부분 취소 금액
            <select
              ref={amountChoice}
              disabled={!state.approved || !!state.pending || fullyCanceled}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
            >
              {[...new Set([1000, 2000, 3000, 5000, amount, remain])]
                .filter((n) => n > 0)
                .sort((a, b) => a - b)
                .map((n) => (
                  <option key={n} value={n}>
                    {money(n)}
                    {state.approved && n === remain ? " (잔액 전부)" : ""}
                  </option>
                ))}
            </select>
          </label>
          <label className="studio-check">
            <input
              type="checkbox"
              ref={failureSwitch}
              checked={failure}
              disabled={!state.approved || (fullyCanceled && !state.pending)}
              onChange={(e) => setFailure(e.target.checked)}
            />
            정산 저장 실패 재현
          </label>
          <div className="studio-actions">
            <button
              className="studio-primary"
              type="button"
              key={
                !state.approved
                  ? "approve"
                  : state.pending
                  ? "replay"
                  : "cancel"
              }
              disabled={state.pending ? failure : overLimit}
              onClick={advance}
              onKeyDown={(e) => {
                if (e.repeat && (e.key === "Enter" || e.key === " "))
                  e.preventDefault();
              }}
            >
              {primary}
            </button>
            <button
              type="button"
              disabled={!state.last || !!state.pending}
              ref={duplicateAction}
              onClick={duplicate}
            >
              같은 취소 이벤트 재전송
            </button>
          </div>
          <p className="studio-explanation" role="status">
            {outcome()}{" "}
            {overLimit && !state.pending && !fullyCanceled && (
              <span className="studio-warn">
                취소 가능액에 맞게 금액을 낮추세요.
              </span>
            )}
          </p>
        </section>
        <section
          className="studio-panel studio-result settlement-result"
          aria-label="결제와 정산 기록"
        >
          <dl
            className="studio-metrics settlement-totals"
            aria-live="polite"
            aria-atomic="true"
          >
            <div>
              <dt>승인일 정산액</dt>
              <dd>{money(approvedNet)}</dd>
            </div>
            <div>
              <dt>취소일 차감액</dt>
              <dd>
                {adjustment ? "−" : ""}
                {money(adjustment)}
              </dd>
            </div>
            <div>
              <dt>수수료 제외 합계</dt>
              <dd>{money(approvedNet - adjustment)}</dd>
            </div>
          </dl>
          <dl className="studio-metrics payment-state" aria-live="polite">
            <div>
              <dt>결제 상태</dt>
              <dd>
                {!state.approved
                  ? "승인 전"
                  : fullyCanceled
                  ? "CANCELED"
                  : "APPROVED"}
              </dd>
            </div>
            <div>
              <dt>취소 가능액</dt>
              <dd>{money(remain)}</dd>
            </div>
            <div>
              <dt>정산 대기 (DLT)</dt>
              <dd>
                {state.pending
                  ? state.pending.id + " · " + money(state.pending.amount)
                  : "없음"}
              </dd>
            </div>
          </dl>
        </section>
      </div>
      <footer className="studio-footer">
        <p className="studio-caption">
          수수료 3%로 계산한 예시입니다.
        </p>
        {state.log.length > 0 && <Log items={state.log} />}
      </footer>
    </Studio>
  );
}
