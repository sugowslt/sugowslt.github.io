import React from "react";
import { FiRefreshCw, FiArrowRight } from "react-icons/fi";
import { axisSeconds, seconds } from "../../Demos/roundpost-data";

import { attempts, recentTransfers } from "../../Demos/oddmark-data";

// The same line artwork is cropped for the index and expanded in the dialog.
export function Cover({ id }) {
  return (
    <svg className="work-art" viewBox="0 0 320 144" fill="none" stroke="currentColor"
      preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {Array.from({ length: 15 }, (_, i) => {
        const y = i * 6;
        if (id === "settlespan") {
          return <path key={i} d={`M 16 ${72+y} l144 -60 144 60 -144 60 Z`}
            transform={`translate(0 ${-y/2-21})`} opacity={1-i/19} />;
        }
        if (id === "oddmark") {
          return <path key={i} d={`M -10 ${38+y} C 82 ${38+y} 100 ${168-y} 146 68 S 210 ${y*2-38} 340 ${y+42}`} />;
        }
        return <path key={i} d={`M -8 ${30+y} H 66 C 146 ${30+y} 148 ${i*3+8} 240 ${i*3+8} H330 M66 ${30+y} C 146 ${30+y} 148 ${i*3+94} 240 ${i*3+94} H330`} />;
      })}
    </svg>
  );
}

function Delivery({ step, setStep, rows }) {
  const maxSeconds = axisSeconds(step ? "fast" : "slow");
  return (
    <>
      <h4>알림 서비스 B의 대기시간 p95</h4>
      <p>접수부터 첫 수신까지 · 워커 4개 · 조건별 200건</p>
      <div className="work-bars" aria-live="polite">
        {rows.map(([ms], i) => (
          <div key={i}>
            <div className="work-value"><span>{i ? "순환 선점" : "일괄 선점"}</span><b>{seconds(ms)}초</b></div>
            <div className="work-track" aria-hidden="true">
              <div style={{ transform: `scaleX(${ms / (maxSeconds * 1000)})` }} />
            </div>
          </div>
        ))}
      </div>
      <div className="work-value work-axis" aria-hidden="true"><span>0초</span><span>{maxSeconds}초</span></div>
      <div className="work-options" role="group" aria-label="재고 시스템 A의 응답">
        {["A 400ms 지연","A 즉시 응답"].map((label, i) =>
          <button type="button" key={label} aria-pressed={step === i} onClick={() => setStep(i)}>{label}</button>
        )}
      </div>
    </>
  );
}

function Settlement({ step, setStep }) {
  return (
    <>
      <h4>취소 알림과 정산 내역</h4>
      <p>승인액 10,000원 · 수수료 3%</p>
      <div className="work-ledger" aria-live="polite">
        <div className="work-value">승인 정산<b>9,700원</b></div>
        <div className="work-value">부분 취소<b>−2,910원</b></div>
        <div className="work-value" data-repeat={step === 1}>최종 취소 · {step+1}회 수신<b>−6,790원</b></div>
        <div className="work-value">정산 합계<b>0원</b></div>
        <p>{step ? "같은 취소 ID라 추가 차감은 0원입니다." : "최종 취소 알림을 한 번 반영했습니다."}</p>
      </div>
      <button type="button" className="work-repeat" onClick={() => setStep(1-step)}>
        <FiRefreshCw aria-hidden="true" />{step ? "초기화" : "취소 알림 재전송"}
      </button>
    </>
  );
}

function Decision({ step, setStep }) {
  const { reported, code, total } = attempts[step];
  const last = step === attempts.length - 1;
  return (
    <>
      <h4>이체 판정 저장과 재요청</h4>
      <p>최근 90일 이체 이력 · 합성 거래 30,000원</p>
      <div className="work-ledger" aria-live="polite" aria-atomic="true">
        <div className="work-value">거래 이력<b>{recentTransfers}건</b></div>
        <div className="work-value">모델 응답<b>{reported === null ? "재호출 없음" : reported + "건"}</b></div>
        <div className="work-value">HTTP {code}<b>{["저장 거부","저장 성공","기존 판정 반환"][step]}</b></div>
        <div className="work-value">누적 저장<b>{total}건</b></div>
        <p>{["모델 응답이 거래 이력과 다릅니다.","건수를 바로잡아 판정을 저장했습니다.","같은 키와 본문으로 다시 요청했습니다."][step]}</p>
      </div>
      <button type="button" className="work-repeat" onClick={() => setStep(last ? 0 : step+1)}>
        {last ? <FiRefreshCw aria-hidden="true" /> : <FiArrowRight aria-hidden="true" />}
        {last ? "초기화" : attempts[step].action}
      </button>
    </>
  );
}

export function Preview({ id, ...props }) {
  const Example = { roundpost: Delivery, settlespan: Settlement, oddmark: Decision }[id];
  return (
    <div className="work-preview">
      <div className="work-cover"><Cover id={id} /></div>
      <div className="work-sample"><Example {...props} /></div>
    </div>
  );
}
