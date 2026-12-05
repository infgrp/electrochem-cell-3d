
// ═════════════════════════ ⑤ 직접 만들어 보기 ═════════════════════════
const NF = { L: "Zn", R: "Cu", I: 50, h: 12 };
const ST_F = [
  { n: "과제 1: 다니엘 전지 다시 보기", t0: 0, p: ["Zn", "Cu", 50, 12], d: H`아연–구리 전지. 표준 환원 전위가 낮은 아연이 산화 전극(−극)이 되고, 전압은 $0.34 - (-0.76) = 1.10$ V이다. 전류와 시간을 바꾸며 두 판의 질량 변화를 보자.` },
  { n: "과제 2: 가장 큰 전압 찾기", t0: 15, p: ["Mg", "Ag", 50, 12], d: H`표준 환원 전위의 차가 가장 큰 두 금속을 고르면 전압이 가장 크다. 마그네슘–은: $0.80 - (-2.37) = 3.17$ V. (실제 마그네슘은 물과도 반응해 측정값은 이보다 작다.)` },
  { n: "과제 3: 구리가 (−)극이 될 때", t0: 30, p: ["Cu", "Ag", 50, 12], d: H`구리–은 전지에서는 구리가 산화된다! 어느 전극이 (−)극이 될지는 금속 하나로 정해지지 않고 <b>짝이 되는 금속과 비교해서</b> 정해진다. 전압은 $0.80 - 0.34 = 0.46$ V.` },
  { n: "과제 4: 계수를 곱해도 전압은 그대로", t0: 45, p: ["Zn", "Ag", 50, 12], d: H`$\text{Zn} + 2\text{Ag}^+ \to \text{Zn}^{2+} + 2\text{Ag}$. 은 이온의 반쪽 반응에 2를 곱해도 표준 환원 전위는 곱하지 않는다 — 전위는 물질의 양과 상관없는 값이다. $0.80 - (-0.76) = 1.56$ V. 그러나 같은 전하량에서 붙는 은의 몰수는 녹는 아연의 2배이다.` },
  { n: "과제 5: 같은 금속이면?", t0: 60, p: ["Cu", "Cu", 50, 12], d: H`두 전극이 같은 금속이고 용액의 농도도 같으면 전위차가 0이어서 전류가 흐르지 않는다. 전지가 되려면 <b>전자를 내놓으려는 경향이 다른</b> 두 전극이 필요하다.` }];
