import React, { useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import { backend, fraud, relay } from "./projects";
import SelectionRail from "./SelectionRail";

const examples = {
  [backend.anchor]: {
    topic: "취소와 재전송",
    heading: "승인 기록은 그대로, 취소는 별도 반영",
    setup:
      "결제 API(H2)와 정산 서비스(MySQL)를 Kafka로 연결했습니다. 최종 취소 웹훅을 두 번 보낸 뒤 정산 이벤트도 한 번 더 발행했습니다.",
    labels: ["승인 정산", "취소 조정", "합계"],
    states: [
      [
        "10,000원 승인",
        ["9,700원", "0원", "9,700원"],
        "승인 원금 10,000원에서 수수료 3%를 뺀 금액을 기록했습니다.",
      ],
      [
        "3,000원 부분 취소",
        ["9,700원", "−2,910원", "6,790원"],
        "승인 기록은 바꾸지 않고 취소 조정 한 건을 남겼습니다.",
      ],
      [
        "7,000원 최종 취소",
        ["9,700원", "−2,910원 / −6,790원", "0원"],
        "최종 취소 웹훅을 받으면 결제 상태와 정산 이벤트를 한 트랜잭션에 기록합니다.",
      ],
      [
        "같은 이벤트 재처리",
        ["9,700원", "−2,910원 / −6,790원", "0원"],
        "같은 이벤트가 다시 들어와도 취소 조정은 두 건 그대로였습니다.",
      ],
    ],
    proof:
      "취소 이벤트 3건을 소비해 조정 2건을 기록했습니다. 실패 토픽(DLT)과 결제·정산 대사 차이는 모두 0건이었습니다. 장부 저장 직후 소비자가 중단되는 상황은 재현하지 않았습니다.",
    decision: [
      [
        "결제 API에서 서로 다른 취소가 겹치면",
        "별도 H2 테스트에서 10,000원 결제에 6,000원과 5,000원 취소를 동시에 요청했습니다. 결제 행을 잠가 잔액을 확인한 결과, 하나만 성공하고 해당 취소의 조정 한 건만 남았습니다.",
      ],
    ],
  },
  [relay.anchor]: {
    topic: "응답 시간 제한",
    heading: "응답 본문을 읽는 시간도 요청 제한에 포함합니다",
    setup:
      "응답 헤더만 먼저 보내는 로컬 수신처로 전송을 검증했습니다.",
    labels: ["응답 헤더", "응답 본문", "워커 처리"],
    states: [
      [
        "수정 전",
        ["도착", "대기 중", "설정 시간 초과 가능"],
        "헤더가 도착한 뒤에는 본문을 읽는 시간이 전체 요청의 제한 시간에 포함되지 않았습니다.",
      ],
      [
        "수정 후",
        ["도착", "시간 제한 적용", "재시도 가능"],
        "본문을 읽는 시간까지 제한합니다. 제때 끝나지 않으면 전송 실패로 기록하고 재시도 정책을 따릅니다.",
      ],
    ],
    proof:
      "응답 시간 제한을 수정한 당시 테스트 84개가 통과했습니다. PostgreSQL에서 전달 요약과 시도 이력이 같은 시점의 상태를 읽는 것도 확인했습니다.",
  },
  [fraud.anchor]: {
    topic: "모델 응답 확인",
    heading: "설정이 맞는 모델의 판정만 저장합니다",
    setup:
      "공개 계좌이체 모델을 Kotlin 서버와 메모리 DB에 연결해 확인했습니다.",
    labels: ["새 판정", "기존 판정", "저장 결과"],
    states: [
      [
        "정상 설정",
        ["허용", "조회 가능", "새 판정 저장"],
        "모델 버전·입력 형식·기준값이 설정과 일치하면 판정을 저장합니다.",
      ],
      [
        "모델 응답 불일치",
        ["거절", "조회 가능", "추가 기록 없음"],
        "모델이 설정과 다른 버전이나 기준값을 반환하면 새 결과를 저장하지 않습니다.",
      ],
      [
        "설정 복구 후 재시도",
        ["허용", "조회 가능", "새 판정 한 건"],
        "설정을 복구하면 거절됐던 요청을 같은 키로 다시 처리할 수 있습니다.",
      ],
    ],
    proof:
      "모델 설정을 검증할 때 공개 이체 모델 연동 검사 65개가 통과했습니다. 카드 모델이나 탐지 정확도는 새로 측정하지 않았습니다.",
  },
};

const additionalExamples = {
  [backend.anchor]: {
    topic: "중단 뒤 정산 대사",
    heading: "정산 모니터를 재시작하면 중단 기간도 대사합니다",
    setup:
      "로컬 테스트에서 12월 10일을 마지막으로 대사를 멈췄다가 13일에 모니터를 다시 실행했습니다.",
    labels: ["추가 확인일", "누락된 취소", "대사 결과"],
    states: [
      [
        "13일에 재시작",
        ["12월 11일", "1건", "누락 발견"],
        "기존 확인 범위인 12~13일에 11일을 추가해 빠진 취소 조정 한 건을 찾았습니다.",
      ],
      [
        "장부 반영 뒤 다시 확인",
        ["12월 11일", "0건", "장부 일치"],
        "취소 조정이 장부에 들어온 뒤 다시 대조하면 누락 상태가 해소됩니다.",
      ],
    ],
    proof:
      "자동 대사는 한 번에 최대 32개 날짜를 확인합니다. 누락을 찾아도 이벤트를 자동으로 다시 보내지는 않습니다.",
  },
  [relay.anchor]: {
    topic: "요청 접수 검증",
    heading: "한 요청에서 JSON 문서 하나만 받습니다",
    setup:
      "웹훅 이벤트 접수 API의 입력 검증 사례입니다.",
    labels: ["요청 본문", "접수", "이벤트 기록"],
    states: [
      [
        "JSON 한 건",
        ["문서 1개", "허용", "저장 대상"],
        "유효한 JSON은 공백과 한글을 포함한 원문을 유지한 채 전달 대기열에 넣습니다.",
      ],
      [
        "두 문서가 이어진 경우",
        ["문서 2개", "400", "저장하지 않음"],
        "첫 문서만 유효해도 요청 전체가 하나의 JSON 문서가 아니면 거절합니다.",
      ],
    ],
    proof:
      "MockMvc에서 잘못된 본문은 400·저장 0건, 같은 키의 정상 재요청은 202였습니다. Docker를 제외한 회귀 테스트 58개가 통과했습니다.",
  },
  [fraud.anchor]: {
    topic: "실행 전 설정 검증",
    heading: "잘못된 경보 기준은 서비스 시작 전에 확인",
    setup:
      "로컬 실행 명령에 전달한 이체 경보 기준을 확인하는 예시입니다.",
    labels: ["경보 기준", "시작 전 검사", "모델·서버 시작"],
    states: [
      [
        "유효한 기준",
        ["0.4", "통과", "다음 단계 진행"],
        "0~1 범위의 유한값이면 입력한 기준을 Spring에 전달합니다.",
      ],
      [
        "범위를 벗어난 기준",
        ["1.2", "거절", "시작하지 않음"],
        "허용 범위 밖의 값은 모델이나 서버를 띄우기 전에 알립니다.",
      ],
    ],
    proof: "실행 설정을 검사한 결과입니다. 모델의 탐지 정확도와는 별개입니다.",
  },
};

const designCases = {
  [backend.anchor]: {
    topic: "조회 결과 누락",
    heading: "거래 내역을 일부만 받으면 정산 대사를 보류합니다",
    setup:
      "결제·정산 조회 API를 모의 서버로 대체하고 부분 취소 한 건이 정산에 반영되지 않은 상황을 재현했습니다.",
    decision: [
      [
        "어떤 실패를 막았나",
        "정산 쪽을 덜 읽으면 이미 반영된 건이 누락으로 보입니다. 결제 쪽을 덜 읽으면 추적해야 할 누락이 목록에서 사라질 수 있습니다.",
      ],
      [
        "어디서 막았나",
        "HTTP 206은 집계하지 않습니다. HTTP 200이어도 같은 날짜의 건수가 줄거나 같은 건수에서 ID 목록의 해시가 달라지면 집계를 보류합니다.",
      ],
      [
        "무엇을 감수했나",
        "새 집계가 늦어져도 직전 집계와 미해결 날짜를 유지합니다. 첫 조회에서 빠진 거래나 일부가 빠지고도 전체 건수가 늘어난 경우는 잡지 못합니다.",
      ],
    ],
    labels: ["조회 결과", "정산 누락", "모니터 상태"],
    states: [
      [
        "누락 발견",
        ["전체 응답", "1건", "비교 완료"],
        "결제 내역에서 확인한 취소 1건이 정산 내역에는 없어 추적을 시작합니다.",
      ],
      [
        "부분 응답",
        ["HTTP 206", "1건 유지", "수집 실패"],
        "이전에는 누락 0건으로 보였습니다. 수정 뒤에는 실패한 회차의 직전 집계를 유지합니다. 재시작 직후 집계는 초기화되지만 같은 날짜를 다시 대사합니다.",
      ],
      [
        "정산 반영 후 재조회",
        ["전체 응답", "0건", "일치 1건"],
        "결제 내역과 정산 내역의 취소 ID와 금액이 일치하면 추적을 끝냅니다.",
      ],
    ],
    proof:
      "같은 건수에서 ID 하나만 교체하면 재시작 후에도 수집 실패로 처리했습니다. 순서만 뒤바뀐 응답은 통과했습니다. 모니터는 조회만 하며 이벤트를 재발행하지 않습니다.",
  },
  [relay.anchor]: {
    topic: "워커 선점 만료",
    heading: "선점이 만료된 워커는 전송하지 않습니다",
    setup:
      "같은 전달 ID를 이전 워커와 새 워커에 나눠 주고 선점 만료를 재현했습니다. 수신 건수는 로컬 WireMock에서 확인했습니다.",
    decision: [
      [
        "어떤 실패를 막았나",
        "lease token을 확인하면 이전 워커의 결과가 처리 상태를 덮는 건 막을 수 있지만, 수신처에 이미 보낸 HTTP 요청은 되돌릴 수 없습니다.",
      ],
      [
        "어디서 막았나",
        "요청을 보내기 직전에 남은 선점 시간을 검사합니다. 권한이 끝났으면 전송과 시도 기록을 건너뛰고, 남았으면 설정 시간과 남은 시간 중 짧은 값만 기다립니다.",
      ],
      [
        "무엇을 감수했나",
        "선점 시간을 늘리면 다른 워커가 중단된 작업을 늦게 넘겨받습니다. 이미 보낸 요청은 수신처에서 중복 처리를 막아야 합니다.",
      ],
    ],
    labels: ["남은 선점 시간", "요청 제한", "이전 워커"],
    states: [
      [
        "만료 직전",
        ["1.25초", "5초 → 1.25초", "전송 가능"],
        "30초 선점 중 28.75초를 썼다면 HTTP 응답을 기다리는 시간도 남은 1.25초를 넘기지 않도록 설정합니다.",
      ],
      [
        "기존 권한 만료",
        ["0초", "요청 없음", "시도 기록 없음"],
        "주소 확인 중 만료된 경우에도 요청을 보내거나 실제로 하지 않은 시도를 남기지 않았습니다.",
      ],
      [
        "새 워커가 선점",
        ["새 lease", "최대 5초", "전송하지 않음"],
        "같은 전달 ID를 새 토큰으로 처리했을 때 로컬 수신 횟수가 수정 전 2건에서 1건으로 줄었습니다.",
      ],
    ],
    proof:
      "Docker·PostgreSQL을 제외한 테스트 62개 통과. 수신 2→1은 선점 교대를 재현한 로컬 사례이며, 정확히 한 번 전달을 보장하지는 않습니다.",
  },
  [fraud.anchor]: {
    topic: "거래 이력 대조",
    heading: "최근 거래가 빠진 입력은 모델에 넘기지 않습니다",
    setup:
      "공개 계좌이체 모델을 로컬 Python 추론 API에 연결하고 합성 이체를 입력했습니다.",
    decision: [
      [
        "어떤 실패를 막았나",
        "어제 이체가 집계에만 있고 최근 거래 목록에는 없어도 모델이 점수를 계산했습니다.",
      ],
      [
        "어디서 막았나",
        "Kotlin 쪽은 전체 이력을 집계로, 최근 90일은 건별 기록으로 넘깁니다. Python에서 두 범위가 겹치는 날짜·금액·건수를 대조한 뒤에만 점수를 계산합니다.",
      ],
      [
        "무엇을 감수했나",
        "전체 원장을 매번 보내지 않아도 되지만 오래된 거래를 건별로 검증할 수는 없습니다. 91일 전 기록은 집계로 받습니다.",
      ],
    ],
    labels: ["거래 시점", "최근 상세", "추론 응답"],
    states: [
      [
        "어제 이체 누락",
        ["1일 전", "없음", "400 · 점수 없음"],
        "집계에는 어제 30,000원 이체가 있는데 최근 목록에는 없습니다. 수정 전에는 HTTP 200과 점수를 반환했습니다.",
      ],
      [
        "누락 기록 복구",
        ["1일 전", "1건 복구", "200 · 점수 반환"],
        "어제 이체를 상세 이력에도 넣자 집계와 맞아 점수를 반환했습니다.",
      ],
      [
        "오래된 기록",
        ["91일 전", "집계만", "200 · 점수 반환"],
        "최근 90일 밖의 이체는 상세 목록 없이도 집계로 반영합니다. 정확히 90일 전이면 상세 기록이 필요합니다.",
      ],
    ],
    proof:
      "Python 테스트 47개와 공개 모델을 연결한 로컬 전후 비교 12쌍을 확인했습니다. 이 테스트는 실제 거래 탐지 정확도나 H2 통합 검증과는 별개입니다.",
  },
};

const integrationCases = {
  [backend.anchor]: {
    states: [
      [
        "누락",
        ["결제 1건 · 정산 0건", "1건", "추적 시작"],
        "결제 내역에는 취소 기록이 있지만 정산 내역에는 −2,910원이 없습니다. 모니터가 이 날짜를 다시 조회하도록 기록합니다.",
      ],
      [
        "조회 0건",
        ["결제 0건 · 정산 0건", "1건 유지", "수집 실패"],
        "두 API 모두 HTTP 200을 반환했지만 앞서 조회한 취소 1건이 결제 내역에서 사라졌습니다. 모니터는 이전 집계를 유지합니다.",
      ],
      [
        "재시작",
        ["결제 0건 · 정산 0건", "집계 대기", "날짜 보존"],
        "재시작하면 집계는 초기화됩니다. 다시 조회할 날짜와 마지막으로 정상 조회한 건수는 남습니다.",
      ],
      [
        "재조회",
        ["결제 1건 · 정산 0건", "1건", "추적 계속"],
        "조회가 정상으로 돌아오자 결제 내역에서 같은 취소를 다시 확인했습니다. 정산에는 아직 반영되지 않았습니다.",
      ],
      [
        "일치",
        ["결제 1건 · 정산 1건", "0건", "일치 1건"],
        "정산액에서 2,910원이 차감됐습니다. 취소 ID와 금액이 일치해 추적을 끝냅니다.",
      ],
    ],
  },
  [relay.anchor]: {
    topic: "DB 선점 교대",
    heading: "워커가 바뀌면 이전 결과로 덮어쓰지 않습니다",
    setup:
      "실제 PostgreSQL과 로컬 HTTP 수신기를 연결했습니다. 테스트 시계로 선점이 넘어가는 시점을 정해 수신 건수와 DB 이력을 따로 확인했습니다.",
    decision: [
      [
        "막으려던 실패",
        "전송 전에 만료를 확인하면 불필요한 요청을 줄일 수 있습니다. 이미 나간 요청은 회수할 수 없으므로 DB에 결과를 쓸 때도 현재 워커의 토큰인지 확인합니다.",
      ],
      [
        "택한 구조",
        "남은 선점 시간 안에서만 응답을 기다립니다. 1.25초만 남으면 기본값 5초 대신 1.25초를 씁니다. PostgreSQL에는 관측 시각을 내림, 만료·재시도 시각을 올림해 너무 일찍 작업을 가져가지 않게 했습니다.",
      ],
      [
        "검증의 한계",
        "같은 전송 ID가 두 번 도착할 수 있습니다. 수신처는 같은 ID의 요청을 한 번만 처리해야 합니다.",
      ],
    ],
    labels: ["HTTP 수신", "DB 시도 기록", "이전 워커"],
    states: [
      [
        "전송 전 교대",
        ["1건", "204 성공 1건", "전송 안 함"],
        "기존 워커의 선점이 전송 전에 끝나면 새 워커만 전송합니다.",
      ],
      [
        "응답 후 교대",
        ["2건", "204 성공 1건", "503 기록 거절"],
        "첫 워커가 응답 코드 503까지 받았지만 DB에 기록하기 전에 선점이 넘어갔습니다. 새 워커의 204만 남았습니다.",
      ],
      [
        "만료 시각 경계",
        ["HTTP 미사용", "조기 재선점 없음", "토큰 유지"],
        "PostgreSQL에서 만료 1ns 전의 시각이 반올림돼 선점이 앞당겨지던 문제를 고쳤습니다.",
      ],
    ],
    proof:
      "PostgreSQL 17.12 통합 테스트 34개와 나머지 62개, 총 96개 통과. 워커 교대 시점만 제어했고 로컬 HTTP와 DB는 실제로 동작했습니다.",
  },
  [fraud.anchor]: {
    topic: "실제 모델 연동",
    heading: "실제 HGB를 연결한 검사 34개 통과",
    setup:
      "Spring Boot가 공개 HGB 모델을 호출하고 격리한 H2에 결과를 저장하는 경로를 합성 거래로 검증했습니다.",
    proof:
      "Kotlin 서버에서 특징 16개의 값을 다시 계산해 모델 응답과 대조했습니다. 점수를 다시 계산하거나 탐지 정확도를 측정하지는 않았습니다.",
  },
};

export function ReconciliationReplay() {
  const [step, setStep] = useState(0);
  const { states } = integrationCases[backend.anchor];
  const [title, values, detail] = states[step];
  return (
    <section className="primary-replay ledger-replay" aria-labelledby="ledger-title">
      <div className="primary-replay-head">
        <h2 id="ledger-title">정산에 반영되지 않은 취소 추적</h2>
      </div>
      <p className="primary-replay-lead">3,000원을 부분 취소했지만 수수료를 제외한 2,910원이 정산액에서 차감되지 않은 상황을 재현했습니다.</p>
      <SelectionRail as="ol" aria-label="대사 기록 재생" variant="topics" selected={step}>
        {states.map(([name], i) => (
          <li key={name}>
            <button type="button" aria-current={step === i ? "step" : undefined}
              aria-controls="ledger-result" onClick={() => setStep(i)}>{name}</button>
          </li>
        ))}
      </SelectionRail>
      <div id="ledger-result" role="status" aria-atomic="true">
        <span className="ledger-current">{step + 1} / {states.length}단계 · {title}</span>
        <dl className="ledger-values">
          {["취소 조회 결과", "정산 누락", "처리 상태"].map((label, i) => (
            <div key={label}><dt>{label}</dt><dd>{values[i]}</dd></div>
          ))}
        </dl>
        <p>{detail}</p>
      </div>
      <div className="primary-replay-actions">
        <button type="button" aria-controls="ledger-result" onClick={() => setStep((step + 1) % states.length)}>
          {step === states.length - 1 && <FiRefreshCw aria-hidden="true" />}
          {["자정 이후 다시 조회", "모니터 재시작", "같은 날짜 재조회", "취소 금액 정산에 반영", "초기화"][step]}
        </button>
      </div>
    </section>
  );
}

export default function VerificationReplay({ project }) {
  const [scenario, setScenario] = useState(0);
  const [selected, setSelected] = useState(0);
  const scenarios = [
    ...(project === backend ? [] : [integrationCases[project.anchor]]),
    designCases[project.anchor],
    additionalExamples[project.anchor],
    examples[project.anchor],
  ];
  const { heading, setup, decision, labels, states, proof } =
    scenarios[scenario];

  const activeState = states?.[selected];
  const [, values, detail] = activeState || [];

  return (
    <section
      className="verification-replay"
      aria-labelledby="verification-title"
    >
      <SelectionRail className="verification-switch" role="group" aria-label="검증 주제" selected={scenario} variant="topics">
        {scenarios.map(({ topic }, index) => (
          <button
            key={topic}
            type="button"
            aria-pressed={scenario === index}
            aria-controls="verification-reading"
            onClick={() => {
              if (scenario !== index) {
                setScenario(index);
                setSelected(0);
              }
            }}
          >
            {topic}
          </button>
        ))}
      </SelectionRail>

      <div id="verification-reading">
        <h2 id="verification-title">{heading}</h2>
        <p>{setup}</p>
        {activeState && (
          <>
            <SelectionRail key={scenario} className="choice" role="group" aria-label="검증 사례 선택" selected={selected}>
              {states.map(([label], index) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={selected === index}
                  aria-controls="verification-state"
                  onClick={() => setSelected(index)}
                >
                  {label}
                </button>
              ))}
            </SelectionRail>
            <div id="verification-state" aria-live="polite" aria-atomic="true">
              <dl className="verification-values">
                {labels.map((label, index) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{values[index]}</dd>
                  </div>
                ))}
              </dl>
              <p className="verification-detail">{detail}</p>
            </div>
          </>
        )}
        <p className="verification-proof">{proof}</p>
        {decision && (
          <dl className="verification-decisions" aria-label="설계 판단">
            {decision.map(([label, detail]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
