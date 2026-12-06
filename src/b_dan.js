
// ═════════════════════════ 전지 만들기(①·②·⑤ 공용) ═════════════════════════
const XL = -6.5, XR = 6.5, BK_D = 6.6, BK_H = 7.2, PLY = YB + 0.6 + PL_H / 2, WY = 8;
// 위쪽 회로: 왼쪽 판 → 스위치 → 전구 → 오른쪽 판, 그리고 전지 양 끝에 걸친 전압계
function circuitTop(xL, xR, swX, bX, o, tg, jx) {
  const top = PLY + PL_H / 2 - 0.1;
  const clipM = solidMat("#c23b3b", { e: 0.2, s: 0.6 }), clipK = solidMat("#2a2f38", { e: 0.12, s: 0.6 });
  [[xL, clipK], [xR, clipM]].forEach(([x, m]) => { const c = box(0.7, 0.55, 0.62, v3(x, top - 0.05, 0), m, INFO.clip); noGlow(c); o.push(c); });
  const sw = knife(v3(swX, WY - 0.3, 0), INFO.sw); o.push(...sw.objs);
  const bl = bulb(v3(bX, WY, 0), INFO.bulb); o.push(...bl.objs);
  const P = [v3(xL, top, 0), v3(xL, WY, 0), v3(swX - 1, WY, 0), v3(swX + 1, WY, 0), v3(bX - 0.4, WY, 0), v3(bX + 0.4, WY, 0), v3(xR, WY, 0), v3(xR, top, 0)];
  o.push(wireC([P[0], P[1], P[2]], "#2a2f38", INFO.wire), wireC([v3(swX + 1.15, WY, 0), P[4]], "#c23b3b", INFO.wire), wireC([P[5], P[6], P[7]], "#c23b3b", INFO.wire));
  const mt = meterBox(v3(0, WY + 3.6, 0), 3.4, 2, INFO.meter); o.push(...mt.objs);
  const jL = v3(-jx, WY, 0), jR = v3(jx, WY, 0);
  o.push(wireC([jL, v3(jL.x, WY + 2.9, 0), v3(-1.09, WY + 2.9, -0.4)], "#2a2f38", INFO.wire, 0.06), wireC([jR, v3(jR.x, WY + 2.9, 0), v3(1.09, WY + 2.9, -0.4)], "#c23b3b", INFO.wire, 0.06));
  [jL, jR].forEach((p) => { const d = ball(0.26, p, solidMat("#d7b25a", { e: 0.2 }), null, 12); noGlow(d); o.push(d); });
  tg.push(tag("전압계", v3(0, WY + 5.05, 0), "dim"));
  return { P, sw, bl, mt };
}
function bridgePath(xa, xb, z, yb = -1.7, yt = 4.8, rc = 1.1) {
  const P = [v3(xa, yb, z)]; for (let i = 0; i <= 8; i++) { const a = Math.PI - (i / 8) * (Math.PI / 2); P.push(v3(xa + rc + rc * Math.cos(a), yt - rc + rc * Math.sin(a), z)); }
  for (let i = 0; i <= 8; i++) { const a = Math.PI / 2 - (i / 8) * (Math.PI / 2); P.push(v3(xb - rc + rc * Math.cos(a), yt - rc + rc * Math.sin(a), z)); }
  P.push(v3(xb, yb, z)); return P;
}
// 두 반쪽 전지: Lk(왼쪽)와 Rk(오른쪽) 금속. 반환: 판·용액·염다리·회로·알갱이
function buildCell(Lk, Rk, o, tg, opt = {}) {
  const C = { Lk, Rk, o, tg, fade: [], fadeM: [] };
  o.push(bench());
  [[XL, Lk], [XR, Rk]].forEach(([x, k], s) => {
    const bk = beaker(x, 0, BK_D, BK_H, INFO.beaker); o.push(...bk); C.fadeM.push(...bk);
    const Mt = METAL[k], lq = new Liquid(x, 0, BK_D - 0.2, YB + 0.07, YL, Mt.sc, Mt.sa, INFO["sol" + k] || INFO.sol); o.push(lq); C[s ? "lqR" : "lqL"] = lq;
    const pl = new Plate(Mt.col, v3(x, PLY, 0), INFO["pl" + k] || INFO.plate); o.push(pl); C[s ? "plR" : "plL"] = pl;
  });
  // 염다리
  const bp = bridgePath(XL + 1.9, XR - 1.9, 1.7); C.bp = bp; const bn = new B.TransformNode("bridge", scene); o.push(bn); C.bn = bn;
  const gm = glassMat(); const bt = lowPick(tube(bp, () => 0.46, gm, INFO.bridge, 20), 2); bt.parent = bn; noGlow(bt); o.push(bt);
  const jm = keep(new B.StandardMaterial("gel", scene)); jm.diffuseColor = new C3(0.95, 0.95, 0.92); jm.emissiveColor = new C3(0.25, 0.25, 0.24); jm.alpha = 0.3; jm.backFaceCulling = false; jm.disableDepthWrite = true; C.gel = jm;
  const gt = lowPick(tube(bp, () => 0.37, jm, INFO.bridge, 16)); gt.parent = bn; noGlow(gt); o.push(gt); C.fadeM.push(bt, gt);
  [bp[0], bp[bp.length - 1]].forEach((p) => { const c = cyl(0.78, 0.4, p.add(v3(0, 0.05, 0)), solidMat("#f4f1e6", { e: 0.25, s: 0.1 }), INFO.bridge, { tess: 20 }); c.parent = bn; noGlow(c); o.push(c); });
  C.brK = new PathFlow(bp, 22, COL.k, 0.15, INFO.K, { jit: 0.45, e: 0.3 }); C.brN = new PathFlow(bp, 22, COL.no3, 0.16, INFO.NO3, { jit: 0.45, e: 0.3 });
  [C.brK, C.brN].forEach((f) => { f.b.d.m.parent = bn; o.push(f.b); });
  // 위쪽 회로
  const ct = circuitTop(XL, XR, -2.6, 1.6, o, tg, 4.9); Object.assign(C, ct);
  C.flow = new PathFlow(ct.P, 30, COL.e, 0.17, INFO.e); o.push(C.flow.b);
  // 전류 방향 화살표(전자와 반대)
  C.arr = [arrowMesh(COL.cur), arrowMesh(COL.cur), arrowMesh(COL.cur), arrowMesh(COL.cur)]; o.push(...C.arr);
  // 용액 속 이온: 산화 전극에서 녹아 나오는 이온, 환원 전극으로 다가가는 이온
  C.ionA = new Balls(16, null, { e: 0.35, seg: 12 }); C.ionC = new Balls(16, null, { e: 0.35, seg: 12 }); o.push(C.ionA, C.ionC);
  return C;
}
// 매 프레임: s = { on(0~1 회로), dir(+1: 왼→오), sp(빠르기), br(염다리 0~1 들림), V, bulb, frL, frR, ions }
function cellAnim(C, s, t) {
  C.sw.set(s.sw ?? s.on); C.bl.set(s.bulb ?? 0); C.mt.set(s.Vtxt, s.sub);
  const ph = WT * (s.sp ?? 1.6) * s.dir; C.flow.set(ph, s.on > 0.5);
  const cur = s.on > 0.5 && s.showCur; C.arr.forEach((m) => m.setEnabled(cur));
  if (cur) { const d = s.dir, top = WY + 0.62; placeArrow(C.arr[0], v3(XL - 0.62, 6.2, 0), v3(0, -d, 0)); placeArrow(C.arr[1], v3(-5.2, top, 0), v3(-d, 0, 0)); placeArrow(C.arr[2], v3(4.6, top, 0), v3(-d, 0, 0)); placeArrow(C.arr[3], v3(XR + 0.62, 6.2, 0), v3(0, d, 0)); }
  // 들어 올려(비커 테두리보다 높이) 90° 돌리며 오른쪽 비커 너머로 옮긴 뒤 책상 위에 세워 둔다 — 어느 비커에도 닿지 않는다
  const bb = s.br || 0, mv = smooth(0.35, 0.7, bb); C.bn.position.set(11.6 * mv, 6.2 * smooth(0, 0.35, bb) - 8.35 * smooth(0.7, 1, bb), 0.5 * mv); C.bn.rotation.y = (Math.PI / 2) * mv;
  const bOn = s.on > 0.5 && !(s.br > 0.02) && s.bridgeIons;
  C.brK.set(WT * 0.55 * s.dir, bOn); C.brN.set(-WT * 0.55 * s.dir, bOn);
  if (s.frL !== undefined) C.plL.change(s.frL, METAL[C.Lk].dep); if (s.frR !== undefined) C.plR.change(s.frR, METAL[C.Rk].dep);
  // 이온: 산화 전극에서 바깥으로, 환원 전극 쪽으로
  const xa = s.dir > 0 ? XL : XR, xc = s.dir > 0 ? XR : XL, ka = s.dir > 0 ? C.Lk : C.Rk, kc = s.dir > 0 ? C.Rk : C.Lk, ionOn = s.on > 0.5 && s.ions && !(s.br > 0.02);
  for (let k = 0; k < 16; k++) {
    if (!ionOn) { C.ionA.hide(k); C.ionC.hide(k); continue; }
    const p = frac(hsh(k, 1) + WT * 0.22), sd = hsh(k, 6) < 0.5 ? -1 : 1, y = YB + 0.9 + hsh(k, 2) * (YL - YB - 1.5), x = (hsh(k, 3) - 0.5) * 2.2, a = Math.sin(Math.PI * p);
    C.ionA.put(k, v3(xa + x, y + 0.3 * p, sd * (0.3 + 2.0 * p)), 0.16 * a, ka === "Cu" ? COL.cu2 : COL.zn2);
    C.ionC.put(k, v3(xc + x, y - 0.2 * p, sd * (0.3 + 2.0 * (1 - p))), 0.16 * a, kc === "Cu" ? COL.cu2 : "#e8f0ff");
  }
  C.ionA.flush(); C.ionC.flush();
}
const nernst = (E0, z, qa, qc) => E0 - (0.0592 / z) * Math.log10(Math.max(1e-6, qa) / Math.max(1e-6, qc));

