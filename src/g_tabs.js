
// ═════════════════════════ 설명(누른 것) ═════════════════════════
const INFO = {
  beaker: H`<b>비커</b> — 반쪽 전지 하나. 금속판(전극)과 그 금속의 이온이 녹아 있는 수용액으로 이루어진다.`,
  sol: H`<b>금속 이온 수용액</b> — 전극 금속의 양이온이 녹아 있다. 표준 상태에서는 농도가 1 M이다.`,
  solZn: H`<b>황산 아연 수용액</b> ($\text{ZnSO}_4$, 1 M, 100 mL) — 색이 없다. 전지가 작동하면 $\text{Zn}^{2+}$ 이 늘어난다.`,
  solCu: H`<b>황산 구리(II) 수용액</b> ($\text{CuSO}_4$, 1 M, 100 mL) — $\text{Cu}^{2+}$ 때문에 푸르다. 전지가 작동하면 $\text{Cu}^{2+}$ 가 줄어 색이 옅어진다.`,
  plate: H`<b>금속판(전극)</b> — 2.6 cm × 8 cm 의 얇은 금속 박. 그림에서는 두께를 크게 그렸다.`,
  bridge: H`<b>염다리</b> — $\text{KNO}_3$ 수용액을 한천 젤에 굳혀 U자관에 채운 것. 두 용액이 섞이지 않게 하면서 이온이 지나가는 길이 되어 회로를 완성하고 전하의 균형을 맞춘다.`,
  K: H`<b>칼륨 이온 $\text{K}^+$</b> — 염다리에서 환원 전극(+극) 쪽 용액으로 옮겨 간다. 그쪽에서 줄어드는 양이온의 전하를 채운다.`,
  NO3: H`<b>질산 이온 $\text{NO}_3^-$</b> — 염다리에서 산화 전극(−극) 쪽 용액으로 옮겨 간다. 그쪽에서 늘어나는 양이온의 전하를 맞춘다.`,
  e: H`<b>전자</b> — 산화 전극(−극)에서 나와 도선을 따라 환원 전극(+극)으로 간다. 전류의 방향은 전자가 움직이는 방향과 반대로 정한다.`,
  wire: H`<b>도선</b> — 전자가 지나가는 길. 용액과 염다리에서는 전자가 아니라 이온이 전하를 나른다.`,
  clip: H`<b>집게 전선</b> — 전극과 도선을 잇는다.`,
  sw: H`<b>스위치</b> — 닫으면 회로가 이어져 전류가 흐른다.`,
  bulb: H`<b>꼬마전구</b> — 전류가 흐르면 켜진다. 1 V 남짓한 전지 하나로는 희미하게 빛난다.`,
  meter: H`<b>전압계</b> — 전지의 두 전극 사이의 전위차(전압)를 잰다. 회로와 나란히 이어져 있다.`,
  znAtom: H`<b>아연 원자</b> — 금속 결정 속에서 자유 전자를 나누어 가진다. 표면의 원자가 전자 2개를 남기고 $\text{Zn}^{2+}$ 이 되어 떠난다.`,
  zn2: H`<b>아연 이온 $\text{Zn}^{2+}$</b> — 원자(반지름 1.34 Å)보다 훨씬 작다(0.74 Å). 물 분자에 둘러싸여 용액 속으로 퍼져 나간다.`,
  cuAtom: H`<b>구리 원자</b> — 구리판의 원자. 그 위에 새 구리 원자가 하나씩 쌓인다.`,
  cu2: H`<b>구리(II) 이온 $\text{Cu}^{2+}$</b> — 수용액을 푸르게 하는 이온. 전극 표면에서 전자 2개를 받아 구리 원자가 된다.`,
  so4: H`<b>황산 이온 $\text{SO}_4^{2-}$</b> — 반응하지 않는 구경꾼 이온. $\text{Cu}^{2+}$ 가 줄어들면 남는 (−)전하를 염다리의 $\text{K}^+$ 가 채운다.`,
  h2o: H`<b>물 분자</b> — 이온을 둘러싸 안정하게 한다(수화).`,
  h2so4: H`<b>묽은 황산</b> — $\text{H}^+$ 과 $\text{SO}_4^{2-}$ 이 녹아 있다. 볼타 전지에서는 $\text{H}^+$ 이 전자를 받는다.`,
  plZnV: H`<b>아연판</b> — 산화되어 녹아 나간다(−극). 산과 직접 반응해서도 조금씩 녹는다.`,
  plCuV: H`<b>구리판</b> — 볼타 전지에서 구리는 반응하지 않는다. 전자를 받아 $\text{H}^+$ 에게 건네주는 자리이다(+극).`,
  h2: H`<b>수소 기포</b> — 구리판 표면에서 $2\text{H}^+ + 2e^- \to \text{H}_2$ 로 생겨 떠오른다.`,
  h2s: H`<b>구리판에 붙은 수소 기포</b> — 전극을 덮어 $\text{H}^+$ 이 닿지 못하게 하고 전류를 막는다(분극).`,
  h2zn: H`<b>아연판의 기포</b> — 아연이 산과 직접 반응해 생긴 수소. 이 반응의 전자는 도선을 지나지 않으므로 전기를 만드는 데 쓰이지 않는다.`,
  hp: H`<b>수소 이온 $\text{H}^+$</b> — 구리판에서 전자를 받아 수소 기체가 된다.`,
  h2o2: H`<b>과산화 수소 수용액(감극제)</b> — $\text{H}^+$ 대신 전자를 받아 물이 되므로 수소 기포가 생기지 않는다.`,
  cucl2: H`<b>염화 구리(II) 수용액</b> — $\text{Cu}^{2+}$ 과 $\text{Cl}^-$ 이 녹아 있다. 전기 분해하면 $\text{Cu}^{2+}$ 가 줄어 색이 옅어진다.`,
  carbon: H`<b>탄소 전극</b> — 스스로는 반응하지 않는 전극. 전자를 주고받는 자리만 준다.`,
  cuDep: H`<b>석출된 구리</b> — (−)극 표면에서 $\text{Cu}^{2+} + 2e^- \to \text{Cu}$ 로 붙은 붉은 구리. 실제 두께는 수십 μm 정도로 아주 얇다.`,
  supply: H`<b>직류 전원 장치</b> — (−)단자에서 전자를 밀어 내보내고 (+)단자로 전자를 끌어들인다. 화면의 숫자는 흐르는 전류이다.`,
  cl2: H`<b>염소 기체</b> — (+)극에서 $2\text{Cl}^- \to \text{Cl}_2 + 2e^-$ 로 생긴다. 노란빛을 띤 초록색의 독성 기체로, 일부는 물에 녹는다.`,
  cu2e: H`<b>구리(II) 이온 $\text{Cu}^{2+}$</b> — (−)극으로 끌려가 전자를 받는다.`,
  cl: H`<b>염화 이온 $\text{Cl}^-$</b> — (+)극으로 끌려가 전자를 내놓는다.`,
  hof: H`<b>호프만 전기 분해 장치</b> — 두 눈금관 위쪽에 기체가 모이고, 밀려난 용액은 가운데 관으로 올라간다.`,
  stopper: H`<b>고무마개</b> — 백금 전극의 도선이 이 마개를 지나 전원에 이어진다.`,
  pt: H`<b>백금 전극</b> — 반응하지 않는 전극. 물이 이 표면에서 전자를 얻거나 잃는다.`,
  btbB: H`<b>(−)극 둘레: 파랗게 변한 BTB</b> — $2\text{H}_2\text{O} + 2e^- \to \text{H}_2 + 2\text{OH}^-$ 로 생긴 $\text{OH}^-$ 때문에 염기성이 되어 BTB가 파랑으로 바뀐다. 색은 전극 둘레에서 시작해 위로 번진다.`,
  btbY: H`<b>(+)극 둘레: 노랗게 변한 BTB</b> — $2\text{H}_2\text{O} \to \text{O}_2 + 4\text{H}^+ + 4e^-$ 로 생긴 $\text{H}^+$ 때문에 산성이 되어 BTB가 노랑으로 바뀐다.`,
  btb: H`<b>황산 나트륨 수용액 + BTB</b> — $\text{Na}_2\text{SO}_4$ 는 전류가 잘 흐르게 하고, $\text{Na}^+$ 과 $\text{SO}_4^{2-}$ 은 물보다 반응하기 어려워 물만 분해된다. BTB는 중성에서 초록, 산성에서 노랑, 염기성에서 파랑이다.`,
  gas: H`<b>기체 기포</b> — (−)극에서는 수소, (+)극에서는 산소가 생긴다. 같은 전하량에서 수소 분자 수는 산소의 2배이다.`,
};
Object.entries(METAL).forEach(([k, m]) => { INFO["pl" + k] = INFO["pl" + k] || H`<b>${m.n}판 (${k})</b> — 표준 환원 전위 ${fx(m.E, 2)} V. 밀도 ${m.rho} g/cm³, 판의 질량 ${plateMass(k).toFixed(2)} g.`; INFO["sol" + k] = INFO["sol" + k] || H`<b>${m.sol} 수용액</b> (1 M, 100 mL) — ${m.n} 이온($${m.ion}$)이 녹아 있다.`; });

