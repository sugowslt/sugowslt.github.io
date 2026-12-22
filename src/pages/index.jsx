import React from "react";
import styled from "styled-components";

import Layout from "components/Resume/Layout";
import SEO from "components/SEO";
import { Introductions } from "components/Resume/Introductions";
import { About } from "components/Resume/about";
import { ProjectList, ProjectEntry } from "components/Resume/ProjectList";
import {
  fraud,
  relay,
  backend,
  projectLinks,
} from "components/Demos/projects";

import { siteUrl } from "../../blog-config";

const SectionWrapper = styled.section`
  width: 100%;
`;

const Title = styled.h2`
  padding: 48px 20px 8px;
  text-align: center;
  font-family: "Space Mono", monospace;
  font-size: var(--type-section);
  font-weight: 700;
  line-height: 1.5;
  text-transform: uppercase;
  color: var(--action);

  @media (max-width: 767px) {
    padding-top: 32px;
  }
`;

const Resume = () => {
  return (
    <Layout>
      <SEO
        title="신재현 | 백엔드 개발자 이력서"
        description="Kotlin·Java와 Spring Boot로 결제·정산, 웹훅 전달, 이상거래 탐지 서비스를 구현한 백엔드 개발자 신재현의 이력서입니다."
        socialTitle="신재현 | 백엔드 개발자"
        socialDescription="Kotlin·Java·Spring Boot 프로젝트와 오픈소스 기여"
        url={siteUrl}
      />
      <About />

      <SectionWrapper id="open-source" aria-labelledby="open-source-title">
        <Title id="open-source-title" aria-label="오픈소스 기여">
          Open Source Contributions
        </Title>
        <Introductions
          title="kotlinx.serialization"
          descriptionWidth={646}
          detailsWidth={583}
          subTitle="Kotlin/JVM | PR 제출 · 리뷰 진행 중"
          homepages={[
            {
              text: "PR #3265",
              link: "https://github.com/Kotlin/kotlinx.serialization/pull/3265",
            },
            {
              text: "Issue #3257",
              link: "https://github.com/Kotlin/kotlinx.serialization/issues/3257",
            },
          ]}
          description={`
            JSON 객체·배열 빌더에서 BigDecimal의 정밀도와 숫자 표현을 보존하는 JVM 전용 오버로드 구현
          `}
          infos={`
            • 수정: JVM의 JSON 객체·배열 빌더에 BigDecimal 오버로드를 추가해 Double 변환 없이 숫자 표현 보존
            • 리뷰 반영: JsonLiteralSerializer를 수정하고 공통·JVM 테스트를 분리. JVM·JS·Wasm·mingwX64의 기존 동작과 JVM 공개 API 변경분 확인
          `}
        />
      </SectionWrapper>

      <ProjectList>
      <ProjectEntry project={relay}>
        <Title id="project-one-title">PROJECT 01</Title>
        <Introductions
          title={relay.name}
          descriptionWidth={660}
          detailsWidth={627}
          subTitle="개인 프로젝트 · 2026 | Kotlin·Spring&nbsp;Boot·PostgreSQL"
          homepages={projectLinks(relay)}
          result="정상 수신처 첫 도착 p95 8.486초 → 1.369초"
          measurement="로컬 비교 실험 · 워커 4개 · 한 수신처 응답 400ms 지연"
          description={`
            외부 시스템에 이벤트를 보내는 웹훅 서비스입니다. 접수와 전송을 분리하고 워커가 수신처를 번갈아 전송 직전에 한 건씩 가져가게 했습니다. 한 곳의 지연 때문에 다른 전송까지 밀리는 시간을 줄였습니다.
          `}
          infos={`
            • 동시성: PostgreSQL의 FOR\u00a0UPDATE SKIP\u00a0LOCKED로 워커마다 다른 작업을 가져오고, lease\u00a0token으로 중단된 워커의 뒤늦은 결과를 차단
            • 전송: Idempotency-Key로 중복 접수를 막고, 재전송이 필요하면 같은 전송 ID를 사용. HMAC-SHA256 서명과 콜백 URL 검증 적용
            • 실험: 일괄 선점과 수신처를 번갈아 한 건씩 가져오는 방식을 비교. 8개 조건에서 총 4,800건을 전달하고 접수부터 정상 수신처의 첫 HTTP 요청 도착까지 측정
            • 비용: 워커 4개·400ms 지연 조건에서 성공 건당 DB 선점 쿼리 **0.078회 → 1.033회**. 다른 수신처에 지연을 주지 않은 조건에서는 정상 수신처의 p95가 818ms에서 897ms로 증가
          `}
        />
      </ProjectEntry>

      <ProjectEntry project={backend}>
        <Title id="project-two-title">PROJECT 02</Title>
        <Introductions
          title={backend.name}
          detailsWidth={627}
          subTitle="개인 프로젝트 · 2026 | Kotlin·Spring&nbsp;Boot·Kafka"
          homepages={projectLinks(backend)}
          result="최종 취소 알림 2회 수신 · 1회 반영"
          measurement="결제 H2 · Kafka · 정산 MySQL | 1만 원 합성 결제를 3,000원과 7,000원으로 나눠 취소"
          description={`
            결제 승인·취소, 비동기 정산, 장애 관측을 다룬 백엔드 프로젝트입니다. 결제와 정산을 Kafka로 연결해 실패 건만 다시 처리할 수 있게 했습니다. 장애 감지는 별도 환경에서 검증했습니다.
          `}
          infos={`
            • 결제: Idempotency-Key로 같은 요청의 재시도를 구분하고 DB\u00a0행\u00a0잠금으로 서로 다른 승인·취소 요청을 순서대로 처리
            • 정산: 승인일 정산 내역은 유지하고 부분 취소로 생긴 차감액은 취소일 조정 내역에 별도로 기록
            • 복구: MySQL 저장에 실패한 내역을 Kafka DLT에 보관하고 누락된 취소만 다시 반영하는 과정 검증
            • 관측: 일반 요청과 실험 요청을 분리해 Prometheus와 Grafana에서 응답 지연(p95)·오류 경보와 복구 확인
          `}
        />
      </ProjectEntry>

      <ProjectEntry project={fraud}>
        <Title id="project-three-title">PROJECT 03</Title>
        <Introductions
          title={fraud.name}
          descriptionWidth={660}
          detailsWidth={627}
          subTitle="개인 프로젝트 · 진행 중 | Kotlin·Spring&nbsp;Boot·Python"
          homepages={projectLinks(fraud)}
          result="이력과 다른 응답은 저장 0건 · 정정·재요청 뒤 1건"
          measurement="로컬 HGB·H2 · 3만 원 합성 이체의 추론 응답만 변경"
          description={`
            검토할 계좌이체를 골라내는 시스템입니다. Python 모델이 점수를 계산하고 Kotlin API가 거래 이력과 모델 응답을 대조해 불일치한 판정은 저장하지 않습니다.
          `}
          infos={`
            • 이력 대조: 이체 당일을 제외한 거래를 조회하고, Kotlin에서 독립 대조하는 모델 특징을 36개 중 **2개에서 16개**로 확대
            • 실제 추론: 90일 이체 이력과 표시값은 4건으로 유지하고 HGB 응답의 계산용 특징값만 5건에 해당하도록 바꿔 저장 거부 확인. 정정 후 1건 저장, 같은 키로 재요청 시 모델 재호출 없이 기존 판정 반환
            • 별도 검증: 특징값을 바꾼 모의 응답 14종도 모두 거부해 저장 0건. 카드용 TabM 평가는 이체 검증과 별개
          `}
        />
      </ProjectEntry>
      </ProjectList>

      <SectionWrapper aria-labelledby="experience-title">
        <Title id="experience-title" aria-label="학력 및 수상내역">
          Experience
        </Title>
        <Introductions
          title="원광대학교 컴퓨터·소프트웨어 공학과"
          compact
          subTitle="2027.02 졸업 예정"
        />
        <Introductions
          title="교내 AI 활용 경진대회"
          compact
          mobileTop={12}
          subTitle="원광대학교 | 금상"
        />
      </SectionWrapper>
    </Layout>
  );
};

export default Resume;
