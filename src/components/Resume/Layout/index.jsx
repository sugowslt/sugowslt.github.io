import React from "react";
import styled, { createGlobalStyle } from "styled-components";
import { Helmet } from "react-helmet";
import reset from "styled-reset";

const ResumeStyles = createGlobalStyle`
  ${reset}

  @font-face {
    font-family: "SUIT";
    font-style: normal;
    font-weight: 100 900;
    font-display: swap;
    src: url("/fonts/SUIT-Variable.woff2") format("woff2");
  }

  @font-face {
    font-family: "Space Mono";
    font-style: normal;
    font-weight: 400;
    font-display: swap;
    src: url("/fonts/SpaceMono-Regular.ttf") format("truetype");
  }

  @font-face {
    font-family: "Space Mono";
    font-style: normal;
    font-weight: 700;
    font-display: swap;
    src: url("/fonts/SpaceMono-Bold.ttf") format("truetype");
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  :root {
    --action: #4332b0;
    --action-hover: #372994;
    --control-height: 44px;
    --control-radius: 8px;
    --bench-ease: cubic-bezier(.23, 1, .32, 1);
    --ink: #15151b;
    --sub: #545462;
    --line: #dcdce4;
    --violet: #5249f4;
    --tint: #eeeeff;
    --link: #392fbb;
    --gutter: 20px;
    --type-title: 2.5rem;
    --type-section: 1rem;
    --type-lead: 1rem;
    --type-body: 0.9375rem;
    --type-meta: 0.8125rem;
    --type-result: 1.625rem;
    --type-title-line: 1.5;
    --type-body-line: 1.5;
  }

  @media (max-width: 767px) {
    :root {
      --type-title: 1.75rem;
      --type-section: 0.8125rem;
      --type-lead: 0.875rem;
      --type-body: 0.875rem;
      --type-meta: 0.75rem;
      --type-result: 1.375rem;
    }
  }

  .keep-unit {
    display:inline-block;
    max-width:100%;
    overflow-wrap:anywhere;
  }

  html {
    color-scheme: light;
  }

  body {
    margin: 0;
    background: #fcfcfc;
    color: #000;
    font-family: "SUIT", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  :is(a, button, summary, input):focus-visible {
    outline: 2px solid var(--violet);
    outline-offset: 3px;
  }

  ::selection {
    background: rgba(73, 122, 244, 0.2);
  }
`;

const Main = styled.main`
  width: 100%;
  padding-bottom: ${({ $compact }) => ($compact ? 0 : 100)}px;
  letter-spacing: -0.02em;

  @media (max-width: 767px) {
    padding-bottom: ${({ $compact }) => ($compact ? 0 : 60)}px;
  }
`;

const ResumeLayout = ({ children, compact = false }) => (
  <>
    <Helmet htmlAttributes={{ lang: "ko" }}>
      <link
        rel="preload"
        href="/fonts/SUIT-Variable.woff2"
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />
    </Helmet>
    <ResumeStyles />
    <Main $compact={compact}>{children}</Main>
  </>
);

export default ResumeLayout;
