
// ═════════════════════════ ④ 전기 분해 ═════════════════════════
const NE = { I: 0.2 };
const EX = 2.2, GV = 22400;   // 전극 위치, 0 °C·1기압에서 기체 1 mol 의 부피(mL)
const ST_E = [
  { n: "전기 분해 장치", t0: 0, k: "cu", d: H`전지는 저절로 일어나는 산화 환원 반응으로 전기를 만든다. 거꾸로 <b>전기 분해</b>는 직류 전원으로 전자를 밀어 넣어 저절로는 일어나지 않는 반응을 일으킨다. 염화 구리(II)($\text{CuCl}_2$) 수용액에 탄소 전극 두 개를 꽂았다.` },
  { n: "(−)극에는 구리, (+)극에는 염소", t0: 6, k: "cu", d: H`전원의 (−)극에 이은 전극으로 전자가 밀려 들어와 $\text{Cu}^{2+}$ 가 전자를 받아 구리로 붙는다(<b>환원</b>). (+)극에 이은 전극에서는 $\text{Cl}^-$ 이 전자를 내놓고 염소 기체가 된다(<b>산화</b>). 0.5 A로 30분 흘리면 구리 0.30 g, 염소 약 105 mL(0 °C, 1기압)가 생긴다.` },
  { n: "물의 전기 분해", t0: 21, k: "w", d: H`황산 나트륨($\text{Na}_2\text{SO}_4$)을 조금 녹인 물에 BTB 용액을 넣고 전기 분해한다. (−)극에서는 물이 환원되어 <b>수소</b>와 $\text{OH}^-$ 가(파랗게 변함), (+)극에서는 물이 산화되어 <b>산소</b>와 $\text{H}^+$ 이(노랗게 변함) 생긴다. 기체의 부피비는 수소 : 산소 = <b>2 : 1</b>.` },
  { n: "패러데이 법칙", t0: 36, k: "w", d: H`생기는 물질의 양은 흐른 전하량 $Q = It$ 에 비례한다. 전자 1 mol의 전하량은 96500 C(패러데이 상수)이다. 설명판의 밀대로 전류를 바꿔 기체가 생기는 빠르기를 비교해 보자.` }];
