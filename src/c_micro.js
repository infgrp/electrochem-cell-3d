
// ═════════════════════════ ② 전극 속으로(확대) ═════════════════════════
const NMi = {};
const RA = 0.075, ZS = -PL_T / 2, RT3 = Math.sqrt(3);   // 원자 반지름(그림), 판 앞면
const ST_MI = [
  { n: "전지 전체", t0: 0, z: "", d: H`다니엘 전지가 작동하고 있다. 이제 전극의 표면, 도선, 염다리 속으로 들어가 <b>원자와 이온, 전자</b>가 하는 일을 본다.` },
  { n: "아연판 표면: 산화", t0: 5, z: "zn", d: H`표면의 아연 원자가 전자 2개를 금속 속에 남기고 $\text{Zn}^{2+}$ 이 되어 물 분자 사이로 떠난다. $\text{Zn} \to \text{Zn}^{2+} + 2e^-$ — 전자를 잃는 것이 <b>산화</b>이다. 남은 전자는 금속을 지나 도선으로 간다.` },
  { n: "도선 속의 전자", t0: 17, z: "wire", d: H`전자는 도선을 따라 아연판에서 구리판으로 간다. 전자 하나는 1초에 0.01 mm도 못 갈 만큼 느리게 움직이지만, 도선 속 전자들이 한꺼번에 밀리므로 스위치를 닫자마자 전구가 켜진다.` },
  { n: "구리판 표면: 환원", t0: 25, z: "cu", d: H`도선에서 온 전자 2개가 표면에서 $\text{Cu}^{2+}$ 를 만나 구리 원자로 바꾼다. $\text{Cu}^{2+} + 2e^- \to \text{Cu}$ — 전자를 얻는 것이 <b>환원</b>이다. 새 원자가 표면에 쌓여 판이 두꺼워진다. $\text{SO}_4^{2-}$ 는 반응하지 않고 남는다.` },
  { n: "염다리 속의 이온", t0: 37, z: "br", d: H`염다리의 젤 속에서 $\text{K}^+$ 는 구리 쪽으로, $\text{NO}_3^-$ 는 아연 쪽으로 천천히 옮겨 간다. 전자는 염다리를 지나지 않는다 — 용액과 염다리에서 전하를 나르는 것은 <b>이온</b>이다.` },
  { n: "전체 반응", t0: 47, z: "", d: H`두 반쪽 반응을 더하면 전자가 지워져 $\text{Zn} + \text{Cu}^{2+} \to \text{Zn}^{2+} + \text{Cu}$ 가 된다. 아연판에서 녹아 나간 아연 원자 수만큼 구리판에 구리 원자가 붙고, 그 사이를 전자 2개씩이 도선으로 오간다.` }];
