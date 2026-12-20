import React, { useRef, useState } from "react";
import { portfolioEvidence } from "./portfolioEvidence";
import "./engineering-review.css";
import SelectionRail from "./SelectionRail";

const views = [
  ["simulation", "추가 시연"],
  ["debugging", "조치별 결과"],
];

export default function EngineeringReview({ project, children }) {
  const [view, setView] = useState(0);
  const tabRefs = useRef([]);
  const { actions } = portfolioEvidence[project.anchor];

  function moveTab(event, index) {
    const count = views.length;
    const keys = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    };
    if (!Object.prototype.hasOwnProperty.call(keys, event.key)) return;
    event.preventDefault();
    const next = keys[event.key];
    setView(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <section className="engineering" aria-label="추가 실험">
      <SelectionRail className="engineering-tabs" role="tablist" aria-label="추가 실험 보기" selected={view} variant="topics">
        {views.map(([id, label], index) => (
          <button
            key={id}
            ref={(button) => {
              tabRefs.current[index] = button;
            }}
            type="button"
            id={"review-tab-" + id}
            role="tab"
            aria-selected={view === index}
            aria-controls={"review-panel-" + id}
            tabIndex={view === index ? 0 : -1}
            onClick={() => setView(index)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {label}
          </button>
        ))}
      </SelectionRail>

      <div
        role="tabpanel"
        id="review-panel-simulation"
        aria-labelledby="review-tab-simulation"
        hidden={view !== 0}
        tabIndex={0}
      >
        {children}
      </div>

      <div
        role="tabpanel"
        id="review-panel-debugging"
        aria-labelledby="review-tab-debugging"
        className="engineering-solutions"
        hidden={view !== 1}
        tabIndex={0}
      >
        <dl>
          {actions.map(([label, detail]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>

    </section>
  );
}
