import React, { useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import { Choice } from "components/Demos";
import CasePortfolio from "components/Demos/CasePortfolio";
import SelectionRail from "components/Demos/SelectionRail";
import RoundpostLab from "components/Demos/RoundpostLab";
import VerificationReplay from "components/Demos/VerificationReplay";
import { relay } from "components/Demos/projects";
import {
  axisSeconds,
  architecture, comparisons, perSuccess, seconds, successCount,
} from "components/Demos/roundpost-data";
import "components/Demos/roundpost.css";
import { usePreviewStep } from "components/Demos/preview-state";

const benchmark = relay.repository + "/blob/main/docs/recipient-isolation.md";
const contract = relay.repository + "/blob/main/docs/adr/0002-at-least-once-delivery.md";

function Measurement() {
  const [workerIndex, setWorkers] = useState(1);
  const [condition, setCondition] = usePreviewStep(relay);
  const workerCount = workerIndex ? 4 : 2;
  const response = condition ? "fast" : "slow";
  const [before, after] = comparisons[workerCount][response];
  const maxSeconds = axisSeconds(response);
  const delta = before[0] - after[0];
  return (
    <section className="rp-measured" aria-labelledby="rp-compare">
      <div className="primary-replay-head">
        <h2 id="rp-compare">정상 수신처 B의 대기시간</h2>
      </div>
      <p className="primary-replay-lead">이벤트 접수부터 B가 첫 HTTP 요청을 받기까지 걸린 시간입니다. p95는 조건별 200건 중 95%가 도착한 시점입니다.</p>
      <div className="rp-condition-tabs">
        <Choice variant="topics" label="실측 수신처 A 응답" options={["A 400ms 지연", "A 즉시 응답"]} selected={condition} onChange={setCondition} />
        <Choice variant="topics" label="실측 워커 수" options={["워커 2개", "워커 4개"]} selected={workerIndex} onChange={setWorkers} />
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className="rp-compare-label"><span>순환 선점 시 B의 p95</span> <strong className={delta < 0 ? "rp-slower" : undefined}>{seconds(Math.abs(delta))}초 {delta > 0 ? "단축" : "증가"}</strong></p>
        <div className="rp-bars" key={response}>
          {[before, after].map(([ms], index) => (
            <div className="rp-bar-row" key={index}>
              <p>
                <span>{index ? "한 건씩 순환 선점" : "기존 일괄 선점"}</span>
                <strong>{seconds(ms)}초</strong>
              </p>
              <div className="rp-bar-track" aria-hidden="true">
                <span className={index ? "rp-bar-new" : undefined} style={{ transform: "scaleX(" + ms / (maxSeconds * 1000) + ")" }} />
              </div>
            </div>
          ))}
        </div>
        <div className="rp-scale" aria-hidden="true"><span>0초</span><span>{maxSeconds}초</span></div>
        <p className="rp-result-cost">
          <span>성공 건당 DB 선점 쿼리</span>
          <strong>{perSuccess(before[1])}회 → {perSuccess(after[1])}회</strong>
        </p>
        <p className="rp-note">A와 B 합계 {successCount}건 성공 · 선점 쿼리 {before[1]}회 → {after[1]}회</p>
      </div>
      <details className="rp-disclosure">
        <summary>p95 측정 조건과 표본</summary>
        <p>2026년 12월 11일 로컬 PostgreSQL 17에서 8개 조건을 각각 5회 실행했습니다. 회차마다 A 80건의 접수를 시작하고 1.25초 뒤부터 B 40건을 100ms 간격으로 접수했습니다.</p>
        <p>B의 대기시간 200개를 짧은 순서로 정렬해 190번째 값을 p95로 썼습니다. 재시도는 중복 집계하지 않았고 A와 B를 합쳐 4,800건 모두 전송에 성공했습니다.</p>
        <div className="rp-source-links">
          <a href={benchmark + "#24워커-실측-결과"}>조건별 실측 원본<FiArrowUpRight aria-hidden="true" /></a>
        </div>
      </details>
    </section>
  );
}

function Troubleshooting() {
  return (
    <section className="rp-section rp-simulation" id="troubleshooting" tabIndex={-1} aria-labelledby="rp-trouble">
      <div className="rp-introduction">
        <h2 id="rp-trouble">전송 순서 모의 시연</h2>
        <p>지연 비교에서는 워커 1~2개로 A와 B에 한 건씩 보냅니다. 위 실험과는 전송 건수와 워커 수가 다릅니다.</p>
      </div>
      <RoundpostLab />
    </section>
  );
}

function Architecture() {
  const [active, setActive] = useState(0);
  const item = architecture[active];
  return (
    <section className="rp-section rp-split" id="architecture" tabIndex={-1} aria-labelledby="rp-architecture">
      <div className="rp-introduction">
        <h2 id="rp-architecture">접수 키와 전송 ID의 역할</h2>
        <p>API는 <strong>Idempotency-Key</strong>로 중복 접수를 막습니다. 이미 보낸 HTTP 요청은 취소할 수 없습니다. 수신처가 중복을 구분할 수 있도록 재시도 때도 같은 전송 ID를 보냅니다.</p>
      </div>
      <div className="rp-implementation">
        <SelectionRail className="rp-topics" role="group" aria-label="구현 단계" selected={active} variant="topics">
          {architecture.map(({ title }, i) => (
            <button
              key={title} type="button" aria-pressed={active === i} aria-controls="rp-stage-detail"
              onClick={() => setActive(i)}
            >
              {title}
            </button>
          ))}
        </SelectionRail>
        <div id="rp-stage-detail" aria-live="polite" aria-atomic="true">
          <h3>{item.technology}</h3>
          <p>{item.detail}</p>
        </div>
      </div>
    </section>
  );
}

function Evidence() {
  return (
    <section className="rp-section" id="verification" tabIndex={-1} aria-labelledby="rp-verification">
      <div className="rp-introduction">
        <h2 id="rp-verification">같은 전송 ID로 두 번 도착해도 성공 기록은 한 건</h2>
        <p>누락을 피하려고 전송 결과가 불확실하면 다시 보냅니다(<strong>at-least-once</strong>). 워커를 전송 전과 도착 후에 각각 멈춰 HTTP 도착 횟수와 DB 성공 기록을 비교했습니다.</p>
      </div>
      <dl className="rp-proof">
        <div>
          <dt>전송 전 만료 · 로컬 WireMock</dt>
          <dd>전송 직전에 남은 시간을 확인하자 같은 ID의 수신이 2회에서 1회로 줄었습니다. 선점 시간 30초 중 28.75초가 지났다면 HTTP 제한은 기본 5초 대신 남은 1.25초입니다.</dd>
        </div>
        <div>
          <dt>전송 후 교대 · 로컬 PostgreSQL 17.12</dt>
          <dd>첫 워커가 503을 기록하기 전에 작업을 넘겼습니다. 같은 ID가 두 번 도착했지만 새 워커의 204만 기록됐고 이전 토큰의 503은 거절됐습니다.</dd>
        </div>
      </dl>
      <details className="rp-disclosure">
        <summary>테스트별 조건과 결과 보기</summary>
        <VerificationReplay project={relay} />
      </details>
      <div className="rp-source-links" aria-label="코드와 실험 근거">
        <a href={relay.repository + "/blob/3ac2c59bded011c30cee635d7f1736e3b507114a/docs/claim-policy-comparison.md"}>선점 방식별 측정값과 실행계획<FiArrowUpRight aria-hidden="true" /></a>
        <a href={contract}>전송·복구 설계<FiArrowUpRight aria-hidden="true" /></a>
        <a href={relay.repository + "/blob/3ac2c59bded011c30cee635d7f1736e3b507114a/demo/recipient-isolation-results.test.mjs"}>대기시간 집계 테스트<FiArrowUpRight aria-hidden="true" /></a>
        <a href={relay.repository + "/actions/runs/50852296373"}>집계·전송 테스트 CI<FiArrowUpRight aria-hidden="true" /></a>
      </div>
    </section>
  );
}

export default function Roundpost() {
  return (
    <CasePortfolio
      project={relay}
      className="roundpost"
      stack="Kotlin · Spring Boot · PostgreSQL"
      primaryDemo={<Measurement />}
    >
      <Troubleshooting />
      <details className="case-legacy">
        <summary>중복 접수와 중복 전송 처리 방식</summary>
        <Architecture />
      </details>
      <Evidence />
    </CasePortfolio>
  );
}