const CAM_E = [[v3(0, 3.0, 0), 28, -Math.PI / 2 - 0.25, 1.3], [v3(0, 2.8, 0), 26, -Math.PI / 2 + 0.2, 1.3], [v3(1.8, 2.4, 0), 28, -Math.PI / 2 - 0.2, 1.32], [v3(1.8, 2.4, 0), 28, -Math.PI / 2 + 0.15, 1.3]];
// 시간(분)과 전류
function elecRun(t, i) {
  const s = ST_E[i], tau = t - s.t0;
  if (i === 0) return { I: 0, min: 0 };
  if (i === 1) return { I: 0.5, min: 30 * clamp((tau - 1) / 12.5) };
  if (i === 2) return { I: 0.2, min: 30 * clamp((tau - 1) / 12.5) };
  return { I: NE.I, min: 20 * clamp((tau - 0.5) / 12.5) };
}
const neOf = (r) => (r.I * r.min * 60) / FAR;
function disposeE() { dropObjs(NE.objs); NE.objs = []; clearTagsOf(NE.tg); NE.tg = []; }
function supply(pos, info, o) {
  const b = box(4.2, 2.4, 2, pos, solidMat("#3b4656", { e: 0.08, s: 0.4 }), info); noGlow(b); o.push(b);
  const dt = keep(new B.DynamicTexture("ps", { width: 512, height: 200 }, scene, true)), sm = keep(new B.StandardMaterial("pss", scene)); sm.diffuseTexture = dt; sm.emissiveTexture = dt; sm.disableLighting = true;
  const sc = B.MeshBuilder.CreatePlane("pss", { width: 2.6, height: 1.0 }, scene); sc.position = pos.add(v3(-0.4, 0.4, -1.01)); sc.material = sm; sc.isPickable = false; o.push(sc, dt, sm);
  const tR = cyl(0.42, 0.4, pos.add(v3(1.3, -0.6, -1.15)), solidMat("#d23b3b", { e: 0.25 }), null, { rx: Math.PI / 2, tess: 20 }), tK = cyl(0.42, 0.4, pos.add(v3(-1.3, -0.6, -1.15)), solidMat("#222831", { e: 0.2 }), null, { rx: Math.PI / 2, tess: 20 }); o.push(tR, tK);
  const kb = cyl(0.55, 0.3, pos.add(v3(1.4, 0.4, -1.1)), solidMat("#c9d2de", { e: 0.1 }), null, { rx: Math.PI / 2, tess: 24 }); o.push(kb);
  let last = ""; return { pP: pos.add(v3(1.3, -0.6, -1.35)), pN: pos.add(v3(-1.3, -0.6, -1.35)), set(txt) { if (txt === last) return; last = txt; const g = dt.getContext(); g.fillStyle = "#101a10"; g.fillRect(0, 0, 512, 200); g.fillStyle = "#ffb35c"; g.font = "bold 104px Consolas, monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 104); dt.update(); } };
}
function setupE(key) {
  disposeE(); NE.key = key; const o = NE.objs, tg = NE.tg;
  o.push(bench());
  if (key === "cu") {
    const bk = beaker(0, 0, 8.6, BK_H, INFO.beaker); o.push(...bk); NE.lq = new Liquid(0, 0, 8.4, YB + 0.07, YL, "#16a6b6", 0.58, INFO.cucl2); o.push(NE.lq);
    const cm = solidMat("#2c2f35", { e: 0.06, s: 0.35 }); [-EX, EX].forEach((x) => { const r = cyl(0.6, 8, v3(x, PLY, 0), cm, INFO.carbon, { tess: 32 }); noGlow(r); o.push(r); });
    // (−)극에 붙는 구리 껍질(울퉁불퉁)
    const sh = B.MeshBuilder.CreateCylinder("cuSh", { diameter: 0.66, height: YL - (PLY - 4) - 0.1, tessellation: 40, subdivisions: 30, updatable: true }, scene);
    const p = sh.getVerticesData(B.VertexBuffer.PositionKind); for (let k = 0; k < p.length; k += 3) { const a = Math.atan2(p[k + 2], p[k]), r = Math.hypot(p[k], p[k + 2]); if (r < 0.01) continue; const f = 1 + 0.12 * vnoise(a * 3 + 9, p[k + 1] * 4, 3) + 0.08 * vnoise(a * 9, p[k + 1] * 11, 4); p[k] *= f; p[k + 2] *= f; }
    sh.updateVerticesData(B.VertexBuffer.PositionKind, p); const nr = []; B.VertexData.ComputeNormals(p, sh.getIndices(), nr); sh.updateVerticesData(B.VertexBuffer.NormalKind, nr);
    sh.position.set(-EX, (YL + PLY - 4) / 2 - 0.05, 0); NE.shM = solidMat("#e06a2c", { e: 0.6, s: 0.7, p: 30, a: 0.999 }); NE.shM.alpha = 0; sh.material = NE.shM;
    // 푸른 용액에 가려 구리 색이 흐려지지 않도록: 용액을 먼저 그리고(깊이 기록 없이) 그 뒤에 구리 껍질을 그린다
    NE.lq.m.alphaIndex = 1; NE.lq.s.alphaIndex = 1; NE.lq.mat.disableDepthWrite = true; NE.lq.mat2.disableDepthWrite = true; sh.alphaIndex = 5; sh.metadata = { info: INFO.cuDep }; noGlow(sh); o.push(sh); NE.sh = sh;
    NE.ps = supply(v3(0, WY + 0.6, 0), INFO.supply, o);
    const top = PLY + 4;
    NE.wN = [NE.ps.pN, v3(NE.ps.pN.x, NE.ps.pN.y - 0.2, -1.35), v3(-EX, WY - 1.2, -0.4), v3(-EX, top, 0)]; NE.wP = [v3(EX, top, 0), v3(EX, WY - 1.2, -0.4), v3(NE.ps.pP.x, NE.ps.pP.y - 0.2, -1.35), NE.ps.pP];
    o.push(wireC(NE.wN, "#2a2f38", INFO.wire), wireC(NE.wP, "#c23b3b", INFO.wire));
    NE.fN = new PathFlow(NE.wN, 14, COL.e, 0.16, INFO.e); NE.fP = new PathFlow(NE.wP, 14, COL.e, 0.16, INFO.e); o.push(NE.fN.b, NE.fP.b);
    NE.bm = bubbleMat(); NE.bm.diffuseColor = C3.FromHexString("#d8f060"); NE.bm.emissiveColor = C3.FromHexString("#5a7010"); NE.bub = new Balls(70, INFO.cl2, { mat: NE.bm, seg: 12 }); o.push(NE.bub);
    NE.ic = new Balls(30, INFO.cu2e, { e: 0.35, seg: 12 }); NE.ia = new Balls(40, INFO.cl, { e: 0.35, seg: 12 }); o.push(NE.ic, NE.ia);
    tg.push(tag("(−)극 · 환원 전극", v3(-EX - 2.4, 4.4, 0), "hot"), tag("(+)극 · 산화 전극", v3(EX + 2.4, 4.4, 0), "hot"), tag("직류 전원", v3(0, WY + 2.3, 0), "dim"), tag("CuCl₂ 수용액", v3(0, YB + 0.6, -4.6), "dim"));
    tg.push(tag(H`$\text{Cu}^{2+} + 2e^- \to \text{Cu}$`, win(6, 21, () => v3(-EX - 1.6, -2.2, -4.6)), "big"), tag(H`$2\text{Cl}^- \to \text{Cl}_2 + 2e^-$`, win(6, 21, () => v3(EX + 1.6, -2.2, -4.6)), "big"));
    tg.push(tag("구리가 붙는다", win(9, 21, () => v3(-EX - 1.7, -1.5, -0.8)), "val"), tag("염소 기체 (독성)", win(8, 21, () => v3(EX + 2.0, -0.2, -0.8)), "val"));
  } else {
    // 호프만 장치: 두 눈금관 + 가운데 저장관
    const gm = glassMat(), yb = -2.9, yt = 6.4, tb = (x, d, y0, y1) => { const c = lowPick(cyl(d, y1 - y0, v3(x, (y0 + y1) / 2, 0), gm, INFO.hof, { tess: 40 }), 2); noGlow(c); o.push(c); return c; };
    tb(-EX, 1.5, yb, yt); tb(EX, 1.5, yb, yt); tb(0, 1.1, yb, 7.0);
    const cn = cyl(1.0, 2 * EX, v3(0, yb - 0.25, 0), gm, INFO.hof, { rz: Math.PI / 2, tess: 30 }); noGlow(cn); o.push(cn);
    const rs = lowPick(ball(2.6, v3(0, 8.1, 0), gm, INFO.hof, 36), 2); noGlow(rs); o.push(rs);
    const stp = solidMat("#5a4a42", { e: 0.08, s: 0.2 }), cock = solidMat("#d8dde4", { e: 0.15, s: 0.8 });
    [-EX, EX].forEach((x) => { const s = cyl(1.3, 0.6, v3(x, yb - 0.9, 0), stp, INFO.stopper, { tess: 24 }); noGlow(s); o.push(s); const c = cyl(0.3, 0.9, v3(x, yt + 0.4, 0), cock, INFO.hof, { tess: 16 }); noGlow(c); o.push(c); const h = box(1.0, 0.18, 0.18, v3(x, yt + 0.55, 0), cock, null); noGlow(h); o.push(h); });
    const st = box(0.5, 13, 0.5, v3(0, 1.8, 1.6), solidMat("#5d6a7a", { e: 0.08, s: 0.5 }), null); const sb = box(7.5, 0.35, 1.4, v3(0, YB + 0.18, 1.6), solidMat("#5d6a7a", { e: 0.08, s: 0.5 }), null); [st, sb].forEach(noGlow); o.push(st, sb);
    [[-EX, 0.7], [EX, -0.7]].forEach(([x, dz]) => { const cl = box(1.7, 0.3, 1.6, v3(x / 2, 3.2, 0.8), solidMat("#5d6a7a", { e: 0.08 }), null); noGlow(cl); o.push(cl); });
    // 백금 전극
    const pt = solidMat("#e8ecf2", { e: 0.15, s: 1 }); [-EX, EX].forEach((x) => { const e = box(0.55, 1.1, 0.06, v3(x, yb + 0.7, 0), pt, INFO.pt); noGlow(e); o.push(e); const w = wireC([v3(x, yb + 0.15, 0), v3(x, yb - 1.1, 0)], "#e8ecf2", INFO.pt, 0.05); o.push(w); });
    // 용액
    NE.yb = yb; NE.yt = yt;
    NE.cL = new Liquid(-EX, 0, 1.32, yb, yt - 0.2, "#3fbf4f", 0.55, INFO.btb); NE.cR = new Liquid(EX, 0, 1.32, yb, yt - 0.2, "#3fbf4f", 0.55, INFO.btb); NE.cM = new Liquid(0, 0, 0.94, yb - 0.6, 6.0, "#3fbf4f", 0.55, INFO.btb); o.push(NE.cL, NE.cR, NE.cM);
    // 전극 둘레에서 생긴 OH⁻ / H⁺ 때문에 색이 바뀐 아래층 (전극에서부터 위로 번진다)
    NE.bL = new Liquid(-EX, 0, 1.34, yb, yt - 0.2, "#2a55ff", 0.72, INFO.btbB); NE.bR = new Liquid(EX, 0, 1.34, yb, yt - 0.2, "#ffd21f", 0.72, INFO.btbY); o.push(NE.bL, NE.bR);
    const lc = cyl(0.86, 2 * EX, v3(0, yb - 0.25, 0), solidMat("#3fbf4f", { e: 0.4, a: 0.55 }), null, { rz: Math.PI / 2, tess: 24 }); noGlow(lc); o.push(lc);
    NE.ps = supply(v3(8.6, YB + 1.2, -0.6), INFO.supply, o);
    const yw = YB + 0.17; NE.wN = [NE.ps.pN, v3(NE.ps.pN.x, yw, NE.ps.pN.z), v3(-EX, yw, NE.ps.pN.z), v3(-EX, yw, 0), v3(-EX, yb + 0.15, 0)];
    NE.wP = [v3(EX, yb + 0.15, 0), v3(EX, yw + 0.12, 0), v3(EX, yw + 0.12, -1.3), v3(NE.ps.pP.x, yw + 0.12, -1.3), v3(NE.ps.pP.x, yw + 0.12, NE.ps.pP.z), NE.ps.pP];
    o.push(wireC(NE.wN, "#2a2f38", INFO.wire, 0.08), wireC(NE.wP, "#c23b3b", INFO.wire, 0.08));
    NE.fN = new PathFlow(NE.wN, 16, COL.e, 0.15, INFO.e); NE.fP = new PathFlow(NE.wP, 16, COL.e, 0.15, INFO.e); o.push(NE.fN.b, NE.fP.b);
    NE.bm = bubbleMat(); NE.bub = new Balls(90, INFO.gas, { mat: NE.bm, seg: 10 }); o.push(NE.bub);
    tg.push(tag("(−)극 · 수소", v3(-EX - 2.0, yt - 0.6, 0), "hot"), tag("(+)극 · 산소", v3(EX + 2.0, yt - 0.6, 0), "hot"), tag("직류 전원", v3(8.6, YB + 3.0, -0.6), "dim"));
    NE.tH = tag("", () => (TL.t >= 21 ? v3(-EX - 2.0, yt - 1.7, 0) : null), "val"); NE.tO = tag("", () => (TL.t >= 21 ? v3(EX + 2.0, yt - 1.7, 0) : null), "val"); tg.push(NE.tH, NE.tO);
    tg.push(tag(H`$2\text{H}_2\text{O} + 2e^- \to \text{H}_2 + 2\text{OH}^-$`, v3(-EX - 2.6, YB + 0.6, -3.4), "big"), tag(H`$2\text{H}_2\text{O} \to \text{O}_2 + 4\text{H}^+ + 4e^-$`, v3(EX + 1.6, YB + 0.6, -3.4), "big"));
    tg.push(tag("BTB: 염기성 → 파랑", win(24, 99, () => v3(-EX - 2.1, 1.0, 0)), "dim"), tag("BTB: 산성 → 노랑", win(24, 99, () => v3(EX + 2.1, 1.0, 0)), "dim"));
  }
}
function buildElec() { sweep(); setGlow(); for (const k in NE) if (k !== "I") delete NE[k]; NE.objs = []; NE.tg = []; NE.key = ""; }
function updElec(t, dt) {
  WT += dt; const i = stageIdx(t), key = ST_E[i].k; if (key !== NE.key) setupE(key);
  const r = elecRun(t, i), ne = neOf(r), run = r.I > 0 && r.min > 0 && r.min < (i === 3 ? 20 : 30) - 1e-6, on = run, sp = 1.2 + 4 * r.I;
  NE.ps.set(on ? r.I.toFixed(2) + " A" : "0.00 A");
  NE.fN.set(WT * sp, on); NE.fP.set(WT * sp, on);   // 전자: (−)단자 → (−)극, (+)극 → (+)단자
  if (key === "cu") {
    const m = (ne / 2) * 63.55, k = clamp(m / 0.296); NE.shM.alpha = Math.min(0.999, clamp(k * 2.2)); NE.sh.setEnabled(k > 0.003); const sc = 1 + 0.12 * k; NE.sh.scaling.set(sc, 1, sc);   // alpha가 1이 되면 불투명 단계로 넘어가 용액 밑에 그려지므로 0.999로 둔다
    NE.lq.set(mixC("#8fd2dc", "#16a6b6", 1 - 0.19 * k), 0.58 - 0.1 * k);   // Cu²⁺ 가 줄어 푸른빛이 조금 옅어진다
    for (let q = 0; q < 70; q++) { if (!run) { NE.bub.hide(q); continue; } const p = frac(hsh(q, 1) + WT * (0.45 + 0.3 * hsh(q, 2))), y0 = YB + 0.4 + hsh(q, 3) * (YL - YB - 1.0), a = hsh(q, 4) * 6.28, rr0 = 0.34 + 0.25 * p; NE.bub.put(q, v3(EX + rr0 * Math.cos(a) + 0.06 * Math.sin(WT * 5 + q), lerp(y0, YL - 0.1, p), rr0 * Math.sin(a)), 0.05 + 0.05 * hsh(q, 5) + 0.04 * p); }
    NE.bub.flush();
    for (let q = 0; q < 30; q++) { if (!on) { NE.ic.hide(q); continue; } const p = frac(hsh(q, 11) + WT * 0.18), a = Math.sin(Math.PI * p); NE.ic.put(q, v3(lerp(3.4, -EX + 0.45, p), YB + 0.7 + hsh(q, 12) * 3.9, (hsh(q, 13) - 0.5) * 5), 0.13 * a, COL.cu2); }
    for (let q = 0; q < 40; q++) { if (!on) { NE.ia.hide(q); continue; } const p = frac(hsh(q, 14) + WT * 0.2), a = Math.sin(Math.PI * p); NE.ia.put(q, v3(lerp(-3.4, EX - 0.45, p), YB + 0.7 + hsh(q, 15) * 3.9, (hsh(q, 16) - 0.5) * 5), 0.11 * a, COL.cl); }
    NE.ic.flush(); NE.ia.flush();
  } else {
    const vH = (ne / 2) * GV, vO = (ne / 4) * GV, hH = (vH / 50) * 6, hO = (vO / 50) * 6, yb = NE.yb, yt = NE.yt - 0.2;
    // 관 속 용액: 아래(전극 쪽)는 바뀐 색, 위는 아직 초록. 경계는 시간이 지나며 위로 올라간다
    const span = (L, y0, y1) => { L.m.setEnabled(y1 - y0 > 0.02); L.m.scaling.y = Math.max(0.001, (y1 - y0) / (yt - yb)); L.m.position.y = (y0 + y1) / 2; };
    const fr = clamp(ne / 0.0037 * 1.8) ** 0.65, cols = (G, Bt, h) => { const y1 = Math.max(yb + 0.3, yt - h), yf = yb + (y1 - yb) * fr; span(Bt, yb, yf); span(G, yf, y1); G.s.setEnabled(y1 - yf > 0.02); Bt.s.setEnabled(y1 - yf <= 0.02); };
    cols(NE.cL, NE.bL, hH); cols(NE.cR, NE.bR, hO);
    const rise = 1.5 * clamp((hH + hO) / 7.5);   // 밀려난 용액은 위쪽 둥근 저장관으로 올라간다
    NE.cM.m.scaling.y = (6.0 + rise - (yb - 0.6)) / (6.0 - (yb - 0.6)); NE.cM.m.position.y = (yb - 0.6 + 6.0 + rise) / 2;
    NE.tH.el.textContent = `수소 ${vH.toFixed(1)} mL`; NE.tO.el.textContent = `산소 ${vO.toFixed(1)} mL`;
    for (let q = 0; q < 90; q++) { const L = q < 60, x = L ? -EX : EX, top = yt - (L ? hH : hO); if (!run) { NE.bub.hide(q); continue; } const p = frac(hsh(q, 21) + WT * (0.5 + 0.3 * hsh(q, 22))), a = hsh(q, 23) * 6.28, rr0 = 0.18 + 0.32 * hsh(q, 24); NE.bub.put(q, v3(x + rr0 * Math.cos(a), lerp(yb + 0.9, top, p), rr0 * Math.sin(a) * 0.6), 0.04 + 0.03 * hsh(q, 25)); }
    NE.bub.flush();
  }
}
function bindElec() { const sl = $("iSl"); if (!sl) return; sl.value = NE.I; $("iOut").textContent = NE.I.toFixed(2) + " A"; sl.oninput = (e) => { NE.I = +e.target.value; $("iOut").textContent = NE.I.toFixed(2) + " A"; lastT = -1; if (stageIdx(TL.t) < 3) jump(3); }; }
