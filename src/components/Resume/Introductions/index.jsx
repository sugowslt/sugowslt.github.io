import React from "react";

import styled from "styled-components";
import { Infos } from "../Infos";

const Wrapper = styled.article`
  width: 100%;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: ${({ $compact }) => ($compact ? "24px 20px 12px" : "12px 20px 8px")};
  text-align: center;

  @media (max-width: 767px) {
    align-items: flex-start;
    padding-top: ${({ $mobileTop }) => $mobileTop}px;
    text-align: left;
  }
`;

const TitleWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  max-width: 100%;

  @media (max-width: 767px) {
    align-items: flex-start;
  }
`;

const Title = styled.h3`
  font-size: ${({ $compact }) => ($compact ? "1.75rem" : "var(--type-title)")};
  font-weight: ${({ $compact }) => ($compact ? 600 : 700)};
  line-height: var(--type-title-line);
  letter-spacing: -0.02em;
  word-break: keep-all;
  overflow-wrap: anywhere;

  @media (max-width: 767px) {
    font-size: ${({ $compact }) => ($compact ? "1rem" : "var(--type-title)")};
  }
`;

const SubTitle = styled.p`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 4px 8px;
  max-width: 100%;
  overflow-wrap: anywhere;
  font-size: ${({ $compact }) => ($compact ? "0.875rem" : "var(--type-meta)")};
  font-weight: 400;
  line-height: 1.5;
  color: var(--sub);

  & > span + span {
    border-left: 1px solid #c6c6d1;
    padding-left: 8px;
  }

  @media (max-width: 767px) {
    justify-content: flex-start;
    font-size: var(--type-meta);
  }
  @media (max-width: 359px) {
    & > span + span {
      border: 0;
      padding: 0;
    }
  }
`;

const ExtraWrapper = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;

  @media (max-width: 767px) {
    justify-content: flex-start;
  }
`;

const HomepageLinkText = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--control-height);
  padding: 8px 16px;
  border-radius: var(--control-radius);
  background: var(--tint);
  color: var(--action);
  font-weight: 700;
  font-size: .875rem;
  line-height: 1.5;
  text-decoration: none;

  &[href^="/"] {
    background: var(--action);
    color: white;
  }
  @media (hover: hover) and (pointer: fine) {
    &:hover { background: #dfddff; }
    &[href^="/"]:hover { background: var(--action-hover); }
  }
  @media (prefers-reduced-motion: no-preference) {
    transition: transform 160ms var(--bench-ease), background-color 140ms ease;
    &:active:not(:focus-visible) { transform: scale(.97); }
  }
`;

const Description = styled.p`
  width: ${({ $width }) => $width}px;
  max-width: 100%;
  line-height: var(--type-body-line);
  text-wrap: pretty;
  font-size: var(--type-lead);
  font-weight: 550;
  word-break: keep-all;
  overflow-wrap: anywhere;
`;

const Result = styled.div`
  width: min(100%, 627px);
  padding: 8px 0;
  border-block: 1px solid var(--line);
  line-height: 1.5;
  letter-spacing: 0;
  word-break: keep-all;
  overflow-wrap: anywhere;
  strong {
    display: block;
    color: var(--ink);
    font-size: 1rem;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-wrap: balance;
  }
  p {
    margin-top: 4px;
    color: var(--sub);
    font-size: var(--type-meta);
    text-wrap: pretty;
  }
`;

/**
 * @param title {string}
 * @param subTitle {string}
 * @param homepage {{text: string, link: string} | undefined}
 * @param homepages {{text: string, link: string}[] | undefined}
 * @param description {string | undefined}
 * @param infos {string | undefined}
 * @returns {JSX.Element}
 */
export const Introductions = ({
  title,
  subTitle,
  homepage,
  homepages,
  description,
  result,
  measurement,
  infos,
  compact = false,
  mobileTop = 16,
  descriptionWidth = 660,
  detailsWidth = 627,
}) => {
  const homepageLinks = homepages || (homepage ? [homepage] : []);

  return (
    <Wrapper>
      <Header $compact={compact} $mobileTop={mobileTop}>
        <TitleWrapper>
          <Title $compact={compact}>{title}</Title>
          {subTitle && (
            <SubTitle $compact={compact}>
              {subTitle.split("|").map((part) => (
                <span key={part.trim()}>
                  {part
                    .trim()
                    .split("·")
                    .map((segment, index) => (
                      <React.Fragment key={index}>
                        {index > 0 && (
                          <>
                            ·<wbr />
                          </>
                        )}
                        {segment}
                      </React.Fragment>
                    ))}
                </span>
              ))}
            </SubTitle>
          )}
        </TitleWrapper>
        {description && (
          <Description $width={descriptionWidth}>{description}</Description>
        )}
        {result && (
          <Result>
            <strong>{result}</strong>
            <p>{measurement}</p>
          </Result>
        )}
        {homepageLinks.length > 0 && (
          <ExtraWrapper>
            {homepageLinks.map((item) => (
              <HomepageLinkText
                key={item.link}
                href={item.link}
                aria-label={title + " " + item.text}
                target={item.link.startsWith("/") ? undefined : "_blank"}
                rel={item.link.startsWith("/") ? undefined : "noreferrer"}
              >
                {item.text}
              </HomepageLinkText>
            ))}
          </ExtraWrapper>
        )}
      </Header>
      {infos && <Infos text={infos} width={detailsWidth} />}
    </Wrapper>
  );
};