// ═════════════════════════ 그래프 ═════════════════════════
const GF = "'Noto Sans KR', sans-serif";
function gHead(g, title, sub, subCol) { g.textAlign = "left"; g.font = `23px ${GF}`; g.fillStyle = "#dfe8f5"; g.fillText(title, 14, 28); if (sub) { g.font = `18px ${GF}`; g.fillStyle = subCol || "#9fb3cc"; g.fillText(sub, 14, 56); } }
function gCanvas() { const cv = $("graph"); if (!cv) return null; const g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); return { g, W: cv.width, Hh: cv.height }; }
function bars(g, W, Hh, list, y0, y1, yt, T = 90) {   // list: [[이름, 값, 색, 글]]
  const L = 64, R = W - 16, Bm = Hh - 62, A = axes(g, W, Hh, L, R, T, Bm, 0, list.length, y0, y1, [], yt, null, 0), bw = ((R - L) / list.length) * 0.56;
  list.forEach(([n, v, col, txt], i) => { const x = A.X(i + 0.5); g.fillStyle = col; g.fillRect(x - bw / 2, Math.min(A.Y(v), A.Y(0)), bw, Math.abs(A.Y(v) - A.Y(0)));
    g.font = `18px ${GF}`; g.fillStyle = "#dfe8f5"; g.textAlign = "center"; g.fillText(n, x, Bm + 28); if (txt) { g.font = `bold 19px ${GF}`; g.fillStyle = "#fff"; g.fillText(txt, x, v >= 0 ? A.Y(v) - 10 : A.Y(v) + 24); } });
  g.textAlign = "left"; return A;
}
function graphDan(t, i) {
  const c = gCanvas(); if (!c) return; const { g, W, Hh } = c, s = danState(t);
  if (i <= 1) { ladder(g, W, Hh, "Zn", "Cu"); return; }
  if (i === 2) {
    gHead(g, "전자 2개가 지나갈 때 용액의 전하", "막대: 이온이 바꾼 전하. 양쪽 다 합이 0");
    const A = bars(g, W, Hh, [[H`+Zn²⁺`, 2, "#c9d6ea", "+2"], [H`+NO₃⁻ 2개`, -2, COL.no3, "−2"], [H`−Cu²⁺`, -2, COL.cu2, "−2"], [H`+K⁺ 2개`, 2, COL.k, "+2"]], -2.6, 2.6, [[-2, "−2"], [0, "0"], [2, "+2"]], 96);
    g.strokeStyle = "rgba(255,255,255,.4)"; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(A.X(2), 92); g.lineTo(A.X(2), Hh - 62); g.stroke(); g.setLineDash([]);
    g.font = `18px ${GF}`; g.fillStyle = "#9fb3cc"; g.textAlign = "center"; g.fillText("아연 쪽 용액", A.X(1), Hh - 8); g.fillText("구리 쪽 용액", A.X(3), Hh - 8); g.textAlign = "left"; return;
  }
  if (i === 3) {
    const A = axes(g, W, Hh, 64, W - 18, 82, Hh - 64, 0, 54, 5, 17, [[0, "0"], [18, "18"], [36, "36"], [54, "54"]], [[5, "5"], [9, "9"], [13, "13"], [17, "17"]], "시간 (h), 50 mA", null);
    const m = (h, z) => (((0.05 * h * 3600) / FAR) / 2) * z;
    curve(g, (h) => ZN0 - m(h, 65.38), 0, 54, A.X, A.Y, "#c9d6ea", 4, 60); curve(g, (h) => CU0 + m(h, 63.55), 0, 54, A.X, A.Y, COL.cu, 4, 60);
    [[s.zn, "#c9d6ea"], [s.cu, COL.cu]].forEach(([v]) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(s.hrs), A.Y(v), 7, 0, 2 * Math.PI); g.fill(); });
    gHead(g, "전극의 질량 (g)"); g.font = `18px ${GF}`; g.fillStyle = COL.cu; g.fillText(`━ 구리판 ${s.cu.toFixed(2)} g`, 14, 56); g.fillStyle = "#c9d6ea"; g.fillText(`━ 아연판 ${s.zn.toFixed(2)} g`, 250, 56); return;
  }
  const A = axes(g, W, Hh, 64, W - 18, 82, Hh - 64, 38, 50, 0, 1.3, [[38, ""], [41.5, "염다리를 뺌"], [50, ""]], [[0, "0"], [0.5, "0.5"], [1.1, "1.1"]], "시간", null);
  curve(g, (x) => danState(x).E, 38, 50, A.X, A.Y, "#66e09a", 4, 200); nowLine(g, A, clamp(t, 38, 50), 82, Hh - 64);
  gHead(g, "전압 (V)", "이온이 지나갈 길이 끊기면 전압과 전류가 0");
}
function graphMicro(t, i) {
  const c = gCanvas(); if (!c) return; const { g, W, Hh } = c, m = miCount(t), nZ = i >= 2 ? 18 : i === 1 ? m.n : 0, nC = i >= 4 ? 18 : i === 3 ? m.n : 0, nE = i === 3 ? 2 * nC : 2 * nZ;
  gHead(g, "원자와 전자의 장부", i <= 2 ? "아연이 내놓은 전자는 도선을 지나 구리판으로 간다" : i === 3 ? "구리판에서 받는 전자 수가 내놓은 전자 수를 따라간다" : "내놓은 전자 수 = 받은 전자 수");
  bars(g, W, Hh, [["Zn → Zn²⁺", nZ, COL.zn2, String(nZ)], ["내놓은 e⁻", 2 * nZ, COL.e, String(2 * nZ)], ["받은 e⁻", 2 * nC, "#2f9fd8", String(2 * nC)], ["Cu²⁺ → Cu", nC, COL.cu, String(nC)]], 0, 40, [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"]]);
}
function graphVolta(t, i) {
  const c = gCanvas(); if (!c) return; const { g, W, Hh } = c;
  const A = axes(g, W, Hh, 64, W - 18, 84, Hh - 64, 0, 50, 0, 1.3, [[7.6, "닫음"], [19, "분극"], [32, "감극제"]], [[0, "0"], [0.5, "0.5"], [1, "1.0"]], "시간", null);
  g.setLineDash([8, 6]); curve(g, () => 1.1, 0, 50, A.X, A.Y, COL.cu, 3, 2); g.setLineDash([]);
  curve(g, voltaV, 0, 50, A.X, A.Y, "#c9d6ea", 4, 300); nowLine(g, A, t, 84, Hh - 64);
  g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(t), A.Y(voltaV(t)), 7, 0, 2 * Math.PI); g.fill();
  gHead(g, "전압 (V) — 어림값"); g.font = `18px ${GF}`; g.fillStyle = "#c9d6ea"; g.fillText("━ 볼타 전지", 14, 56); g.fillStyle = COL.cu; g.fillText("┅ 다니엘 전지 1.10 V", 160, 56);
}
function graphElec(t, i) {
  const c = gCanvas(); if (!c) return; const { g, W, Hh } = c, r = elecRun(t, i), L = 70, R = W - 74, T = 84, Bm = Hh - 64;
  if (i <= 1) {
    const A = axes(g, W, Hh, L, R, T, Bm, 0, 30, 0, 0.4, [[0, "0"], [10, "10"], [20, "20"], [30, "30"]], [[0, "0"], [0.1, "0.1"], [0.2, "0.2"], [0.3, "0.3"], [0.4, "0.4"]], "시간 (분), 0.5 A", null);
    const ne = (mn) => (0.5 * mn * 60) / FAR; curve(g, (mn) => (ne(mn) / 2) * 63.55, 0, 30, A.X, A.Y, COL.cu, 4, 30); curve(g, (mn) => ((ne(mn) / 2) * GV) / 600, 0, 30, A.X, A.Y, COL.cl, 4, 30);
    g.font = `20px ${GF}`; g.fillStyle = COL.cl; g.textAlign = "left"; [0, 60, 120, 180, 240].forEach((v) => g.fillText(String(v), R + 8, A.Y(v / 600) + 7));
    if (i === 1) [[(ne(r.min) / 2) * 63.55], [((ne(r.min) / 2) * GV) / 600]].forEach(([v]) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(r.min), A.Y(v), 7, 0, 2 * Math.PI); g.fill(); });
    gHead(g, "생긴 양"); g.font = `18px ${GF}`; g.fillStyle = COL.cu; g.fillText(`━ 구리 (g, 왼쪽) ${((ne(r.min) / 2) * 63.55).toFixed(3)}`, 14, 56); g.fillStyle = COL.cl; g.fillText(`━ 염소 (mL, 오른쪽) ${((ne(r.min) / 2) * GV).toFixed(0)}`, 270, 56); return;
  }
  const mx = i === 2 ? 30 : 20, A = axes(g, W, Hh, L, W - 18, T, Bm, 0, mx, 0, 50, (i === 2 ? [0, 10, 20, 30] : [0, 5, 10, 15, 20]).map((v) => [v, String(v)]), [[0, "0"], [10, "10"], [20, "20"], [30, "30"], [40, "40"], [50, "50"]], `시간 (분), ${r.I.toFixed(2)} A`, null);
  if (i === 3) [0.1, 0.2, 0.3].forEach((I) => { if (Math.abs(I - r.I) < 0.005) return; g.setLineDash([5, 6]); curve(g, (mn) => ((I * mn * 60) / FAR / 2) * GV, 0, mx, A.X, A.Y, "rgba(150,170,200,.55)", 2, 10); g.setLineDash([]); g.font = `16px ${GF}`; g.fillStyle = "#7c8ea4"; const xe = Math.min(mx, (50 * 2 * FAR) / GV / (I * 60)); g.fillText(`${I} A`, A.X(xe) - 40, A.Y(((I * xe * 60) / FAR / 2) * GV) - 8); });
  curve(g, (mn) => ((r.I * mn * 60) / FAR / 2) * GV, 0, mx, A.X, A.Y, "#9fd0ff", 4, 30); curve(g, (mn) => ((r.I * mn * 60) / FAR / 4) * GV, 0, mx, A.X, A.Y, "#ff8a7a", 4, 30);
  const ne = neOf(r); [[(ne / 2) * GV], [(ne / 4) * GV]].forEach(([v]) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(r.min), A.Y(v), 7, 0, 2 * Math.PI); g.fill(); });
  gHead(g, "모인 기체의 부피 (mL, 0 °C·1기압)"); g.font = `18px ${GF}`; g.fillStyle = "#9fd0ff"; g.fillText(`━ 수소 ${((ne / 2) * GV).toFixed(1)}`, 14, 56); g.fillStyle = "#ff8a7a"; g.fillText(`━ 산소 ${((ne / 4) * GV).toFixed(1)}`, 200, 56);
}