// ═════════════════════════ ① 다니엘 전지 ═════════════════════════
const ND = {};
const ZN0 = plateMass("Zn"), CU0 = plateMass("Cu");
const ST_D = [
  { n: "다니엘 전지의 구조", t0: 0, d: H`아연판을 황산 아연($\text{ZnSO}_4$) 수용액에, 구리판을 황산 구리(II)($\text{CuSO}_4$) 수용액에 넣고 두 용액을 <b>염다리</b>($\text{KNO}_3$)로 잇는다. 스위치가 열려 있어도 전압계는 두 전극 사이의 전압 <b>1.10 V</b>를 가리킨다.` },
  { n: "스위치를 닫으면", t0: 8, d: H`아연이 전자를 내놓고 $\text{Zn}^{2+}$ 이 되어 녹아 나간다(<b>산화</b>). 전자는 도선을 따라 구리판으로 가서 $\text{Cu}^{2+}$ 에게 넘어가고, $\text{Cu}^{2+}$ 는 구리가 되어 붙는다(<b>환원</b>). 전류(노란 화살표)는 전자와 반대 방향으로 흐른다.` },
  { n: "염다리의 구실", t0: 18, d: H`아연 쪽 용액에는 $\text{Zn}^{2+}$ 이 늘어 (+)전하가, 구리 쪽 용액에는 $\text{Cu}^{2+}$ 가 줄어 (−)전하가 남으려 한다. 염다리의 $\text{NO}_3^-$(주황)은 아연 쪽으로, $\text{K}^+$(보라)는 구리 쪽으로 옮겨 가 두 용액의 전하 균형을 맞춘다.` },
  { n: "시간이 지나면", t0: 28, d: H`50 mA로 약 54시간 동안 전자 0.1 mol이 흐르면 아연판은 3.27 g 가벼워지고 구리판은 3.18 g 무거워진다. $\text{Cu}^{2+}$ 가 절반으로 줄어 푸른색이 옅어지고, 전압은 조금(1.10 → 1.09 V) 줄어든다.` },
  { n: "염다리를 빼면", t0: 40, d: H`염다리를 빼면 두 용액 사이에 이온이 지나갈 길이 끊겨 회로가 열린다. 전자가 더 흐르지 못해 전구가 꺼지고, 전압계도 0 V를 가리킨다. 염다리는 <b>회로를 완성</b>하고 <b>전하 균형</b>을 맞추는 부품이다.` }];
