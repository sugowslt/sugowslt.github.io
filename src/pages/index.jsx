import React, { useEffect } from "react";
import SEO from "components/SEO";
import ScrambleTitle, { worksDuration } from "components/Portfolio/ScrambleTitle";
import { background, projects, contribution } from "components/Portfolio/content";
import { links, siteUrl } from "../../resume-config";
import "components/Portfolio/portfolio.css";

export function Head() {
  return <link rel="preload" href="/fonts/AstaSans-Variable.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />;
}

function External({ href, children, label }) {
  return (
    <a href={href} aria-label={label} target="_blank" rel="noopener noreferrer">
      {children} <span className="out" aria-hidden="true">↗</span>
    </a>
  );
}

function closeOtherEntries({ currentTarget }) {
  if (!currentTarget.open || "name" in currentTarget) return;
  currentTarget.closest(".portfolio").querySelectorAll("details[open]").forEach(entry => {
    if (entry !== currentTarget) entry.open = false;
  });
}

function Disclosure({ id, title, children }) {
  return (
    <details id={id} name="portfolio" onToggle={closeOtherEntries}>
      <summary>
        <span className="summary-title">{title}</span>
        <span className="toggle" aria-hidden="true" />
      </summary>
      <div className="entry">{children}</div>
    </details>
  );
}

function Profile() {
  return (
    <section aria-labelledby="role">
      <h1 id="role">
        <ScrambleTitle name="role" />
      </h1>
      <div className="profile columns">
        <div className="person">
          <img className="right" src="/profile-arrow.svg" alt="" width="26" height="20" />
          <h2><span>Shin Jaehyun</span> <span>신 재현</span></h2>
          <div className="inline-links">
            <External href={links.linkedin}>Linkedin</External>
            <External href={links.github}>Github</External>
          </div>
        </div>
        <div className="specialties">
          <div>
            <h2>Focus</h2>
            <ul>
              <li>Backend Architecture</li>
              <li>Performance Optimization</li>
              <li>Data Integrity</li>
              <li>ML Integration</li>
            </ul>
          </div>
          <div>
            <h2>Core Stack</h2>
            <p>Kotlin, Spring Boot</p>
          </div>
        </div>
        <div className="about">
          <h2>About</h2>
          <p>
            안녕하세요, 백엔드 개발자 신재현입니다. Kotlin·Java와 Spring Boot를 중심으로
            확장성과 유연성이 높은 백엔드 시스템을 구현하고자 합니다. "Launch and iterate."
            라는 말처럼 완벽하지 않더라도 꾸준히 성장하기 위해 노력합니다.
          </p>
          <p>
            백엔드 개발자의 핵심 역량은 완벽주의에 갇히지 않는 것이라고 생각합니다. 처음부터
            완벽한 아키텍처를 설계하기보단 요구사항에 적합한 구조를 먼저 고민하고, 서비스의
            변화에 맞춰 유연하게 개선합니다.
          </p>
        </div>
        <div className="background disclosures">
          {background.map(({ id, title, rows }) => (
            <Disclosure key={id} id={id} title={title}>
              <dl>
                {rows.map(([label, value, note]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}{note && <span>{note}</span>}</dd>
                  </div>
                ))}
              </dl>
            </Disclosure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Work({ item }) {
  return (
    <Disclosure id={item.id} title={item.title}>
      <h4>{item.heading}</h4>
      {item.stack && <p className="stack">{item.stack}</p>}
      <p className="description">{item.description}</p>
      {item.repository ? (
        <External href={item.repository} label={item.title + " GitHub"}>Github</External>
      ) : (
        <div className="inline-links contribution">
          <External href={item.issue}>Issue #3257</External>
          <External href={item.pullRequest}>PR #3265</External>
          <span>Review Pending</span>
        </div>
      )}
    </Disclosure>
  );
}

function SelectedWorks() {
  return (
    <section id="works" aria-labelledby="work-title">
      <h2 id="work-title">
        <ScrambleTitle name="works" onScroll />
      </h2>
      <div className="work-list" style={{ "--works-duration": worksDuration + "ms" }}>
        <h3>Projects</h3>
        <div className="disclosures">
          {projects.map(item => <Work key={item.id} item={item} />)}
        </div>
        <h3>Open Source Contribution</h3>
        <div className="disclosures">
          <Work item={contribution} />
        </div>
      </div>
    </section>
  );
}

function scrollToTop(event) {
  if (!event.detail || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  event.preventDefault();
  if (window.location.hash !== "#top") {
    window.history.pushState(window.history.state, "", "#top");
  }
  document.getElementById("top").focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function Footer() {
  return (
    <footer className="columns">
      <small><span className="copyright">©</span> 2026 Jaehyun Shin, All Rights Reserved</small>
      <address>
        <div>
          <strong>Tel.</strong>
          <a href="tel:+821036735872">+82 10-3673-5872</a>
        </div>
        <div>
          <strong>Email</strong>
          <a href={links.email}>sugowslt@gmail.com</a>
        </div>
      </address>
      <div className="directory">
        <strong>Links</strong>
        <div className="inline-links">
          <External href={links.github}>Github</External>
          <External href={links.linkedin}>Linkedin</External>
        </div>
        <External href="/resume.pdf">Resume</External>
      </div>
      <a className="to-top" href="#top" onClick={scrollToTop}>
        <img src="/scroll-top.svg" alt="" width="24" height="24" /> Scroll Top
      </a>
    </footer>
  );
}

export default function Portfolio() {
  useEffect(() => {
    function followLink() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target instanceof HTMLDetailsElement) {
        target.open = true;
        target.scrollIntoView({ block: "start" });
      }
    }
    followLink();
    window.addEventListener("hashchange", followLink);
    return () => window.removeEventListener("hashchange", followLink);
  }, []);

  return (
    <div className="portfolio" id="top" tabIndex={-1}>
      <SEO
        title="신재현 | 백엔드 개발자 이력서"
        description="Kotlin·Java와 Spring Boot로 결제·정산, 웹훅 전달, 이상거래 탐지 서비스를 구현한 백엔드 개발자 신재현의 이력서입니다."
        socialTitle="신재현 | 백엔드 개발자"
        socialDescription="Kotlin·Java·Spring Boot 프로젝트와 오픈소스 기여"
        url={siteUrl}
      />
      <a className="skip" href="#works">프로젝트 바로가기</a>
      <main>
        <Profile />
        <SelectedWorks />
      </main>
      <Footer />
    </div>
  );
}
