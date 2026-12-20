import React, { useEffect, useRef, useState } from "react";
import {
  FiArrowRight, FiCheck, FiCheckCircle, FiChevronDown, FiChevronLeft, FiChevronRight,
  FiClock, FiCpu, FiDatabase, FiInbox, FiRotateCcw, FiSend,
} from "react-icons/fi";
import { delayFrames, deliveryFrames, recoveryFrames } from "./roundpost-data";
import "./roundpost-lab.css";
import SelectionRail from "./SelectionRail";

function Switch({ label, options, selected, onChange, controls, className = "" }) {
  return (
    <SelectionRail className={"rp-switch " + className} role="group" aria-label={label}
      selected={selected} variant={className === "rp-modes" ? "topics" : "options"}>
      {options.map((option, i) => (
        <button
          type="button"
          key={option}
          aria-pressed={selected === i}
          aria-controls={controls}
          onClick={() => { if (i !== selected) onChange(i); }}
        >
          {option}
        </button>
      ))}
    </SelectionRail>
  );
}

function Select({ label, id, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(value);
  const root = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const dismiss = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  const show = () => { setActive(value); setOpen(true); };
  const choose = (index) => {
    if (index !== value) onChange(index);
    setOpen(false);
  };
  const keyDown = (event) => {
    const { key } = event;
    if (key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      if (open) choose(active);
      else show();
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setActive(key === "Home" ? 0 : key === "End" ? options.length - 1 : value);
      } else {
        setActive(key === "Home" ? 0 : key === "End" ? options.length - 1
          : Math.max(0, Math.min(options.length - 1, active + (key === "ArrowDown" ? 1 : -1))));
      }
    }
  };
  return (
    <div className="rp-dropdown" ref={root}>
      <button
        type="button"
        className="rp-dropdown-trigger"
        role="combobox"
        aria-label={label + ": " + options[value]}
        aria-expanded={open}
        aria-controls={id}
        aria-activedescendant={open ? id + "-" + active : undefined}
        onClick={() => { if (open) setOpen(false); else show(); }}
        onBlur={() => setOpen(false)}
        onKeyDown={keyDown}
      >
        <span>{options[value]}</span>
        <FiChevronDown aria-hidden="true" />
      </button>
      <ul id={id} className="rp-dropdown-list" role="listbox" aria-label={label} hidden={!open}>
        {options.map((item, i) => (
          <li
            key={item}
            id={id + "-" + i}
            role="option"
            aria-selected={i === value}
            data-active={open && i === active}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(i)}
          >
            <span>{item}</span>
            {i === value && <FiCheck aria-hidden="true" />}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Node({ icon: Icon, name, hint }) {
  return (
    <div className="rp-node">
      <Icon aria-hidden="true" />
      <strong>{name}</strong>
      <small>{hint}</small>
    </div>
  );
}

function Endpoint({ label, value, active, icon: Icon }) {
  return (
    <div className="rp-endpoint" data-active={active}>
      <dt><Icon aria-hidden="true" />{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

// One schematic for every mode. Its fixed worker node is a shared pool, not
// an assignment of one permanent worker to each receiver.
function RouteDiagram({ delay, frame, workers, mapRef }) {
  const receiving = delay ? frame.a === "전송 완료" : frame.arrivals > 0;
  return (
    <figure
      ref={mapRef}
      className="rp-map"
      tabIndex={-1}
      aria-label={delay ? "수신처별 전송 상태" : "전송과 기록 상태"}
    >
      <div className="rp-route" data-recovered={!delay && frame.owner?.includes("T2")}>
        <Node icon={FiInbox} name="접수 API" hint="HTTP 202" />
        <FiArrowRight aria-hidden="true" />
        <Node icon={FiDatabase} name="대기열" hint="PostgreSQL" />
        <FiArrowRight aria-hidden="true" />
        <Node icon={FiCpu} name="공유 워커" hint={delay ? workers + "개" : frame.owner} />
      </div>
      <div className="rp-branch" data-sent={delay ? frame.active : receiving} aria-hidden="true">
        <span className="rp-packet" />
      </div>
      <dl className="rp-endpoints">
        {delay ? (
          <>
            <Endpoint label="수신처 A" value={frame.a} active={receiving} icon={receiving ? FiCheckCircle : FiClock} />
            <Endpoint label="수신처 B" value={frame.b} active={frame.active} icon={frame.b === "전송 완료" ? FiCheckCircle : frame.active ? FiSend : FiClock} />
          </>
        ) : (
          <>
            <Endpoint label="HTTP 도착" value={frame.arrivals + "회"} active={receiving} icon={FiSend} />
            <Endpoint label="DB 성공 기록" value={frame.successes + "건"} active={frame.successes > 0} icon={FiDatabase} />
          </>
        )}
      </dl>
      {!delay && <figcaption>작업 상태 <code>{frame.state}</code></figcaption>}
    </figure>
  );
}

function Trace({ frames, step, go }) {
  return (
    <details className="rp-trace">
      <summary>전체 처리 순서</summary>
      <ol>
        {frames.map((event, i) => (
          <li key={event.label} data-past={step > i}>
            <button
              type="button"
              aria-current={i === step ? "step" : undefined}
              aria-controls="rp-current"
              onClick={() => go(i)}
            >
              <span className="rp-marker" aria-hidden="true" />
              <span>
                <strong>{event.label}</strong>
                <small>{event.state
                  ? event.owner + " · HTTP 도착 " + event.arrivals + "회 · DB 성공 " + event.successes + "건"
                  : "A " + event.a + " · B " + event.b}</small>
              </span>
              {step === i && <span className="rp-here">현재</span>}
            </button>
          </li>
        ))}
      </ol>
    </details>
  );
}

export default function RoundpostLab() {
  const map = useRef(null);
  const nextAction = useRef(null);
  const [mode, setMode] = useState(0);
  const [step, go] = useState(1);
  const [isolated, setIsolated] = useState(false);
  const [delayed, setDelayed] = useState(true);
  const [workers, setWorkers] = useState(2);
  const [afterArrival, setAfterArrival] = useState(true);
  const [retry, setRetry] = useState(true);
  const delay = mode === 0;
  const options = { isolated, delayed, workers };
  const frames = delay ? delayFrames(options)
    : mode === 1 ? recoveryFrames(afterArrival) : deliveryFrames(retry);
  const frame = frames[step];
  const last = step === frames.length - 1;

  function seek(index) {
    go(index);
    // A long, expanded log can put the changed result above the viewport.
    if (map.current && map.current.getBoundingClientRect().top < 0) {
      map.current.focus({ preventScroll: true });
      map.current.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div className="rp-lab" id="simulation" tabIndex={-1} role="group" aria-label="웹훅 전송 시뮬레이션">
      <Switch
        label="시연 시나리오"
        className="rp-modes"
        options={["지연 비교", "워커 복구", "전송·재시도"]}
        selected={mode}
        onChange={(i) => { setMode(i); go(i === 0 ? 1 : 0); }}
      />
      {delay ? (
        <div className="rp-delay-options">
          <Switch
            label="선점 방식"
            controls="rp-current"
            options={["일괄", "순환"]}
            selected={Number(isolated)}
            onChange={(i) => setIsolated(Boolean(i))}
          />
          <Select
            label="시연 수신처 A 응답"
            id="rp-response-options"
            value={Number(!delayed)}
            options={["A 지연", "A 즉시 응답"]}
            onChange={(i) => setDelayed(i === 0)}
          />
          <Select
            label="시연 워커 수"
            id="rp-worker-options"
            value={workers - 1}
            options={["워커 1개", "워커 2개"]}
            onChange={(i) => setWorkers(i + 1)}
          />
        </div>
      ) : mode === 1 ? (
        <Switch
          label="워커 중단 시점"
          className="rp-submodes"
          options={["전송 전 중단", "도착 후 중단"]}
          selected={Number(afterArrival)}
          onChange={(i) => setAfterArrival(Boolean(i))}
        />
      ) : (
        <Switch
          label="전송 응답 조건"
          className="rp-submodes"
          options={["정상 전송", "503 후 재시도"]}
          selected={Number(retry)}
          onChange={(i) => { setRetry(Boolean(i)); go(0); }}
        />
      )}
      <RouteDiagram delay={delay} frame={frame} workers={workers} mapRef={map} />
      <div className="rp-playback">
        <button className="rp-previous" type="button" aria-controls="rp-current" disabled={!step} onClick={(event) => {
          if (step === 1 && event.detail === 0) nextAction.current?.focus({ preventScroll: true });
          go(step - 1);
        }}>
          <FiChevronLeft aria-hidden="true" />이전
        </button>
        <div className="rp-progress">
          <span>{step + 1} / {frames.length}단계</span>
          <div aria-hidden="true">
            {frames.map((f, i) => <i key={f.label} data-reached={i <= step} />)}
          </div>
        </div>
        <button ref={nextAction} className="rp-next" type="button" aria-controls="rp-current" onClick={() => go(last ? 0 : step + 1)}>
          {last ? <><FiRotateCcw aria-hidden="true" />초기화</> : <>다음 단계<FiChevronRight aria-hidden="true" /></>}
        </button>
      </div>
      <div className="rp-current" id="rp-current" aria-live="polite" aria-atomic="true">
        <h3>{frame.label}</h3>
        <p>{frame.detail}</p>
        <span className="rp-sr-only">{delay ? "수신처 A " + frame.a + ", B " + frame.b
          : "HTTP 도착 " + frame.arrivals + "회, DB 성공 기록 " + frame.successes + "건"}</span>
      </div>
      <Trace key={mode} frames={frames} step={step} go={seek} />
    </div>
  );
}
