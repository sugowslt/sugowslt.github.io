import React, { useEffect, useRef } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { backend } from "./projects";
import CasePortfolio from "./CasePortfolio";
import VerificationReplay from "./VerificationReplay";
import EngineeringReview from "./EngineeringReview";
import SelectionRail from "./SelectionRail";
import "./demos.css";
import "./forced-colors.css";

function Evidence({ project, panelRef, notes, sources }) {
  const closeOnEscape = (event) => {
    const panel = event.currentTarget;
    if (event.key === "Escape" && panel.open) {
      panel.open = false;
      panel.querySelector("summary").focus();
    }
  };
  return (
    <details
      className="notes"
      id="verification"
      ref={panelRef}
      onKeyDown={closeOnEscape}
    >
      <summary>검증 기록과 소스 코드</summary>
      <VerificationReplay key={project.anchor} project={project} />
      <dl className="implementation">
        {notes.map(([title, body]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{body}</dd>
          </div>
        ))}
      </dl>
      <p className="case-source-note">GitHub의 현재 코드와 검증 당시의 코드는 다를 수 있습니다.</p>
      <div className="evidence" role="group" aria-label="코드와 검증 기록">
        {sources.map(([text, href]) => (
          <a key={href} href={href} target="_blank" rel="noreferrer">
            {text}
            <FiArrowUpRight aria-hidden />
          </a>
        ))}
      </div>
    </details>
  );
}

export function Demo({
  project,
  stack,
  evidence,
  notes,
  studio,
  primaryDemo,
  children,
}) {
  const panelRef = useRef(null);
  useEffect(() => {
    const openLinkedEvidence = () => {
      if (window.location.hash === "#verification" && panelRef.current) {
        panelRef.current.open = true;
      }
    };
    openLinkedEvidence();
    window.addEventListener("hashchange", openLinkedEvidence);
    return () => window.removeEventListener("hashchange", openLinkedEvidence);
  }, [project.anchor]);

  const sources = [
    project === backend
      ? ["Payment API", backend.payment]
      : ["GitHub 저장소", project.repository],
    ...evidence,
  ];
  return (
    <CasePortfolio
      project={project}
      stack={stack}
      primaryDemo={primaryDemo}
    >
        <details className="demo-body case-legacy">
          <summary>
            {project === backend
              ? "부분 취소·정산 복구·장애 감지 시연"
              : "거래별 점수와 경보 시연"}
          </summary>
          <EngineeringReview project={project}>
            {children}
          </EngineeringReview>
        </details>
        <div className="demo-actions">
          {studio}
          <Evidence
            project={project}
            panelRef={panelRef}
            notes={notes}
            sources={sources}
          />
        </div>
    </CasePortfolio>
  );
}

export function Choice({
  label,
  heading = false,
  variant,
  options,
  selected,
  onChange,
}) {
  return (
    <>
      {heading && <h2 className="control-heading">{label}</h2>}
      <SelectionRail className="choice" role="group" aria-label={label} selected={selected} variant={variant}>
        {options.map((option, index) => (
          <button
            type="button"
            key={option}
            aria-pressed={index === selected}
            onClick={() => { if (index !== selected) onChange(index); }}
          >
            {option}
          </button>
        ))}
      </SelectionRail>
    </>
  );
}

export function Timeline({
  steps,
  active,
  select,
  label = "처리 단계",
  numbered = true,
}) {
  return (
    <SelectionRail as="ol" className="steps" aria-label={label} selected={active} variant="list">
      {steps.map(({ name }, index) => (
        <li key={name}>
          <button
            type="button"
            aria-current={active === index ? "step" : undefined}
            onClick={() => select(index)}
          >
            {numbered && <span className="step-number" aria-hidden="true">{index + 1}</span>}
            <span>{name}</span>
          </button>
        </li>
      ))}
    </SelectionRail>
  );
}

export const won = (value) => Math.abs(value).toLocaleString("ko-KR") + "원";