const MI_C = { zn: v3(XL, -1.2, ZS), cu: v3(XR, -1.2, ZS), br: v3(0, 4.8 - 0.05, 1.7) };
const CAM_MI = [[v3(0, 3.6, 0), 34, -Math.PI / 2 - 0.22, 1.3], [MI_C.zn, 4.4, -Math.PI / 2 - 0.5, 1.22], [v3(XL, 6.6, 0), 8.5, -Math.PI / 2 - 0.35, 1.2], [MI_C.cu, 4.4, -Math.PI / 2 + 0.5, 1.22], [MI_C.br, 3.4, -Math.PI / 2 + 0.2, 1.35], [v3(0, 3.6, 0), 34, -Math.PI / 2 - 0.22, 1.3]];
// 육방 조밀층 3겹(판 앞면 바로 앞): 0층이 용액 쪽
function hexLayers(c, nx, ny, nl) {
  const S = []; for (let l = 0; l < nl; l++) { const off = l % 2 ? [RA, RA / RT3] : [0, 0], z = c.z - RA - (nl - 1 - l) * 1.633 * RA;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) S.push({ l, i, j, p: v3(c.x + (i - (nx - 1) / 2 + 0.5 * (j % 2)) * 2 * RA + off[0], c.y + (j - (ny - 1) / 2) * RT3 * RA + off[1], z) }); }
  return S;
}
function waterSet(n, c, zr, sd) { const W = []; for (let k = 0; k < n; k++) W.push({ p: v3(c.x + (hsh(k, sd) - 0.5) * 2.3, c.y + (hsh(k, sd + 1) - 0.5) * 2.2, c.z - zr[0] - hsh(k, sd + 2) * (zr[1] - zr[0])), a: hsh(k, sd + 3) * 6.28 }); return W; }
function drawWater(Ob, Hb, W, base) {
  W.forEach((w, k) => { const q = w.p.add(v3(0.08 * Math.sin(WT * 0.9 + k), 0.08 * Math.cos(WT * 0.7 + 2 * k), 0.06 * Math.sin(WT * 1.1 + k))), a = w.a + WT * 0.6;
    Ob.put(base + k, q, 0.05, "#ff5a5a"); Hb.put(2 * (base + k), q.add(v3(0.06 * Math.cos(a), 0.05, 0.06 * Math.sin(a))), 0.031, "#f4f6fa"); Hb.put(2 * (base + k) + 1, q.add(v3(-0.06 * Math.cos(a), 0.05, -0.06 * Math.sin(a))), 0.031, "#f4f6fa"); });
}
function buildMicro() {
  sweep(); setGlow(); dropObjs(NMi.o); for (const k in NMi) delete NMi[k]; NMi.o = []; NMi.tg = [];
  const o = NMi.o, tg = NMi.tg, C = (NMi.C = buildCell("Zn", "Cu", o, tg)); cellTags(C, tg);
  // 확대해 들어가면 전지 전체의 이름표는 숨긴다
  tg.forEach((t) => { const p0 = t.pos; t.pos = () => (NMi.mic > 0.5 ? null : typeof p0 === "function" ? p0() : p0); });
  // 아연 표면
  NMi.zS = hexLayers(MI_C.zn, 15, 16, 3); NMi.zA = new Balls(NMi.zS.length, INFO.znAtom, { seg: 14 }); o.push(NMi.zA);
  NMi.zS.forEach((s, k) => NMi.zA.put(k, s.p, RA * 0.98, s.l ? "#8e98a5" : COL.zn)); NMi.zA.flush();
  const pickEv = (S, n, sd) => { const c = S.map((s, k) => k).filter((k) => S[k].l === 0 && Math.abs(S[k].p.x - (S === NMi.zS ? MI_C.zn : MI_C.cu).x) < 0.62 && Math.abs(S[k].p.y + 1.2) < 0.62); c.sort((a, b) => hsh(a, sd) - hsh(b, sd)); return c.slice(0, n); };
  NMi.zEv = pickEv(NMi.zS, 18, 3);
  NMi.ion = new Balls(18, INFO.zn2, { e: 0.3, seg: 14 }); NMi.el = new Balls(80, INFO.e, { mat: emat(COL.e), seg: 10, glow: true }); o.push(NMi.ion, NMi.el);
  // 구리 표면
  NMi.cS = hexLayers(MI_C.cu, 15, 16, 3); NMi.cA = new Balls(NMi.cS.length, INFO.cuAtom, { seg: 14 }); o.push(NMi.cA);
  NMi.cS.forEach((s, k) => NMi.cA.put(k, s.p, RA * 0.98, s.l ? "#a8653c" : COL.cu)); NMi.cA.flush();
  // 새로 붙을 자리: 0층 위의 오목한 곳
  NMi.cEv = NMi.cS.filter((q) => q.l === 0 && q.i % 2 === 0 && q.j % 2 === 0 && Math.abs(q.p.x - MI_C.cu.x) < 0.75 && Math.abs(q.p.y - MI_C.cu.y) < 0.62).map((q) => q.p.add(v3(RA, RA / RT3, -1.633 * RA)));
  NMi.cEv.sort((a, b) => hsh(a.x * 9, a.y * 7) - hsh(b.x * 9, b.y * 7)); NMi.cEv = NMi.cEv.slice(0, 18);
  NMi.cIon = new Balls(18, INFO.cu2, { e: 0.3, seg: 14 }); NMi.so4 = new Balls(14, INFO.so4, { e: 0.3, seg: 12 }); o.push(NMi.cIon, NMi.so4);
  // 물 분자
  NMi.W = [waterSet(30, MI_C.zn, [0.65, 2.0], 11), waterSet(30, MI_C.cu, [0.65, 2.0], 21)]; NMi.wO = new Balls(60, INFO.h2o, { seg: 10 }); NMi.wH = new Balls(120, INFO.h2o, { seg: 8 }); o.push(NMi.wO, NMi.wH);
  // 염다리 속
  NMi.bK = new Balls(26, INFO.K, { e: 0.3, seg: 12 }); NMi.bN = new Balls(26 * 4, INFO.NO3, { e: 0.35, seg: 10 }); NMi.bW = new Balls(70, INFO.h2o, { e: 0.2, seg: 8 }); o.push(NMi.bK, NMi.bN, NMi.bW);
  // 확대한 염다리 한 토막: 유리관 벽, 젤, 양 끝 방향 표시, 이온이 가는 방향 화살표
  { const c = MI_C.br, g = (NMi.bG = new B.TransformNode("brZoom", scene)); o.push(g);
    const wall = cyl(0.84, 3.3, c, glassMat(), INFO.bridge, { rz: Math.PI / 2, tess: 48 }); wall.parent = g; wall.position = v3(0, 0, 0); wall.position.copyFrom(V.Zero()); noGlow(wall); o.push(wall);
    const gel = cyl(0.74, 3.3, V.Zero(), solidMat("#f2efe2", { e: 0.35, s: 0.1, a: 0.1 }), null, { rz: Math.PI / 2, tess: 40 }); gel.parent = g; noGlow(gel); o.push(gel);
    [-1.65, 1.65].forEach((x) => { const r = B.MeshBuilder.CreateTorus("brR", { diameter: 0.84, thickness: 0.035, tessellation: 48 }, scene); r.rotation.z = Math.PI / 2; r.position.set(x, 0, 0); r.parent = g; r.material = emat("#9fc8e8", 0.7); r.isPickable = false; noGlow(r); o.push(r); });
    NMi.aK = arrowMesh(COL.k, 0.42); NMi.aN = arrowMesh(COL.no3, 0.42); [NMi.aK, NMi.aN].forEach((m) => { m.parent = g; noGlow(m); o.push(m); });
    placeArrow(NMi.aK, v3(1.25, 0.62, 0), v3(1, 0, 0)); placeArrow(NMi.aN, v3(-1.25, -0.62, 0), v3(-1, 0, 0));
    const sk = (x0, x1, y, hex) => { const m = tube([v3(x0, y, 0), v3(x1, y, 0)], () => 0.025, emat(hex), null, 8); m.parent = g; m.isPickable = false; noGlow(m); o.push(m); };
    sk(-1.2, 1.1, 0.62, COL.k); sk(1.2, -1.1, -0.62, COL.no3);
    g.position.copyFrom(c); g.setEnabled(false); }
  tg.push(tag("◀ 아연판 쪽", () => (NMi.z === "br" && NMi.mic > 0.5 ? MI_C.br.add(v3(-1.42, 0, -0.5)) : null), "dim"), tag("구리판 쪽 ▶", () => (NMi.z === "br" && NMi.mic > 0.5 ? MI_C.br.add(v3(1.42, 0, -0.5)) : null), "dim"));
  tg.push(tag(H`$\text{Zn} \to \text{Zn}^{2+} + 2e^-$`, () => (NMi.z === "zn" && NMi.mic > 0.5 ? MI_C.zn.add(v3(2.0, 0.55, -0.4)) : null), "big"));
  NMi.tZ = tag(H`$\text{Zn}^{2+}$ (용액으로)`, () => null, "hot"); NMi.tE = tag("전자 2개는 도선 쪽으로 ↑", () => null, "hot"); tg.push(NMi.tZ, NMi.tE);
  tg.push(tag(H`$\text{Cu}^{2+} + 2e^- \to \text{Cu}$`, () => (NMi.z === "cu" && NMi.mic > 0.5 ? MI_C.cu.add(v3(-2.0, 0.55, -0.4)) : null), "big"));
  NMi.tC = tag(H`$\text{Cu}^{2+}$`, () => null, "hot"); NMi.tS = tag(H`$\text{SO}_4^{2-}$ (그대로)`, () => null, "val"); NMi.tE2 = tag("도선에서 온 전자 ↓", () => (NMi.z === "cu" && NMi.mic > 0.5 ? MI_C.cu.add(v3(-0.55, 1.05, -0.4)) : null), "hot"); tg.push(NMi.tC, NMi.tS, NMi.tE2);
  tg.push(tag(H`$\text{K}^+$ → 구리 쪽으로`, () => (NMi.z === "br" && NMi.mic > 0.5 ? MI_C.br.add(v3(0.1, 0.86, -0.3)) : null), "k"), tag(H`아연 쪽으로 ← $\text{NO}_3^-$`, () => (NMi.z === "br" && NMi.mic > 0.5 ? MI_C.br.add(v3(-0.1, -0.86, -0.3)) : null), "hot"));
  tg.push(tag(H`$\text{Zn} + \text{Cu}^{2+} \to \text{Zn}^{2+} + \text{Cu}$`, win(48, 99, () => v3(0, YB - 0.2, -6.2)), "big"));
  NMi.z = null; NMi.dv = null;
}
// 카메라: 반지름을 로그로 보간해 쑥 들어간다
function diveTo(c, ms) { camTw = null; NMi.dv = { t: 0, d: ms / 1000, f: { tg: camera.target.clone(), r: camera.radius, a: camera.alpha, b: camera.beta }, to: { tg: c[0].clone(), r: c[1] > 6 ? fitR(c[1]) : c[1], a: c[2], b: c[3] } }; }
function stepDive(dt) {
  const d = NMi.dv; if (!d) return; d.t += dt; const k = smooth(0, 1, d.t / d.d), kr = Math.log(d.to.r / d.f.r);
  const hop = d.f.r < 6 && d.to.r < 6 && V.Distance(d.f.tg, d.to.tg) > 1;   // 확대 화면끼리 옮길 때는 판을 뚫고 지나가지 않도록 한 번 빠져나왔다 들어간다
  const kt = hop ? k : d.to.r < d.f.r ? Math.min(1, k * 1.6) : Math.max(0, k * 1.6 - 0.6);   // 들어갈 때는 목표를 먼저 맞추고, 나올 때는 나중에 맞춘다
  camera.target = V.Lerp(d.f.tg, d.to.tg, kt); camera.radius = d.f.r * Math.exp(kr * k) * (hop ? 1 + 5 * Math.sin(Math.PI * k) : 1); camera.alpha = lerp(d.f.a, d.to.a, k); camera.beta = lerp(d.f.b, d.to.b, k);
  if (d.t >= d.d) NMi.dv = null;
}
function miCount(t) { const i = stageIdx(t), tau = t - ST_MI[i].t0, z = ST_MI[i].z; let n = 0; if (z === "zn" || z === "cu") for (let e = 0; e < 18; e++) if (tau >= 2.4 + e * (z === "cu" ? 0.4 : 0.5) + (z === "cu" ? 2.6 : 0)) n++; return { z, n }; }
function updMicro(t, dt) {
  WT += dt; stepDive(dt); const C = NMi.C, i = stageIdx(t), st = ST_MI[i], tau = t - st.t0;
  NMi.z = st.z; const mic = st.z && st.z !== "wire" ? 1 - smooth(6.5, 15, camera.radius) : 0; NMi.mic = mic;
  cellAnim(C, { on: 1, sw: 1, dir: 1, br: 0, bulb: 0.55, Vtxt: "1.10 V", showCur: false, bridgeIons: mic < 0.3, ions: mic < 0.3, sp: 1.2 }, t);
  C.gel.alpha = st.z === "br" ? lerp(0.3, 0.09, mic) : 0.3 * (1 - mic); C.fadeM.forEach((m) => m.setEnabled(mic < 0.85)); C.lqL.fade(1 - mic); C.lqR.fade(1 - mic);
  // 아연 표면
  const zOn = st.z === "zn"; NMi.zA.show(zOn); NMi.ion.show(zOn); NMi.el.show(zOn || st.z === "cu");
  let tz = null, te = null;
  if (zOn) {
    NMi.zEv.forEach((k, e) => { const t0 = 2.4 + e * 0.5, u = (tau - t0) / 2.6, s = NMi.zS[k];
      if (u < 0) { NMi.zA.put(k, s.p, RA * 0.98, COL.zn); NMi.ion.hide(e); NMi.el.hide(2 * e); NMi.el.hide(2 * e + 1); return; }
      NMi.zA.hide(k); const w = smooth(0, 1, Math.min(u, 1)), p = s.p.add(v3(0.25 * Math.sin(e * 2.1) * w + 0.04 * Math.sin(WT * 2 + e), 0.2 * Math.cos(e * 1.7) * w, -1.25 * w - 0.12 * Math.max(0, u - 1)));
      if (u < 4.5) NMi.ion.put(e, p, RA * lerp(0.98, 0.55, smooth(0, 0.25, u)), COL.zn2); else NMi.ion.hide(e);
      if (e === 0 && u < 4.5) tz = p.add(v3(0, 0.16, 0));
      [0, 1].forEach((q) => { const ue = clamp(u / 1.8), y = s.p.y + ue * 1.6 + 0.06 * (q - 0.5), x = s.p.x + (q - 0.5) * 0.08 + 0.05 * Math.sin(ue * 9 + q); const pe = v3(x, y, s.p.z + 0.11 + 0.05 * q); if (ue < 1 && y < MI_C.zn.y + 1.2) NMi.el.put(2 * e + q, pe, 0.036, "#ffffff"); else NMi.el.hide(2 * e + q); if (e === 0 && q === 0 && ue < 1) te = pe.add(v3(0.08, 0, 0)); });
    });
    NMi.zA.flush(); NMi.ion.flush();
  }
  NMi.tZ.pos = tz && mic > 0.5 ? tz : null; NMi.tE.pos = te && mic > 0.5 ? te : null;
  // 구리 표면
  const cOn = st.z === "cu"; NMi.cA.show(cOn); NMi.cIon.show(cOn); NMi.so4.show(cOn);
  let tc = null;
  if (cOn) {
    NMi.cEv.forEach((p, e) => { const t0 = 2.4 + e * 0.4, u = (tau - t0) / 2.6; let q;
      if (u < -1.2) { NMi.cIon.hide(e); } else if (u < 1) { const w = smooth(-1.2, 1, u), st0 = p.add(v3(0.5 * Math.sin(e * 2.3), 0.35 * Math.cos(e * 1.3), -1.5)); q = V.Lerp(st0, p, w).add(v3(0.04 * Math.sin(WT * 2 + e), 0.04 * Math.cos(WT * 1.7 + e), 0)); NMi.cIon.put(e, q, RA * 0.57, COL.cu2); if (e === 2 && u < 0.9) tc = q.add(v3(0, 0.15, 0)); }
      else NMi.cIon.put(e, p, RA * lerp(0.57, 0.98, smooth(1, 1.35, u)), mixC(COL.cu2, COL.cu, smooth(1, 1.3, u)).asArray());
      [0, 1].forEach((k) => { const ue = (u + 0.9) / 1.9, top = v3(p.x + (k - 0.5) * 0.3, MI_C.cu.y + 1.15, p.z + 0.3); if (ue > 0 && ue < 1) NMi.el.put(2 * e + k, V.Lerp(top, p.add(v3((k - 0.5) * 0.09, 0.05, 0.08)), smooth(0, 1, ue)), 0.036, "#ffffff"); else NMi.el.hide(2 * e + k); });
    });
    NMi.cIon.flush();
    for (let k = 0; k < 14; k++) { const q = v3(MI_C.cu.x + (hsh(k, 41) - 0.5) * 2.2 + 0.1 * Math.sin(WT * 0.5 + k), MI_C.cu.y + (hsh(k, 42) - 0.5) * 2 + 0.1 * Math.cos(WT * 0.4 + k), MI_C.cu.z - 0.8 - hsh(k, 43) * 1.2); NMi.so4.put(k, q, 0.085, COL.so4); }
    NMi.so4.flush(); NMi.tS.pos = mic > 0.5 ? v3(MI_C.cu.x + (hsh(3, 41) - 0.5) * 2.2 + 0.1 * Math.sin(WT * 0.5 + 3), MI_C.cu.y + (hsh(3, 42) - 0.5) * 2 + 0.25, MI_C.cu.z - 0.8 - hsh(3, 43) * 1.2) : null;
  } else NMi.tS.pos = null;
  NMi.tC.pos = tc && mic > 0.5 ? tc : null;
  if (zOn || cOn) NMi.el.flush();
  // 물 분자
  const wOn = zOn || cOn; NMi.wO.show(wOn); NMi.wH.show(wOn); if (wOn) { drawWater(NMi.wO, NMi.wH, NMi.W[zOn ? 0 : 1], 0); for (let k = 30; k < 60; k++) { NMi.wO.hide(k); NMi.wH.hide(2 * k); NMi.wH.hide(2 * k + 1); } NMi.wO.flush(); NMi.wH.flush(); }
  // 염다리
  const bOn = st.z === "br"; [NMi.bK, NMi.bN, NMi.bW].forEach((b) => b.show(bOn)); NMi.bG.setEnabled(bOn && mic > 0.5);
  if (bOn) { const c = MI_C.br;
    for (let k = 0; k < 26; k++) { const r = 0.27 * Math.sqrt(hsh(k, 51)), a = hsh(k, 52) * 6.28;
      const xk = -1.3 + 2.6 * frac(hsh(k, 53) + WT * 0.07), yk = r * Math.sin(a) + 0.03 * Math.sin(WT * 3 + k), zk = r * Math.cos(a); NMi.bK.put(k, c.add(v3(xk, yk, zk)), 0.06, COL.k);
      const xn = 1.3 - 2.6 * frac(hsh(k, 54) + WT * 0.07), yn = 0.27 * Math.sqrt(hsh(k, 55)) * Math.sin(hsh(k, 56) * 6.28), zn = 0.27 * Math.sqrt(hsh(k, 55)) * Math.cos(hsh(k, 56) * 6.28), cn = c.add(v3(xn, yn, zn)), rot = WT * 1.5 + k;
      NMi.bN.put(4 * k, cn, 0.04, "#6f8cff"); for (let q = 0; q < 3; q++) { const aa = rot + (q * 2 * Math.PI) / 3; NMi.bN.put(4 * k + 1 + q, cn.add(v3(0.065 * Math.cos(aa), 0.065 * Math.sin(aa) * 0.5, 0.065 * Math.sin(aa) * 0.85)), 0.045, COL.no3); } }
    for (let k = 0; k < 70; k++) NMi.bW.put(k, c.add(v3(-1.3 + 2.6 * hsh(k, 61) + 0.04 * Math.sin(WT + k), 0.3 * (hsh(k, 62) - 0.5) * 2 * 0.9, 0.3 * (hsh(k, 63) - 0.5) * 2 * 0.9)), 0.028, "#9fd0ff");
    NMi.bK.flush(); NMi.bN.flush(); NMi.bW.flush(); }
}