const CAM_D = [[v3(0, 3.6, 0), 34, -Math.PI / 2 - 0.22, 1.3], [v3(0, 4.2, 0), 33, -Math.PI / 2 - 0.1, 1.26], [v3(0, 4.6, 0), 34, -Math.PI / 2 + 0.3, 1.24], [v3(0, 3.6, 0), 37, -Math.PI / 2 + 0.85, 1.24], [v3(3.6, 4.4, 0), 40, -Math.PI / 2 - 0.12, 1.28]];
function cellTags(C, tg) {
  const L = METAL[C.Lk], R = METAL[C.Rk];
  tg.push(tag(`${L.n}판`, v3(XL - 2.3, 5.7, 0), "val"), tag(`${R.n}판`, v3(XR + 2.3, 5.7, 0), "val"));
  tg.push(tag(`${L.sol} 수용액`, v3(XL, YB + 0.5, -3.4), "dim"), tag(`${R.sol} 수용액`, v3(XR, YB + 0.5, -3.4), "dim"));
  tg.push(tag("염다리 (KNO₃)", () => (C.bn.position.y > 0.5 || C.bn.position.x > 0.5 ? v3(C.bn.position.x + 1.7, 5.75 + C.bn.position.y, C.bn.position.z) : v3(0, 5.75, 1.7)), "val"));
}
function dQ(t) { return t < 28 ? 0 : smooth(29, 38.5, t); }   // 시간이 지나는 정도(0~1): 전자 0.1 mol 까지
function buildDan() {
  sweep(); setGlow(); dropObjs(ND.o); for (const k in ND) delete ND[k]; ND.o = []; ND.tg = [];
  const C = (ND.C = buildCell("Zn", "Cu", ND.o, ND.tg)); cellTags(C, ND.tg);
  ND.tg.push(tag("산화 전극 (−극)", v3(XL - 2.3, 4.75, 0), "hot"), tag("환원 전극 (+극)", v3(XR + 2.3, 4.75, 0), "hot"));
  ND.tg.push(tag(H`$\text{Zn} \to \text{Zn}^{2+} + 2e^-$`, win(8, 99, () => v3(XL, -1.6, -3.6)), "big"), tag(H`$\text{Cu}^{2+} + 2e^- \to \text{Cu}$`, win(8, 99, () => v3(XR, -1.6, -3.6)), "big"));
  ND.tg.push(tag("전자 e⁻ →", win(8, 40, () => v3(-4.6, WY + 1.25, 0)), "hot"), tag("← 전류", win(8, 40, () => v3(4.4, WY + 1.25, 0)), "na"));
  ND.tg.push(tag("NO₃⁻ ← 아연 쪽으로", win(18, 28, () => v3(-3.2, 3.2, 1.7)), "val"), tag("구리 쪽으로 → K⁺", win(18, 28, () => v3(3.2, 3.2, 1.7)), "val"));
  ND.tg.push(tag("", () => (TL.t >= 28 && TL.t < 40 ? v3(XL - 3.2, WY + 4.4, 0) : null), "big"));
  ND.clock = ND.tg[ND.tg.length - 1];
}
function danState(t) {
  const k = dQ(t), ne = 0.1 * k, zn = ZN0 - (ne / 2) * 65.38, cu = CU0 + (ne / 2) * 63.55, cCu = 1 - ne / 2 / 0.1, cZn = 1 + ne / 2 / 0.1;
  const br = smooth(40.5, 44.5, t), on = t >= 8.6 ? 1 : 0, E = br > 0.06 ? 0 : nernst(1.1, 2, cZn, cCu);
  return { k, ne, zn, cu, cCu, cZn, br, on, E, hrs: (ne * FAR) / 0.05 / 3600 };
}
function updDan(t, dt) {
  WT += dt; const C = ND.C, s = danState(t), sw = smooth(8, 8.6, t), flow = s.on && s.br < 0.02;
  cellAnim(C, { on: flow ? 1 : 0, sw, dir: 1, br: s.br, bulb: flow ? 0.55 : 0, Vtxt: s.E.toFixed(2) + " V", showCur: t < 40, bridgeIons: t >= 18 && t < 40, ions: true, frL: -((ZN0 - s.zn) / (ZN0 * SUB)), frR: (s.cu - CU0) / (CU0 * SUB) }, t);
  C.lqR.set(mixC("#bcd8ff", METAL.Cu.sc, 0.35 + 0.65 * s.cCu), METAL.Cu.sa * (0.45 + 0.55 * s.cCu));
  if (ND.clock) ND.clock.el.textContent = `지난 시간 약 ${Math.round(s.hrs)}시간 · 아연판 ${s.zn.toFixed(2)} g · 구리판 ${s.cu.toFixed(2)} g`;
}
