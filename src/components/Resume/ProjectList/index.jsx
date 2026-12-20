import React, { useRef, useState } from "react";
import { FiArrowRight, FiChevronRight, FiGithub, FiX } from "react-icons/fi";
import { comparisons } from "../../Demos/roundpost-data";
import { Cover, Preview } from "./Preview";
import { previewUrl } from "../../Demos/preview-state";
import "./projects.css";

const stories = {
  roundpost: {
    stack: "Kotlin · Spring Boot · PostgreSQL",
    intro: "하나의 이벤트를 여러 서비스에 전달하는 웹훅 전송 플랫폼입니다.",
    example: "주문이 완료되면 재고 시스템 A와 알림 서비스 B에 각각 웹훅을 보냅니다. A의 응답을 기다리는 동안에도 B에 알림을 보낼 수 있습니다. 일시적인 오류로 전송에 실패하면 다시 시도합니다.",
  },
  settlespan: {
    stack: "Kotlin · Spring Boot · Kafka",
    intro: "결제 승인액에서 수수료와 취소분을 뺀 정산액을 계산하는 시스템입니다.",
    example: "같은 주문을 두 번에 나눠 취소하면 정산 장부에 두 건을 기록합니다. 같은 취소 알림이 다시 와도 금액을 또 차감하지 않습니다. 결제 내역과 장부를 날짜별로 비교해 빠진 거래도 찾습니다.",
  },
  oddmark: {
    stack: "Kotlin · Spring Boot · Python",
    intro: "거래 이력을 분석해 검토가 필요한 이체를 선별하는 이상 거래 탐지 시스템입니다.",
    example: "Python 모델이 이체의 위험 점수를 계산합니다. Kotlin 서버는 최근 90일간의 이체 건수를 직접 세어 모델이 사용한 값과 비교합니다. 두 값이 다르면 판정을 저장하지 않습니다.",
  },
};

export function ProjectList({ children }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section id="projects" className="works" data-expanded={expanded} aria-labelledby="works-title">
      <header className="works-heading">
        <h2 id="works-title">Projects</h2>
        <div role="group" aria-label="프로젝트 표시 방식">
          {["목록", "펼쳐보기"].map((label, index) => (
            <button type="button" key={label} aria-pressed={expanded === Boolean(index)}
              onClick={() => setExpanded(Boolean(index))}>{label}</button>
          ))}
        </div>
      </header>
      {children}
    </section>
  );
}

// Keep native dialog focus and cancellation. On desktop the artwork travels
// between its two measured positions; the text never stretches with it.
function transition(dialog, thumbnail, closing, pointer) {
  if (!pointer || !dialog.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sheet = matchMedia("(max-width: 700px)").matches;
  const duration = closing ? 200 : 300;
  const css = getComputedStyle(dialog);
  const easing = css.getPropertyValue(sheet ? "--sheet-ease" : "--bench-ease").trim();
  const timing = { duration, easing, direction: closing ? "reverse" : "normal" };
  if (!sheet) {
    const cover = dialog.querySelector(".work-cover");
    const from = thumbnail.getBoundingClientRect();
    const to = cover.getBoundingClientRect();
    const shift = `translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width},${from.height/to.height})`;
    cover.animate([{ transform: shift }, { transform: "none" }], timing);
  }
  const hidden = sheet ? { transform: "translateY(100%)" } : { opacity: 0 };
  return dialog.animate([hidden, { opacity: 1, transform: "none" }], timing);
}

export function ProjectEntry({ project, children }) {
  const ref = useRef(null);
  const thumb = useRef(null);
  const [step, setStep] = useState(0);
  const { anchor, name, repository } = project;
  const route = previewUrl(project, step);
  const story = stories[anchor];
  const rows = anchor === "roundpost" ? comparisons[4][step ? "fast" : "slow"] : null;

  function open(event) {
    const dialog = ref.current;
    if (!dialog?.showModal) {
      window.location.assign(route);
      return;
    }
    dialog.showModal();
    dialog.querySelector(".work-spread").scrollTop = 0;
    dialog.dataset.visible = "true";
    transition(dialog, thumb.current, false, event.detail > 0);
  }

  async function close(event) {
    const dialog = ref.current;
    if (dialog.dataset.visible !== "true") return;
    dialog.dataset.visible = "false";
    const exit = transition(dialog, thumb.current, true, event.detail > 0);
    if (exit) await exit.finished.catch(() => {});
    if (dialog.open && dialog.dataset.visible === "false") dialog.close();
  }

  return (
    <div id={anchor} className="work">
      <button type="button" className="work-row" aria-haspopup="dialog" onClick={open}>
        <span className="work-thumb" ref={thumb}><Cover id={anchor} /></span>
        <strong>{name}</strong>
        <span className="work-category">{project.category}</span>
        <span className="work-stack">{story.stack}</span>
        <FiChevronRight aria-hidden="true" />
      </button>
      <div className="work-full">{children}</div>
      <dialog ref={ref} className="work-dialog" aria-labelledby={anchor + "-name"} aria-describedby={anchor + "-intro"}
        onClose={() => {if (!ref.current?.open) setStep(0);}}
        onClick={event => {if (event.target === event.currentTarget) close(event);}}>
        <div className="work-spread">
          <header className="work-head">
            <div>
              <h3 id={anchor + "-name"}>{name}</h3>
              <p className="work-tools">{story.stack}</p>
            </div>
            <button type="button" className="work-dismiss" aria-label="상세 창 닫기"
              onClick={close}><FiX aria-hidden="true" /></button>
          </header>
          <div className="work-copy">
            <p id={anchor + "-intro"}>{story.intro}</p>
            <p>{story.example}</p>
          </div>
          <Preview id={anchor} step={step} setStep={setStep} rows={rows} />
          <div className="work-links">
            <a href={route}>시연 보기 <FiArrowRight aria-hidden="true" /></a>
            <a href={repository} target="_blank" rel="noreferrer">
              <FiGithub aria-hidden="true" /> GitHub
            </a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
