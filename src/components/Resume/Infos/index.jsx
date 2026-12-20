import React from "react";

import styled from "styled-components";

const Wrapper = styled.dl`
  width: 100%;
  max-width: ${({ $width }) => $width}px;
  margin: 8px auto 0;
  padding: 12px 0;

  @media (max-width: 767px) {
    margin-top: 0;
  }
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  align-items: start;
  column-gap: 16px;
  padding: 8px 20px;
  font-size: 0.875rem;
  line-height: var(--type-body-line);
  word-break: keep-all;
  overflow-wrap: anywhere;
  text-wrap: pretty;
  letter-spacing: 0;

  @media (max-width: 767px) {
    column-gap: 8px;
  }
`;

const Label = styled.dt`
  font-weight: 600;
  color: var(--sub);
`;

const Text = styled.dd`
  min-width: 0;
  font-weight: 400;
  color: #373742;
  hyphens: none;
  strong {
    font-weight: 720;
    color: var(--ink);
  }
`;

/**
 *
 * @param text {string}
 * @returns {JSX.Element}
 * @constructor
 */
export const Infos = ({ text, width = 627 }) => {
  const rows = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^•\s*([^:]+):\s*(.*)$/);
      return match
        ? { label: match[1], content: match[2] }
        : { label: "내용", content: line };
    });

  return (
    <Wrapper $width={width}>
      {rows.map(({ label, content }) => (
        <Row key={`${label}-${content}`}>
          <Label>{label}</Label>
          <Text>
            {content
              .split(/\*\*(.+?)\*\*/)
              .map((part, index) =>
                index % 2 ? (
                  <strong key={index}>{part.replace(/ /g, "\u00a0")}</strong>
                ) : (
                  part
                )
              )}
          </Text>
        </Row>
      ))}
    </Wrapper>
  );
};