// ═════════════════════════ 탭 ═════════════════════════
const fact = (q, a) => `<details class="fact"><summary>${q}</summary><p>${a}</p></details>`;
const eqCard = (title, list) => `<section class="card"><h3>${title}</h3>${list.map(([e, d]) => `<div class="eq">$$${e}$$${d ? `<small>${d}</small>` : ""}</div>`).join("")}</section>`;
const gCard = (h = 400, note = "") => `<section class="card"><h3>그래프</h3><canvas id="graph" class="gr" width="500" height="${h}"></canvas>${note ? `<p style="font-size:12.5px">${note}</p>` : ""}</section>`;
const TABS = {
  dan: { name: "① 다니엘 전지", unit: "s", build: buildDan, update: updDan, dur: 50, stages: ST_D, cam: CAM_D[0], onStage: (i) => camFit(CAM_D[i], 1200), graph: graphDan,
    ui: (t, i) => hlRows("dtab", i, (s) => s),
    meter: (t) => { const i = stageIdx(t), s = danState(t); return i === 3 ? ["흐른 전자", `${s.ne.toFixed(3)} mol`] : i === 4 ? ["전류", s.br > 0.02 ? "0 mA" : "50 mA"] : ["전압", s.E.toFixed(2) + " V"]; },
    panel: () => `<section class="card"><h2>다니엘 전지</h2>
      <p>산화 환원 반응에서 오가는 전자를 도선으로 흐르게 하면 <b>화학 에너지가 전기 에너지</b>로 바뀐다. 아연과 구리를 서로 다른 용액에 넣고 염다리로 이은 다니엘 전지로 이 과정을 본다.</p>${lg([[METAL.Zn.col, "아연"], [COL.cu, "구리"], [COL.e, "전자"], [COL.cur, "전류"], [COL.k, "K⁺"], [COL.no3, "NO₃⁻"]])}</section>
      ${gCard()}
      ${stagesCard()}
      <section class="card"><h3>두 전극에서 일어나는 일</h3><table class="cmp" id="dtab"><tr><th></th><th>아연판</th><th>구리판</th></tr>
        <tr data-s="0"><td>전극 이름</td><td>산화 전극, (−)극</td><td>환원 전극, (+)극</td></tr>
        <tr data-s="1"><td>반응</td><td>$\\text{Zn} \\to \\text{Zn}^{2+} + 2e^-$</td><td>$\\text{Cu}^{2+} + 2e^- \\to \\text{Cu}$</td></tr>
        <tr data-s="2"><td>염다리에서 오는 이온</td><td>$\\text{NO}_3^-$</td><td>$\\text{K}^+$</td></tr>
        <tr data-s="3"><td>질량</td><td>줄어든다 (−3.27 g)</td><td>늘어난다 (+3.18 g)</td></tr>
        <tr data-s="3"><td>용액</td><td>$\\text{Zn}^{2+}$ 1 → 1.5 M</td><td>$\\text{Cu}^{2+}$ 1 → 0.5 M (색이 옅어짐)</td></tr></table></section>
      ${eqCard("식", [[H`\text{Zn} + \text{Cu}^{2+} \to \text{Zn}^{2+} + \text{Cu}`, "전체 반응: 두 반쪽 반응을 더하면 전자가 지워진다"], [H`E^\circ_{\text{전지}} = E^\circ_{(+)} - E^\circ_{(-)} = 0.34 - (-0.76) = 1.10\ \text{V}`, "표준 환원 전위의 차"], [H`\Delta m = \frac{Q}{zF}\,M`, "Q: 전하량, z: 이온의 전하, F = 96500 C/mol, M: 몰 질량"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("다니엘 전지 (1836)", "영국의 화학자 다니엘은 볼타 전지의 전압이 금방 떨어지는 문제(분극)를 해결하려고 두 용액을 나눈 전지를 만들었다. 전압이 오래 일정해 초기 전신(電信)의 전원으로 널리 쓰였다.")}
        ${fact("염다리에 질산 칼륨을 쓰는 까닭", "K⁺ 과 NO₃⁻ 은 물속에서 움직이는 빠르기가 비슷하고, 전극이나 다른 이온과 반응하지 않으며 앙금도 만들지 않는다. 은 이온(Ag⁺)이 든 전지에 KCl 염다리를 쓰면 AgCl 앙금이 생겨 곤란하다.")}
        ${fact("전압이 조금 줄어드는 까닭", "전지가 작동하면 Zn²⁺ 은 늘고 Cu²⁺ 는 줄어 반응이 점점 덜 유리해진다. 1 M에서 1.10 V이던 전압이 Zn²⁺ 1.5 M, Cu²⁺ 0.5 M이 되면 약 1.09 V가 된다. Cu²⁺ 가 거의 다 없어지면 전압이 급히 떨어진다.")}
        ${fact("리튬 이온 전지 (2019 노벨 화학상)", "휴대 전화의 리튬 이온 전지도 산화 전극과 환원 전극 사이로 이온(Li⁺)이 오가고 전자는 바깥 회로로 흐르는 같은 원리이다. 구디너프, 위팅엄, 요시노가 개발한 공로로 2019년 노벨 화학상을 받았다.")}
      </section>
      ${selCard}` },
  micro: { name: "② 전극 속으로", unit: "s", build: buildMicro, update: updMicro, dur: 55, stages: ST_MI, cam: CAM_MI[0], graph: graphMicro,
    onStage: (i) => { const c = CAM_MI[i]; if (c[1] > 6) { if (NMi.wasMicro) diveTo(c, 2200); else { NMi.dv = null; camFit(c, 1200); } } else diveTo(c, 2600); NMi.wasMicro = c[1] < 6; },
    ui: (t, i) => hlRows("mitab", i, (s) => s),
    meter: (t) => { const i = stageIdx(t), m = miCount(t), nZ = i >= 2 ? 18 : i === 1 ? m.n : 0, nC = i >= 4 ? 18 : i === 3 ? m.n : 0; return i === 3 ? ["Cu²⁺ 가 받은 전자", `${2 * nC}개`] : ["Zn 이 내놓은 전자", `${2 * nZ}개`]; },
    panel: () => `<section class="card"><h2>전극 속으로 — 확대해 보기</h2>
      <p>단계를 누르면 카메라가 전극 표면, 도선, 염다리 속으로 들어간다. 확대한 그림의 원자·이온의 크기는 실제 비율을 따랐지만 움직임은 아주 느리게 그렸다.</p>${lg([[COL.zn, "아연 원자"], [COL.zn2, "Zn²⁺"], [COL.cu, "구리 원자"], [COL.cu2, "Cu²⁺"], [COL.e, "전자"], [COL.so4, "SO₄²⁻"], [COL.k, "K⁺"], [COL.no3, "NO₃⁻"], ["#ff5a5a", "물(산소)"]])}</section>
      ${gCard()}
      ${stagesCard()}
      <section class="card"><h3>산화와 환원</h3><table class="cmp" id="mitab"><tr><th></th><th>전자</th><th>산화수</th><th>일어나는 곳</th></tr>
        <tr data-s="1"><td>산화</td><td>잃는다</td><td>늘어난다 (0 → +2)</td><td>아연판, (−)극</td></tr>
        <tr data-s="3"><td>환원</td><td>얻는다</td><td>줄어든다 (+2 → 0)</td><td>구리판, (+)극</td></tr>
        <tr data-s="2"><td>전하를 나르는 것</td><td colspan="3">도선: 전자 · 용액과 염다리: 이온</td></tr></table></section>
      ${eqCard("식", [[H`(-)\text{극: } \text{Zn}(s) \to \text{Zn}^{2+}(aq) + 2e^-`, "산화"], [H`(+)\text{극: } \text{Cu}^{2+}(aq) + 2e^- \to \text{Cu}(s)`, "환원"], [H`v_{\text{전자}} = \frac{I}{nAe} \approx 4\times10^{-6}\ \text{m/s}`, "50 mA가 단면적 1 mm²의 구리 도선을 흐를 때 전자가 움직이는 평균 빠르기"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("이온은 원자보다 작아질까, 커질까?", "양이온은 전자를 잃어 원자보다 작아지고(Zn 1.34 Å → Zn²⁺ 0.74 Å), 음이온은 전자를 얻어 커진다. 그림의 이온 크기도 이 비율을 따랐다.")}
        ${fact("이온은 물 분자 옷을 입는다", "용액 속 Zn²⁺, Cu²⁺ 는 물 분자 6개 정도에 둘러싸여 있다(수화). CuSO₄ 수용액이 파란 것도 물 분자에 둘러싸인 Cu²⁺ 이 빨간빛을 흡수하기 때문이다.")}
        ${fact("전기 도금", "구리판 표면에 구리 원자가 하나씩 쌓이는 것과 같은 원리로, 수저나 장신구에 은·금·니켈을 얇게 입힌다. 전류와 시간으로 입힐 두께를 정할 수 있다.")}
      </section>
      ${selCard}` },
  volta: { name: "③ 볼타 전지와 분극", unit: "s", build: buildVolta, update: updVolta, dur: 50, stages: ST_V, cam: CAM_V[0], onStage: (i) => camFit(CAM_V[i], 1200), graph: graphVolta,
    ui: (t, i) => hlRows("vtab", i, (s) => s),
    meter: (t) => ["전압", voltaV(t).toFixed(2) + " V"],
    panel: () => `<section class="card"><h2>볼타 전지와 분극</h2>
      <p>최초의 화학 전지인 볼타 전지는 아연판과 구리판을 묽은 황산 한 용액에 넣은 것이다. 구리판에서 수소 기체가 생기면서 전압이 금방 떨어진다.</p>${lg([[METAL.Zn.col, "아연"], [COL.cu, "구리"], [COL.e, "전자"], [COL.hp, "H⁺"], [COL.zn2, "Zn²⁺"], ["#e8f6ff", "수소 기포"]])}</section>
      ${gCard(400, "볼타 전지의 전압은 전극 표면과 전류에 따라 달라 그래프의 값은 어림값이다.")}
      ${stagesCard()}
      <section class="card"><h3>볼타 전지와 다니엘 전지</h3><table class="cmp" id="vtab"><tr><th></th><th>볼타 전지</th><th>다니엘 전지</th></tr>
        <tr data-s="1"><td>(−)극</td><td>$\\text{Zn} \\to \\text{Zn}^{2+} + 2e^-$</td><td>$\\text{Zn} \\to \\text{Zn}^{2+} + 2e^-$</td></tr>
        <tr data-s="1"><td>(+)극</td><td>$2\\text{H}^+ + 2e^- \\to \\text{H}_2$ (기체)</td><td>$\\text{Cu}^{2+} + 2e^- \\to \\text{Cu}$ (고체)</td></tr>
        <tr data-s="2"><td>분극</td><td>일어난다</td><td>거의 없다</td></tr>
        <tr data-s="4"><td>용액</td><td>한 용액(묽은 황산)</td><td>두 용액 + 염다리</td></tr>
        <tr data-s="4"><td>전압</td><td>처음 약 1 V, 곧 떨어진다</td><td>1.10 V, 오래 유지</td></tr></table></section>
      ${eqCard("식", [[H`\text{Zn} + 2\text{H}^+ \to \text{Zn}^{2+} + \text{H}_2`, "볼타 전지의 전체 반응"], [H`E^\circ = 0.00 - (-0.76) = 0.76\ \text{V}`, "이 반응의 표준 전압. 실제로 처음 재는 값은 이보다 높게 나오기도 하지만 금방 떨어진다"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("개구리 다리와 볼타 (1780~1800)", "갈바니는 서로 다른 금속 두 개를 대면 죽은 개구리 다리가 꿈틀거리는 것을 보고 ‘동물 전기’라 생각했다. 볼타는 전기가 두 금속과 그 사이의 젖은 물질에서 생긴다고 보고 아연·구리 원판과 소금물에 적신 천을 쌓은 ‘볼타 전퇴’를 만들었다(1800). 전압의 단위 볼트(V)가 그의 이름에서 왔다.")}
        ${fact("감극제와 건전지", "망가니즈 건전지는 (+)극 둘레에 이산화 망가니즈(MnO₂)를 넣어 수소 기체가 생기지 않게 했다. 감극제를 넣어 분극을 막은 셈이다.")}
        ${fact("레몬 전지", "레몬에 아연 못과 구리 동전을 꽂으면 볼타 전지와 같은 원리로 약 0.9 V가 생긴다. 레몬의 산(H⁺)이 구리 쪽에서 전자를 받는다.")}
      </section>
      ${selCard}` },
  elec: { name: "④ 전기 분해", unit: "s", build: buildElec, update: updElec, dur: 50, stages: ST_E, cam: CAM_E[0], onStage: (i) => camFit(CAM_E[i], 1200), graph: graphElec, bind: bindElec,
    ui: (t, i) => hlRows("etab", i, (s) => s),
    meter: (t) => { const r = elecRun(t, stageIdx(t)); return ["흐른 전하량", `${Math.round(r.I * r.min * 60)} C`]; },
    panel: () => `<section class="card"><h2>전기 분해</h2>
      <p>직류 전원으로 전자를 한쪽 전극에 밀어 넣고 다른 쪽에서 빼내면, 저절로는 일어나지 않는 산화 환원 반응이 일어난다. 전기 에너지가 화학 에너지로 바뀐다.</p>${lg([[COL.e, "전자"], [COL.cu2, "Cu²⁺"], [COL.cl, "Cl⁻"], [COL.cu, "구리"], ["#e6f5a0", "염소"], ["#e8f6ff", "수소·산소"]])}
      <div class="man"><span style="min-width:52px">전류</span><input type="range" id="iSl" min="0.05" max="0.3" step="0.01"><span id="iOut" style="min-width:56px"></span></div>
      <p style="font-size:12.5px">밀대는 4단계(패러데이 법칙)의 전류를 정한다.</p></section>
      ${gCard()}
      ${stagesCard()}
      <section class="card"><h3>전지와 전기 분해</h3><table class="cmp" id="etab"><tr><th></th><th>전지</th><th>전기 분해</th></tr>
        <tr data-s="0"><td>에너지</td><td>화학 → 전기</td><td>전기 → 화학</td></tr>
        <tr data-s="1"><td>산화 전극</td><td>(−)극</td><td>(+)극 (전원의 + 에 연결)</td></tr>
        <tr data-s="1"><td>환원 전극</td><td>(+)극</td><td>(−)극 (전원의 − 에 연결)</td></tr>
        <tr data-s="2"><td>물의 전기 분해</td><td colspan="2">(−)극 수소 : (+)극 산소 = 2 : 1 (부피)</td></tr></table></section>
      ${eqCard("식", [[H`Q = It`, "전하량(C) = 전류(A) × 시간(s)"], [H`n(e^-) = \frac{Q}{F},\quad F \approx 96500\ \text{C/mol}`, "전자 1 mol의 전하량이 패러데이 상수"], [H`2\text{H}_2\text{O} \to 2\text{H}_2 + \text{O}_2`, "물의 전기 분해 전체 반응. 전자 4 mol이 흐르면 수소 2 mol, 산소 1 mol"], [H`\text{CuCl}_2 \to \text{Cu} + \text{Cl}_2`, "염화 구리(II) 수용액의 전기 분해"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("패러데이 (1834)", "패러데이는 전기 분해로 생기는 물질의 양이 흐른 전하량에 비례한다는 법칙을 찾았다. 전극(electrode), 양극(anode), 음극(cathode), 이온(ion)이라는 말도 그가 휴얼과 함께 만들었다.")}
        ${fact("알루미늄은 전기로 만든다", "알루미늄은 산화 알루미늄을 빙정석에 녹여 전기 분해해서 얻는다(홀–에루 공정, 1886). 그 전에는 은보다 귀한 금속이었지만 이 방법 덕분에 값싸고 흔한 금속이 되었다. 지금도 세계 전력의 몇 퍼센트가 알루미늄 생산에 쓰인다.")}
        ${fact("수소 연료와 물의 전기 분해", "태양광·풍력의 전기로 물을 전기 분해하면 이산화 탄소를 내지 않고 수소를 만들 수 있다(그린 수소). 수소 연료 전지는 거꾸로 수소와 산소로 전기를 만든다.")}
        ${fact("염소 기체는 위험하다", "염소는 독성이 강한 기체로 제1차 세계 대전에서 독가스로 쓰이기도 했다. 학교에서 염화 구리(II) 수용액을 전기 분해할 때는 환기가 잘 되는 곳에서 짧게 하고 냄새를 직접 맡지 않는다.")}
      </section>
      ${selCard}` },
  free: { name: "⑤ 직접 만들어 보기", unit: "s", build: buildFree, update: updFree, dur: 75, stages: ST_F, cam: CAM_F[0], onStage: (i) => { applyF(i); if (!NF.camFit) { NF.camFit = true; camFit(CAM_F[0], 600); } }, bind: bindFree,
    meter: () => ["전압", cellCalc().E.toFixed(2) + " V"],
    panel: () => `<section class="card"><h2>직접 만들어 보기</h2>
      <p>두 전극의 금속을 고르고 전류와 시간을 정해 보자. 표준 환원 전위가 낮은 쪽이 산화 전극(−극)이 되고, 전압은 두 전위의 차이다. 아래 <b>과제</b>를 누르면 그 과제의 처음 상태가 된다.</p>
      <div class="man"><span style="min-width:62px">왼쪽 전극</span>${Object.keys(METAL).map((k) => `<button type="button" data-ml="${k}" title="${METAL[k].n}">${k}</button>`).join("")}</div>
      <div class="man"><span style="min-width:62px">오른쪽 전극</span>${Object.keys(METAL).map((k) => `<button type="button" data-mr="${k}" title="${METAL[k].n}">${k}</button>`).join("")}</div>
      <div class="man"><span style="min-width:62px">전류</span><input type="range" id="fI" min="10" max="100" step="1"><span id="fIo" style="min-width:58px"></span></div>
      <div class="man"><span style="min-width:62px">시간</span><input type="range" id="fH" min="0" max="24" step="1"><span id="fHo" style="min-width:58px"></span></div>
      <div id="fOut" class="eq" style="font-size:13.5px;line-height:1.85"></div></section>
      <section class="card"><h3>표준 환원 전위</h3><canvas id="graph" class="gr" width="500" height="520"></canvas><p style="font-size:12.5px">25 °C, 1 M 기준 값. 금속판은 2.6 cm × 8 cm, 두께 0.67 mm이고 절반 남짓이 용액에 잠긴다. 용액은 1 M, 100 mL이다.</p></section>
      <section class="card"><h3>전극의 질량 변화</h3><canvas id="graph2" class="gr" width="500" height="400"></canvas></section>
      ${stagesCard()}
      ${eqCard("식", [[H`E^\circ_{\text{전지}} = E^\circ_{\text{환원 전극}} - E^\circ_{\text{산화 전극}}`, "언제나 양수가 되도록 두 전극의 역할이 정해진다"], [H`\Delta m = \frac{It}{zF}\,M`, "I: 전류(A), t: 시간(s), z: 이온의 전하, M: 몰 질량"]])}
      <section class="card"><h3>관련된 사실</h3>
        ${fact("배를 지키는 아연 덩어리", "바닷물 속 강철 배의 몸체에 아연이나 마그네슘 덩어리를 붙여 두면, 철보다 산화되기 쉬운 이 금속이 대신 녹아 철이 녹슬지 않는다(희생 금속). 철판에 아연을 입힌 함석도 같은 원리이다.")}
        ${fact("금속의 반응성 순서", "표준 환원 전위가 낮을수록 전자를 잘 내놓아 반응성이 크다. K > Ca > Na > Mg > Al > Zn > Fe > Ni > Sn > Pb > (H) > Cu > Hg > Ag > Pt > Au. 묽은 산에 넣으면 수소보다 위쪽 금속만 수소 기체를 낸다.")}
        ${fact("은 전지", "시계와 보청기에 쓰는 단추형 은 전지는 아연과 산화 은을 이용해 약 1.55 V를 낸다. 전압이 끝까지 고르게 유지되는 것이 장점이다.")}
      </section>
      ${selCard}` },
};
