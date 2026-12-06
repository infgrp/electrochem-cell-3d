
// ═════════════════════════ ③ 볼타 전지와 분극 ═════════════════════════
const NV = {};
const VX = 3.0, VB_D = 12.4;
const ST_V = [
  { n: "볼타 전지 (1800)", t0: 0, d: H`볼타 전지는 아연판과 구리판을 묽은 황산 한 용액에 함께 넣은 전지이다. 1800년 볼타가 만든 최초의 화학 전지에서 이름을 땄다. 스위치를 열어 두어도 아연판에서는 기포가 조금 생긴다 — 아연이 산($\text{H}^+$)과 직접 반응하기 때문이다.` },
  { n: "전류가 흐른다", t0: 7, d: H`아연이 산화되어 녹아 나가고($\text{Zn} \to \text{Zn}^{2+} + 2e^-$), 전자는 도선을 따라 구리판으로 간다. 구리판 표면에서는 구리 이온이 아니라 용액의 $\text{H}^+$ 이 전자를 받아 <b>수소 기체</b>가 된다($2\text{H}^+ + 2e^- \to \text{H}_2$). 구리는 반응하지 않고 전자를 건네주는 자리일 뿐이다.` },
  { n: "분극: 전압이 떨어진다", t0: 18, d: H`수소 기포가 구리판 표면을 덮으면 $\text{H}^+$ 이 전극에 닿기 어려워지고, 기포 자체도 전류를 막는다. 그래서 전압이 금방 떨어지고 전구가 어두워진다. 이것을 <b>분극</b>이라 한다.` },
  { n: "감극제를 넣으면", t0: 30, d: H`과산화 수소($\text{H}_2\text{O}_2$) 같은 <b>감극제</b>를 넣으면 구리판에서 $\text{H}^+$ 대신 $\text{H}_2\text{O}_2$ 가 전자를 받아 물이 된다. 수소 기체가 생기지 않으니 기포가 사라지고 전압이 되살아난다.` },
  { n: "다니엘 전지와 견주기", t0: 40, d: H`다니엘 전지는 (+)극에서 $\text{Cu}^{2+}$ 가 환원되어 고체 구리가 붙을 뿐 기체가 생기지 않는다. 또 아연이 $\text{Cu}^{2+}$ 와 직접 만나지 않도록 용액을 염다리로 나누었다. 그래서 분극 없이 전압이 오래 유지된다.` }];