const CAM_F = [[v3(0, 3.6, 0), 34, -Math.PI / 2 - 0.22, 1.3]];
function cellCalc() {
  const L = METAL[NF.L], R = METAL[NF.R], same = NF.L === NF.R, dir = R.E > L.E ? 1 : -1, an = dir > 0 ? NF.L : NF.R, ca = dir > 0 ? NF.R : NF.L, A = METAL[an], Cc = METAL[ca];
  const E = same ? 0 : Math.abs(R.E - L.E), ne = same ? 0 : ((NF.I / 1000) * NF.h * 3600) / FAR, dA = (ne / A.z) * A.M, dC = (ne / Cc.z) * Cc.M;
  return { same, dir, an, ca, A, Cc, E, ne, dA, dC, Q: ne * FAR };
}
function eqnOf(c) {
  if (c.same) return "반응이 일어나지 않는다";
  const a = c.an, k = c.ca, l = c.A.z / c.Cc.z, ion = (m) => METAL[m].ion, n = l > 1 ? String(l) : "";   // 은은 늘 환원 전극이라 l 은 1 또는 2
  return "$\\text{" + a + "} + " + n + ion(k) + " \\to " + ion(a) + " + " + n + "\\text{" + k + "}$";
}
function buildFree() { sweep(); setGlow(); NF.o = []; NF.tg = []; NF.key = ""; }
function setupF() {
  dropObjs(NF.o); clearTagsOf(NF.tg); NF.o = []; NF.tg = []; NF.key = NF.L + NF.R;
  const C = (NF.C = buildCell(NF.L, NF.R, NF.o, NF.tg)); cellTags(C, NF.tg);
  NF.tA = tag("", () => (NF.L !== NF.R ? v3(XL - 2.3, 4.75, 0) : null), "hot"); NF.tB = tag("", () => (NF.L !== NF.R ? v3(XR + 2.3, 4.75, 0) : null), "hot"); NF.tg.push(NF.tA, NF.tB);
  NF.tE = tag("", () => (NF.L !== NF.R ? v3(-3.6, WY + 1.25, 0) : null), "hot"); NF.tg.push(NF.tE);
  NF.mk = "";
}
function updFree(t, dt) {
  WT += dt; if (NF.L + NF.R !== NF.key) setupF();
  const c = cellCalc(), C = NF.C, on = !c.same, mL = c.dir > 0 ? -c.dA : c.dC, mR = c.dir > 0 ? c.dC : -c.dA;
  const fr = (k, dm) => clamp(dm / (plateMass(k) * SUB), -0.95, 1.5);
  cellAnim(C, { on: on ? 1 : 0, sw: 1, dir: c.dir, br: 0, bulb: on ? clamp(c.E / 2.2) * clamp(NF.I / 60) : 0, Vtxt: c.E.toFixed(2) + " V", showCur: on, bridgeIons: on, ions: on, sp: 0.5 + NF.I / 40, frL: fr(NF.L, mL), frR: fr(NF.R, mR) }, t);
  // 환원 전극 쪽 용액: 금속 이온이 줄어 색이 옅어진다(처음 0.1 mol)
  const used = (k) => (c.same || k !== c.ca ? 0 : c.ne / METAL[k].z / 0.1);
  [[C.lqL, NF.L], [C.lqR, NF.R]].forEach(([lq, k]) => { const Mt = METAL[k], u = clamp(used(k)); lq.set(k === "Cu" ? mixC("#bcd8ff", Mt.sc, 0.35 + 0.65 * (1 - u)) : Mt.sc, Mt.sa * (1 - 0.6 * u)); });
  const mk = NF.L + NF.R; if (mk !== NF.mk) { NF.mk = mk; NF.tA.el.textContent = c.dir > 0 ? "산화 전극 (−극)" : "환원 전극 (+극)"; NF.tB.el.textContent = c.dir > 0 ? "환원 전극 (+극)" : "산화 전극 (−극)"; NF.tE.el.textContent = c.dir > 0 ? "전자 e⁻ →" : "← 전자 e⁻"; }
}
function applyF(i) { const p = ST_F[i].p; NF.L = p[0]; NF.R = p[1]; NF.I = p[2]; NF.h = p[3]; syncFree(true); }
function syncFree(sl) {
  if (!$("fI")) return; const c = cellCalc();
  if (sl) { $("fI").value = NF.I; $("fH").value = NF.h; }
  $("fIo").textContent = NF.I + " mA"; $("fHo").textContent = NF.h + " 시간";
  $("panel").querySelectorAll("[data-ml]").forEach((b) => b.classList.toggle("on", b.dataset.ml === NF.L)); $("panel").querySelectorAll("[data-mr]").forEach((b) => b.classList.toggle("on", b.dataset.mr === NF.R));
  const A = c.A, Cc = c.Cc, zs = (z) => (z === 1 ? "" : String(z));
  $("fOut").innerHTML = c.same ? `<b style="color:#ff8a7a">전압 0 V</b> — 두 전극이 같아 전자가 흐르지 않는다.` :
    `<b style="color:#66e09a">전압 ${c.E.toFixed(2)} V</b> = $${Cc.E.toFixed(2)} - (${A.E.toFixed(2)})$<br>` +
    `(−)극 ${A.n}: $\\text{${c.an}} \\to ${A.ion} + ${zs(A.z)}e^-$<br>` +
    `(+)극 ${Cc.n}: $${Cc.ion} + ${zs(Cc.z)}e^- \\to \\text{${c.ca}}$<br>전체: ${eqnOf(c)}<br>` +
    `전하량 $Q = It = ${(NF.I / 1000).toFixed(3)} \\times ${NF.h * 3600} = ${Math.round(c.Q)}$ C → 전자 ${c.ne.toFixed(4)} mol<br>` +
    `${A.n}판 <b>−${c.dA.toFixed(2)} g</b> · ${Cc.n}판 <b>+${c.dC.toFixed(2)} g</b>`;
  math($("fOut")); lastT = -1; graphFree();
}
function ladder(g, W, Hh, an, ca, opt = {}) {
  // 세로축을 끊어 그린다: −0.9 ~ +1.0 V 는 같은 간격, 그 아래(마그네슘)는 끊김 표시 아래에 둔다
  const F = "'Noto Sans KR', sans-serif", T = opt.T ?? 92, Bm = Hh - 22, yb = Bm - 64, Y = (e) => (e < -1 ? Bm - 8 : yb - ((yb - T) * (e + 0.9)) / 1.9), xl = 160, xw = 110;
  g.strokeStyle = "#7c8ea4"; g.lineWidth = 2; g.beginPath(); g.moveTo(xl - 6, T - 8); g.lineTo(xl - 6, yb + 10); g.moveTo(xl - 6, Bm - 22); g.lineTo(xl - 6, Bm); g.stroke();
  g.beginPath(); g.moveTo(xl - 14, yb + 10); g.lineTo(xl + 2, yb + 4); g.moveTo(xl - 14, Bm - 16); g.lineTo(xl + 2, Bm - 22); g.stroke();
  g.font = `23px ${F}`; g.fillStyle = "#dfe8f5"; g.textAlign = "left"; g.fillText(opt.title || "표준 환원 전위 (V)", 14, 28); g.font = `17px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("위로 갈수록 전자를 잘 받는다(환원되기 쉽다)", 14, 56);
  g.setLineDash([6, 6]); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 2; g.beginPath(); g.moveTo(xl, Y(0)); g.lineTo(xl + xw, Y(0)); g.stroke(); g.setLineDash([]);
  g.font = `14px ${F}`; g.fillStyle = "#9fb3cc"; g.textAlign = "left"; g.fillText("H⁺/H₂", xl + 3, Y(0) - 5); g.fillText("0.00", xl + xw + 10, Y(0) - 1);
  Object.entries(METAL).forEach(([k, m]) => { const y = Y(m.E), dy = k === "Pb" ? 11 : 6, hi = k === an || k === ca, col = k === an ? COL.ox : k === ca ? COL.red : "#7c8ea4";
    g.strokeStyle = col; g.lineWidth = hi ? 5 : 3; g.beginPath(); g.moveTo(xl, y); g.lineTo(xl + xw, y); g.stroke();
    g.font = `${hi ? "bold 20px" : "18px"} ${F}`; g.fillStyle = hi ? "#fff" : "#a9b9cc"; g.textAlign = "right"; g.fillText(`${m.n} ${k}`, xl - 14, y + dy);
    g.textAlign = "left"; g.fillStyle = col; g.fillText(fx(m.E, 2), xl + xw + 10, y + dy); });
  if (an && ca && an !== ca) { const x = xl + xw / 2, ya = Y(METAL[an].E), yc = Y(METAL[ca].E); g.strokeStyle = "#ffd24a"; g.fillStyle = "#ffd24a"; g.lineWidth = 3; g.beginPath(); g.moveTo(x, ya - 6); g.lineTo(x, yc + 16); g.stroke(); g.beginPath(); g.moveTo(x, yc + 5); g.lineTo(x - 9, yc + 19); g.lineTo(x + 9, yc + 19); g.fill();
    const ym = clamp((ya + yc) / 2, T + 30, Bm - 30); g.font = `bold 24px ${F}`; g.textAlign = "left"; g.fillText(`${Math.abs(METAL[ca].E - METAL[an].E).toFixed(2)} V`, xl + xw + 80, ym + 4); g.font = `16px ${F}`; g.fillStyle = "#9fb3cc"; g.fillText("= 전지의 전압", xl + xw + 80, ym + 28);
    g.fillStyle = COL.ox; g.fillText("(−)극", xl + xw + 80, ya + 6 > ym - 30 && ya + 6 < ym + 40 ? ya + 46 : ya + 6); g.fillStyle = COL.red; g.fillText("(+)극", xl + xw + 80, yc + 6 > ym - 30 && yc + 6 < ym + 40 ? yc - 28 : yc + 6); }
  g.textAlign = "left";
}
function graphFree() {
  const c = cellCalc(), cv = $("graph"); if (cv) { const g = cv.getContext("2d"); g.clearRect(0, 0, cv.width, cv.height); ladder(g, cv.width, cv.height, c.same ? null : c.an, c.same ? null : c.ca); }
  const c2 = $("graph2"); if (!c2) return; const g = c2.getContext("2d"), W = c2.width, Hh = c2.height, F = "'Noto Sans KR', sans-serif"; g.clearRect(0, 0, W, Hh);
  const L = 70, R = W - 18, T = 82, Bm = Hh - 64, per = (h) => (c.same ? 0 : ((NF.I / 1000) * h * 3600) / FAR);
  const top = Math.max(1, Math.ceil(Math.max((per(24) / c.Cc.z) * c.Cc.M, (per(24) / c.A.z) * c.A.M) * 1.1)), st = top <= 4 ? 1 : top <= 10 ? 2 : 5, yt = [];
  for (let v = -Math.ceil(top / st) * st; v <= top + 1e-9; v += st) yt.push([v, (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v)]);
  const A = axes(g, W, Hh, L, R, T, Bm, 0, 24, yt[0][0], yt[yt.length - 1][0], [[0, "0"], [6, "6"], [12, "12"], [18, "18"], [24, "24"]], yt, "시간 (h)", 0);
  if (!c.same) { curve(g, (h) => (per(h) / c.Cc.z) * c.Cc.M, 0, 24, A.X, A.Y, COL.red, 4, 60); curve(g, (h) => -(per(h) / c.A.z) * c.A.M, 0, 24, A.X, A.Y, COL.ox, 4, 60);
    [c.dC, -c.dA].forEach((v) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(A.X(NF.h), A.Y(v), 7, 0, 2 * Math.PI); g.fill(); }); }
  g.font = `23px ${F}`; g.fillStyle = "#dfe8f5"; g.fillText("전극의 질량 변화 (g)", 14, 28); g.font = `18px ${F}`; g.fillStyle = COL.red; g.fillText(`━ ${c.Cc.n}판 (붙는다)`, 14, 56); g.fillStyle = COL.ox; g.fillText(`━ ${c.A.n}판 (녹는다)`, 230, 56);
}
function bindFree() {
  $("panel").querySelectorAll("[data-ml]").forEach((b) => (b.onclick = () => { NF.L = b.dataset.ml; setPlay(false); syncFree(); }));
  $("panel").querySelectorAll("[data-mr]").forEach((b) => (b.onclick = () => { NF.R = b.dataset.mr; setPlay(false); syncFree(); }));
  $("fI").oninput = (e) => { NF.I = +e.target.value; syncFree(); }; $("fH").oninput = (e) => { NF.h = +e.target.value; syncFree(); };
  syncFree(true); setPlay(false);
}
