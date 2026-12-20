// Local HGB test with a synthetic transfer. The comparison below shows the
// counts behind sender_90d_count_log, not the raw log1p values on the wire.
export const recentTransfers = 4;
export const attempts = [
  {
    label: "첫 요청",
    reported: 5,
    code: 502,
    total: 0,
    action: "응답 정정 후 다시 요청",
    result: "이체 건수가 맞지 않아 판정을 저장하지 않았습니다.",
  },
  {
    label: "정정 후",
    reported: 4,
    code: 201,
    total: 1,
    action: "같은 요청 다시 보내기",
    result: "건수를 바로잡은 뒤에는 같은 키로 저장할 수 있었습니다.",
  },
  {
    label: "재요청",
    reported: null,
    code: 200,
    total: 1,
    action: "초기화",
    result: "같은 키와 본문으로 요청해 모델을 다시 호출하지 않고 기존 판정을 받았습니다.",
  },
];