const CAM_V = [[v3(0, 3.6, 0), 30, -Math.PI / 2 - 0.25, 1.3], [v3(0, 4.4, 0), 31, -Math.PI / 2 + 0.15, 1.28], [v3(VX * 0.7, 0.6, 0), 21, -Math.PI / 2 + 0.32, 1.32], [v3(VX * 0.5, 4.6, 0), 31.5, -Math.PI / 2 + 0.25, 1.3], [v3(0, 4.4, 0), 31.5, -Math.PI / 2 - 0.2, 1.3]];
const vPol = (t) => 0.4 + 0.56 * Math.exp(-Math.max(0, t - 13) / 3.4);   // 기포가 쌓이기 시작하면(약 13 s) 전압이 떨어진다
function voltaV(t) { if (t < 7.6) return 0.96; const rec = smooth(31.5, 35, t); return vPol(t) + (0.9 - vPol(t)) * rec; }
const voltaCover = (t) => (t < 10 ? 0 : 1 - Math.exp(-(t - 10) / 4.2)) * (1 - smooth(31.5, 34.5, t));
function buildVolta() {
  sweep(); setGlow(); dropObjs(NV.o); for (const k in NV) delete NV[k]; NV.o = []; NV.tg = []; const o = NV.o, tg = NV.tg;
  o.push(bench()); const bk = beaker(0, 0, VB_D, BK_H, INFO.beaker); o.push(...bk);
  NV.lq = new Liquid(0, 0, VB_D - 0.2, YB + 0.07, YL, "#e8f2ff", 0.12, INFO.h2so4); o.push(NV.lq);
  NV.zn = new Plate(METAL.Zn.col, v3(-VX, PLY, 0), INFO.plZnV); NV.cu = new Plate(METAL.Cu.col, v3(VX, PLY, 0), INFO.plCuV); o.push(NV.zn, NV.cu);
  const ct = circuitTop(-VX, VX, -1.2, 1.5, o, tg, 2.62); Object.assign(NV, ct);
  NV.flow = new PathFlow(ct.P, 22, COL.e, 0.17, INFO.e); o.push(NV.flow.b);
  NV.bm = bubbleMat(); NV.bub = new Balls(90, INFO.h2, { mat: NV.bm, seg: 12 }); NV.stuck = new Balls(130, INFO.h2s, { mat: NV.bm, seg: 12 }); NV.zb = new Balls(16, INFO.h2zn, { mat: NV.bm, seg: 10 }); o.push(NV.bub, NV.stuck, NV.zb);
  NV.hp = new Balls(24, INFO.hp, { e: 0.35, seg: 10 }); NV.zi = new Balls(14, INFO.zn2, { e: 0.35, seg: 10 }); o.push(NV.hp, NV.zi);
  // 감극제 스포이트
  const pm = solidMat("#d8e6f2", { e: 0.15, a: 0.45 }), rb = solidMat("#c0392b", { e: 0.12, s: 0.3 }); NV.pip = new B.TransformNode("pip", scene); o.push(NV.pip);
  const pg = cyl(0.42, 3.2, v3(0, 0, 0), pm, INFO.h2o2, { db: 0.12, dt: 0.42, tess: 20 }), pr = ball(0.9, v3(0, 2.0, 0), rb, INFO.h2o2, 20); pr.scaling.y = 1.3; [pg, pr].forEach((m) => { m.parent = NV.pip; noGlow(m); o.push(m); });
  NV.drop = new Balls(6, null, { mat: solidMat("#cfe8ff", { e: 0.3, a: 0.7 }), seg: 10 }); o.push(NV.drop);
  tg.push(tag("아연판 (−극)", v3(-VX - 2.2, 5.7, 0), "val"), tag("구리판 (+극)", v3(VX + 2.2, 5.7, 0), "val"), tag("묽은 황산 (H₂SO₄)", v3(0, YB + 0.5, -6.3), "dim"));
  tg.push(tag(H`$2\text{H}^+ + 2e^- \to \text{H}_2$`, win(7, 30, () => v3(VX, -1.9, -5.2)), "big"), tag(H`$\text{Zn} \to \text{Zn}^{2+} + 2e^-$`, win(7, 99, () => v3(-VX, -1.9, -5.2)), "big"));
  tg.push(tag("아연과 산의 직접 반응", win(0, 7, () => v3(-VX - 0.2, -2.0, -2.6)), "hot"), tag("수소 기포가 구리판을 덮는다", win(19, 31, () => v3(VX + 0.1, 0.4, -1.6)), "hot"));
  tg.push(tag(H`감극제 $\text{H}_2\text{O}_2$`, win(30, 40, () => v3(VX + 1.9, 7.4, -1.5)), "hot"), tag(H`$\text{H}_2\text{O}_2 + 2\text{H}^+ + 2e^- \to 2\text{H}_2\text{O}$`, win(31, 40, () => v3(VX, -1.9, -5.2)), "big"));
  tg.push(tag("전자 e⁻ →", win(7, 99, () => v3(-2.2, WY + 1.25, 0)), "hot"));
}
function updVolta(t, dt) {
  WT += dt; const on = t >= 7.6 ? 1 : 0, V = voltaV(t), cov = voltaCover(t), I = on ? V / 0.96 : 0;
  NV.sw.set(smooth(7, 7.6, t)); NV.bl.set(on ? 0.55 * (V / 0.96) ** 3 : 0); NV.mt.set(V.toFixed(2) + " V");
  NV.flow.set(WT * 1.6 * I, on > 0.5);
  // 아연이 조금씩 녹는다(직접 반응 + 전지 반응) — 눈에 보이게 하려고 크게 그렸다
  NV.zn.change(-0.012 * t, METAL.Zn.dep);
  // 떠오르는 수소 기포: 구리판(전류가 흐를 때), 아연판(늘 조금)
  const nRise = on ? Math.round(90 * clamp(I * (1 - 0.75 * cov)) * (1 - smooth(31.5, 34, t))) : 0, lv = YL - 0.12;
  for (let k = 0; k < 90; k++) {
    if (k >= nRise) { NV.bub.hide(k); continue; }
    const p = frac(hsh(k, 1) + WT * (0.35 + 0.3 * hsh(k, 2))), y0 = YB + 0.5 + hsh(k, 3) * (YL - YB - 1.3), y = lerp(y0, lv, p), sd = hsh(k, 4) < 0.5 ? -1 : 1;
    NV.bub.put(k, v3(VX + (hsh(k, 5) - 0.5) * 2.4 + 0.08 * Math.sin(WT * 4 + k), y, sd * (PL_T / 2 + 0.12 + 0.35 * p)), 0.05 + 0.06 * hsh(k, 6) + 0.05 * p);
  }
  NV.bub.flush();
  const nSt = Math.round(130 * cov);
  for (let k = 0; k < 130; k++) { if (k >= nSt) { NV.stuck.hide(k); continue; } const sd = k % 2 ? 1 : -1, r = 0.07 + 0.11 * hsh(k, 12) * smooth(0, 1, cov * 1.3); NV.stuck.put(k, v3(VX + (hsh(k, 13) - 0.5) * 2.45, YB + 0.7 + hsh(k, 14) * (YL - YB - 1.0), sd * (PL_T / 2 + r * 0.55)), r); }
  NV.stuck.flush();
  for (let k = 0; k < 16; k++) { const p = frac(hsh(k, 21) + WT * 0.28), y0 = YB + 0.6 + hsh(k, 22) * (YL - YB - 1.4), sd = k % 2 ? 1 : -1; NV.zb.put(k, v3(-VX + (hsh(k, 23) - 0.5) * 2.3, lerp(y0, lv, p), sd * (PL_T / 2 + 0.1 + 0.25 * p)), 0.05 + 0.04 * hsh(k, 24)); }
  NV.zb.flush();
  // 이온: H⁺ 는 구리판 쪽으로, Zn²⁺ 는 아연판에서 나온다
  for (let k = 0; k < 24; k++) { if (!on) { NV.hp.hide(k); continue; } const p = frac(hsh(k, 31) + WT * 0.2 * I), a = Math.sin(Math.PI * p); NV.hp.put(k, v3(lerp(-0.5, VX - 0.3, p) + (hsh(k, 32) - 0.5), YB + 0.8 + hsh(k, 33) * 3.6, (hsh(k, 34) - 0.5) * 6), 0.1 * a, COL.hp); }
  NV.hp.flush();
  for (let k = 0; k < 14; k++) { if (!on) { NV.zi.hide(k); continue; } const p = frac(hsh(k, 35) + WT * 0.2), a = Math.sin(Math.PI * p), sd = k % 2 ? 1 : -1; NV.zi.put(k, v3(-VX + (hsh(k, 36) - 0.5) * 2.2 + 0.6 * p, YB + 0.9 + hsh(k, 37) * 3.4, sd * (0.3 + 2.2 * p)), 0.14 * a, COL.zn2); }
  NV.zi.flush();
  // 감극제
  const pOn = t >= 30 && t < 40; NV.pip.setEnabled(pOn); NV.pip.position.set(VX + 1.6, 6.2 + 2 * (1 - smooth(30, 31, t)), -1.2);
  for (let k = 0; k < 6; k++) { const p = (t - 31 - k * 0.45) / 0.9; if (!pOn || p < 0 || p > 1 || t > 34) { NV.drop.hide(k); continue; } NV.drop.put(k, v3(VX + 1.6, lerp(4.5, YL, p), -1.2), 0.12); }
  NV.drop.flush();
}
