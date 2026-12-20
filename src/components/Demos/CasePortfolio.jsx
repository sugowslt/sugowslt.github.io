import React from "react";
import { Link } from "gatsby";
import { FiArrowLeft, FiArrowRight, FiGithub } from "react-icons/fi";
import { Cover } from "../Resume/ProjectList/Preview";
import Layout from "components/Resume/Layout";
import SEO from "components/SEO";
import { siteUrl } from "../../../blog-config";
import { relay, backend, fraud } from "./projects";
import "./demos.css";
import "./forced-colors.css";
import "./case-portfolio.css";
import "./workbench-polish.css";
import CaseNarrative from "./CaseNarrative";
import { ProductOverview, productStories } from "./ProductOverview";
import "./product-overview.css";
import "./case-controls.css";
import "./case-detail.css";

const cases = [relay, backend, fraud];
let pointerDestination;

function rememberNavigation(event) {
  if (!event.metaKey && !event.ctrlKey && !event.shiftKey) {
    pointerDestination = event.detail ? event.currentTarget.pathname : null;
  }
}

export default function CasePortfolio({
  project,
  stack,
  primaryDemo,
  className = "",
  children,
}) {
  const story = productStories[project.anchor];
  const banner = React.useRef(null);
  React.useEffect(() => {
    const fromPointer = pointerDestination === window.location.pathname;
    pointerDestination = null;
    if (!fromPointer || !banner.current?.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    banner.current.animate([{ opacity: .6, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }],
      { duration: 200, easing: getComputedStyle(banner.current).getPropertyValue("--bench-ease").trim() });
  }, [project]);
  const index = cases.indexOf(project);
  const previous = cases[(index + cases.length - 1) % cases.length];
  const next = cases[(index + 1) % cases.length];

  return (
    <Layout compact>
      <SEO
        title={project.name + " | 포트폴리오"}
        description={story.lead}
        url={new URL(project.route, siteUrl).href}
      />
      <div data-project={project.anchor} className={"demo case-portfolio " + className}>
        <header className="case-masthead">
          <a className="case-back" href={"/#" + project.anchor}>
            <FiArrowLeft aria-hidden="true" /> 프로젝트 목록
          </a>
          <nav aria-label="프로젝트 전환">
            {cases.map((item) => (
              <Link
                key={item.anchor}
                to={item.route}
                onClick={rememberNavigation}
                aria-current={item.anchor === project.anchor ? "page" : undefined}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </header>

        <div className="case-banner" ref={banner}>
          <Cover id={project.anchor} />
          <div>
            <h1>{project.name}</h1>
            <p>{story.purpose}</p>
            <div className="case-meta">
              <span>{stack}</span>
              <a href={project.repository} aria-label={project.name + " GitHub"}>
                <FiGithub aria-hidden="true" /> GitHub
              </a>
            </div>
          </div>
        </div>
        <div
          className="case-workbench"
          id="case-demo"
          role="group"
          aria-label={project.name + " 기본 시연"}
          tabIndex={-1}
        >
          {primaryDemo}
        </div>

        <CaseNarrative project={project}>
          <ProductOverview anchor={project.anchor} />
        </CaseNarrative>
        <section className="case-design" id="case-extras" aria-labelledby="case-extras-title">
          <h2 className="case-appendix-label" id="case-extras-title">{story.evidence}</h2>
          {children}
        </section>
        <nav className="case-pager" aria-label="다른 프로젝트">
          <Link to={previous.route} onClick={rememberNavigation} rel="prev"><FiArrowLeft aria-hidden="true" /> {previous.name}</Link>
          <Link to={next.route} onClick={rememberNavigation} rel="next">{next.name} <FiArrowRight aria-hidden="true" /></Link>
        </nav>
      </div>
    </Layout>
  );
}
