// ═════════════════════════ 다니엘 전지와 전기 분해 실험실 ═════════════════════════
const H = String.raw;   // 수식(KaTeX)의 역슬래시를 그대로 둔다
const v3 = (x, y, z = 0) => new V(x, y, z);
camera.lowerRadiusLimit = 1; camera.upperRadiusLimit = 170;
let WT = 0;   // 멈춰 있어도 흐르는 시계

// ───────── KaTeX: 설명판·자막·이름표의 $…$ 를 수식으로 ─────────
const KX = { ok: false };
const MATH_OPT = { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false };
function math(el) { if (KX.ok && el && el.textContent.indexOf("$") >= 0) { try { renderMathInElement(el, MATH_OPT); } catch (e) { /* 무시 */ } } }
(function loadKatex() {
  const base = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/";
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = base + "katex.min.css"; document.head.appendChild(l);
  const s1 = document.createElement("script"); s1.src = base + "katex.min.js";
  s1.onload = () => { const s2 = document.createElement("script"); s2.src = base + "contrib/auto-render.min.js"; s2.onload = () => { KX.ok = true; ["panel", "cap", "tags"].forEach((id) => math($(id))); }; document.head.appendChild(s2); };
  document.head.appendChild(s1);
})();
const mathObs = new MutationObserver((ms) => { if (!KX.ok) return; const seen = new Set(); for (const m of ms) { const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (el && !seen.has(el)) { seen.add(el); math(el); } } });
["panel", "cap", "tags"].forEach((id) => mathObs.observe($(id), { childList: true, subtree: true }));

// ───────── 공용 도구 ─────────
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
function hlRows(id, i, map) { const el = $(id); if (!el) return; el.querySelectorAll("tr[data-s]").forEach((r) => { const m = map(+r.dataset.s); r.classList.toggle("hl", m === i || (m instanceof Array && m.includes(i))); }); }
const hsh = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 0.5) * 43758.5453; return s - Math.floor(s); };
const fx = (x, d = 2) => x.toFixed(d).replace("-", "−");
let TRASH = [], CAPS = {};
const keep = (x) => { TRASH.push(x); return x; };
function sweep() { CAPS = {}; TRASH.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = []; PTS.length = 0; stars(); }
function emat(hex, a = 1) { const m = keep(new B.StandardMaterial("em", scene)); m.disableLighting = true; m.emissiveColor = C3.FromHexString(hex); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); if (a < 1) m.alpha = a; m.backFaceCulling = false; return m; }
function ball(d, pos, mat, info, seg = 20) { const m = B.MeshBuilder.CreateSphere("b", { diameter: d, segments: seg }, scene); m.material = mat; m.position.copyFrom(pos); if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function box(w, h, d, pos, mat, info) { const m = B.MeshBuilder.CreateBox("bx", { width: w, height: h, depth: d }, scene); m.position.copyFrom(pos); m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function cyl(d, h, pos, mat, info, o = {}) { const m = B.MeshBuilder.CreateCylinder("cy", { diameter: d, height: h, tessellation: o.tess ?? 40, diameterTop: o.dt, diameterBottom: o.db }, scene); m.position.copyFrom(pos); m.material = mat; if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (info) m.metadata = { info }; else m.isPickable = false; return m; }
function vcMat(e = 0.25) { const m = keep(new B.StandardMaterial("vc", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.25, 0.25, 0.25); return m; }   // 색 = 인스턴스 색(빛을 받는 재질)
function glassMat() { const m = keep(new B.StandardMaterial("gls", scene)); m.diffuseColor = C3.FromHexString("#9fc8e8"); m.emissiveColor = C3.FromHexString("#0b1a2a"); m.specularColor = new C3(0.9, 0.9, 0.9); m.specularPower = 90; m.alpha = 0.1; m.backFaceCulling = false; m.disableDepthWrite = true;
  const ef = new B.FresnelParameters(); ef.bias = 0.1; ef.power = 2.5; ef.leftColor = C3.FromHexString("#5d8fb8"); ef.rightColor = C3.Black(); m.emissiveFresnelParameters = ef;
  const of = new B.FresnelParameters(); of.bias = 0.05; of.power = 3.0; of.leftColor = new C3(0.5, 0.5, 0.5); of.rightColor = new C3(0.02, 0.02, 0.02); m.opacityFresnelParameters = of; return m; }
const noGlow = (m) => { if (glow) glow.addExcludedMesh(m); return m; };
function setGlow() { if (glow) { glow.intensity = 0.55; } }
const wire = (path, r, mat, info) => tube(path, () => r, mat, info, 10);
// 점 구름: 더해지며 빛나는 둥근 점
B.Effect.ShadersStore.ptsVertexShader = `precision highp float;
attribute vec3 position; attribute vec4 color;
uniform mat4 worldViewProjection; uniform float ps, size, alpha;
varying vec4 vC;
void main() { gl_Position = worldViewProjection * vec4(position, 1.0); gl_PointSize = clamp(size * ps / gl_Position.w, 1.5, 40.0); vC = vec4(color.rgb, color.a * alpha); }`;
B.Effect.ShadersStore.ptsFragmentShader = `precision highp float;
varying vec4 vC;
void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float k = 1.0 - r; gl_FragColor = vec4(vC.rgb, vC.a * k * k); }`;
const PTS = [];
scene.onBeforeRenderObservable.add(() => { const pm = camera.getProjectionMatrix(); if (!pm) return; const ps = pm.m[5] * engine.getRenderHeight() * 0.5; for (const m of PTS) m.setFloat("ps", ps); });
function pts(pos, col, size, alpha = 1) {
  const n = pos.length / 3, m = new B.Mesh("pts", scene), idx = new Uint32Array(n); for (let i = 0; i < n; i++) idx[i] = i;
  m.setVerticesData(B.VertexBuffer.PositionKind, pos, false); m.setVerticesData(B.VertexBuffer.ColorKind, col, false, 4); m.setIndices(idx);
  const mat = new B.ShaderMaterial("ptsM", scene, "pts", { attributes: ["position", "color"], uniforms: ["worldViewProjection", "ps", "size", "alpha"], needAlphaBlending: true });
  mat.pointsCloud = true; mat.alphaMode = B.Engine.ALPHA_ADD; mat.backFaceCulling = false; mat.disableDepthWrite = true;
  mat.setFloat("size", size); mat.setFloat("alpha", alpha); mat.setFloat("ps", 500);
  m.material = mat; m.isPickable = false; m.alwaysSelectAsActiveMesh = true; PTS.push(mat); keep(mat);
  if (glow) glow.addExcludedMesh(m);
  return m;
}
function stars() {   // 먼 별빛 배경
  const N = 2200, P = new Float32Array(N * 3), C = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    const z = hsh(i, 1) * 2 - 1, a = hsh(i, 5) * 2 * Math.PI, q = Math.sqrt(1 - z * z), r = 300 + 120 * hsh(i, 2), w = hsh(i, 3), c = w < 0.15 ? [1, 0.85, 0.7] : w < 0.3 ? [0.7, 0.85, 1] : [0.9, 0.93, 1];
    P.set([q * Math.cos(a) * r, z * r, q * Math.sin(a) * r], i * 3); C.set([c[0], c[1], c[2], 0.3 + 0.6 * hsh(i, 4) ** 3], i * 4);
  }
  return pts(P, C, 1.3, 0.8);
}


// ───────── 공용 도구 (재질·지우기·좁은 화면) ─────────
const RGBC = {}; const RGB = (h) => RGBC[h] || (RGBC[h] = rgbOf(h));
function atomMat(e = 0.07) { const m = keep(new B.StandardMaterial("at", scene)); m.diffuseColor = C3.White(); m.emissiveColor = new C3(e, e, e); m.specularColor = new C3(0.4, 0.4, 0.4); m.specularPower = 40; return m; }
function solidMat(hex, o = {}) { const m = keep(new B.StandardMaterial("sd", scene)), c = C3.FromHexString(hex); m.diffuseColor = c; m.emissiveColor = c.scale(o.e ?? 0.1); const s = o.s ?? 0.6; m.specularColor = new C3(s, s, s); m.specularPower = o.p ?? 70; if (o.a !== undefined && o.a < 1) { m.alpha = o.a; m.backFaceCulling = false; } m._base = c; m._e = o.e ?? 0.1; return m; }
class Balls {   // 얇은 인스턴스 공 묶음: 하나하나 위치·반지름·색
  constructor(n, info, o = {}) { this.mat = o.mat || atomMat(o.e ?? 0.08); this.d = new Dyn(sphereM(o.seg ?? 16), n, "#ffffff", info, this.mat); if (!o.glow) noGlow(this.d.m); this.n = n; this.pk = !!info; this.f = 0; this.d.mat.fill(0); this.d.flush(true); }
  put(i, p, r, hex) { this.d.set(i, p, null, 2 * r); if (hex) this.d.setCol(i, typeof hex === "string" ? RGB(hex) : hex); }
  hide(i) { this.d.hide(i); }
  hideAll() { this.d.mat.fill(0); }
  flush() { this.d.flush(true); if (this.pk && this.f++ % 15 === 0) this.d.m.thinInstanceRefreshBoundingInfo(false); }
  show(on) { this.d.m.setEnabled(on); }
}
function dropObjs(list) {   // 단계가 바뀔 때 만든 것들을 재질·텍스처까지 함께 지운다
  const gone = new Set();
  (list || []).forEach((o) => { if (!o) return; const m = o.d ? o.d.m : o.m || o; if (o.mat) gone.add(o.mat); if (o.mat2) gone.add(o.mat2); if (m.material) gone.add(m.material); gone.add(m); });
  gone.forEach((x) => { try { x.dispose(); } catch (e) { /* 무시 */ } }); TRASH = TRASH.filter((x) => !gone.has(x));
}
function clearTagsOf(list) { (list || []).forEach((t) => { t.el.remove(); tags = tags.filter((x) => x !== t); }); }
// 좁은 화면(세로로 긴 3D 창)에서는 옆으로 넓은 장면이 잘리지 않도록 카메라를 뒤로 뺀다
function fitR(r) { const asp = canvas.clientWidth / Math.max(1, canvas.clientHeight); return r * Math.pow(Math.max(1, 1.35 / asp), 0.85); }
function camFit(c, ms) { camTo(c[0], fitR(c[1]), c[2], c[3], ms); }
camera.lowerRadiusLimit = 0.4; camera.upperRadiusLimit = 140;
scene.onBeforeRenderObservable.add(() => { camera.minZ = clamp(camera.radius * 0.01, 0.004, 0.2); });   // 확대해 들어가도 가까운 물체가 잘리지 않게
function vnoise(x, y, s = 0) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return lerp(lerp(hsh(ix, iy, s), hsh(ix + 1, iy, s), u), lerp(hsh(ix, iy + 1, s), hsh(ix + 1, iy + 1, s), u), v); }
const frac = (x) => x - Math.floor(x);
// 누르기: 비커·용액·유리관처럼 다른 것을 감싸는 물체는 뒤로 미루고, 그 안의 전극·이온·전자를 먼저 고른다
const lowPick = (m, k = 1) => { m.metadata = m.metadata || {}; m.metadata.low = k; return m; };   // 1: 용액·젤, 2: 유리 그릇
scene.onPointerObservable.add((pi) => {
  if (pi.type !== B.PointerEventTypes.POINTERTAP) return;
  const hs = (scene.multiPick(scene.pointerX, scene.pointerY, (m) => m.isVisible && m.isEnabled() && !!(m.metadata && m.metadata.info)) || []).sort((a, b) => a.distance - b.distance);
  const rk = (x) => x.pickedMesh.metadata.low || 0, h = hs.slice().sort((a, b) => rk(a) - rk(b) || a.distance - b.distance)[0];
  if (h) setTimeout(() => { if ($("sel")) $("sel").innerHTML = h.pickedMesh.metadata.info; }, 0);
});

// ═════════════════════════ 전기 화학 도구 ═════════════════════════
const FAR = 96485;   // 패러데이 상수 (C/mol)
const COL = { e: "#5fd0ff", cur: "#ffd24a", zn2: "#8ff0d0", cu2: "#3f8cff", cu: "#e0975a", zn: "#aab4c0", k: "#c08cff", no3: "#ff8a5a", so4: "#ffd24a", h: "#f2f5fa", o: "#ff5252", cl: "#8ee07a", ox: "#ff7a6a", red: "#5fb8ff", h2: "#e8f6ff", hp: "#ffe27a" };
// 금속: 표준 환원 전위(V), 이온 전하, 몰 질량(g/mol), 밀도(g/cm³), 판 색, 용액
const METAL = {
  Mg: { n: "마그네슘", E: -2.37, z: 2, M: 24.31, rho: 1.74, col: "#dfe3e8", dep: "#9aa1a8", ion: H`\text{Mg}^{2+}`, sol: "MgSO₄", sc: "#dfe9f2", sa: 0.13 },
  Zn: { n: "아연", E: -0.76, z: 2, M: 65.38, rho: 7.14, col: "#aab4c0", dep: "#6d7580", ion: H`\text{Zn}^{2+}`, sol: "ZnSO₄", sc: "#dfe9f2", sa: 0.13 },
  Fe: { n: "철", E: -0.44, z: 2, M: 55.85, rho: 7.87, col: "#8c939c", dep: "#5d5048", ion: H`\text{Fe}^{2+}`, sol: "FeSO₄", sc: "#a8e09a", sa: 0.3 },
  Pb: { n: "납", E: -0.13, z: 2, M: 207.2, rho: 11.34, col: "#727a8a", dep: "#4e5462", ion: H`\text{Pb}^{2+}`, sol: "Pb(NO₃)₂", sc: "#dfe9f2", sa: 0.13 },
  Cu: { n: "구리", E: 0.34, z: 2, M: 63.55, rho: 8.96, col: "#d9804a", dep: "#a4553a", ion: H`\text{Cu}^{2+}`, sol: "CuSO₄", sc: "#1a66f0", sa: 0.6 },
  Ag: { n: "은", E: 0.8, z: 1, M: 107.87, rho: 10.49, col: "#e4e8ee", dep: "#b9bcc2", ion: H`\text{Ag}^{+}`, sol: "AgNO₃", sc: "#dfe9f2", sa: 0.13 } };
// 판의 크기: 2.6 cm × 8 cm, 두께 0.067 cm 인 금속 박(그림에서는 두께를 0.35로 키워 그린다). 잠기는 비율 0.55
const PL_W = 2.6, PL_H = 8, PL_T = 0.35, SUB = 0.55, PL_V = 2.6 * 8 * 0.067;
const plateMass = (k) => METAL[k].rho * PL_V;
const YB = -4, YL = 1.0;   // 비커 바닥, 용액 높이
function bench() { const m = box(34, 0.6, 13, v3(0, YB - 0.32, 0.5), solidMat("#2b3340", { e: 0.06, s: 0.15 }), null); noGlow(m); return m; }
function beaker(x, z, d, h, info) {
  const gm = glassMat(), c = B.MeshBuilder.CreateCylinder("bk", { diameter: d, height: h, tessellation: 72, cap: B.Mesh.CAP_START }, scene); c.position.set(x, YB + h / 2, z); c.material = gm; c.metadata = { info, low: 2 }; noGlow(c);
  const r = B.MeshBuilder.CreateTorus("rim", { diameter: d, thickness: 0.12, tessellation: 72 }, scene); r.position.set(x, YB + h, z); r.material = gm; r.isPickable = false; noGlow(r);
  return [c, r];
}
class Liquid {   // 용액: 색과 투명도를 바꿀 수 있다
  constructor(x, z, d, y0, y1, hex, a, info) {
    this.mat = keep(new B.StandardMaterial("lq", scene)); this.m = B.MeshBuilder.CreateCylinder("lq", { diameter: d, height: y1 - y0, tessellation: 72 }, scene);
    this.m.position.set(x, (y0 + y1) / 2, z); this.m.material = this.mat; this.mat.specularColor = new C3(0.6, 0.6, 0.6); this.mat.specularPower = 120; this.m.metadata = { info, low: 1 }; noGlow(this.m);
    // 액면: 위에서 보면 용액의 높이와 색이 또렷이 보이도록 조금 더 짙은 얇은 판
    this.mat2 = keep(new B.StandardMaterial("lqs", scene)); this.mat2.specularColor = new C3(0.9, 0.9, 0.9); this.mat2.specularPower = 160; this.mat2.backFaceCulling = false;
    this.s = B.MeshBuilder.CreateCylinder("lqs", { diameter: d * 0.995, height: 0.03, tessellation: 72 }, scene); this.s.parent = this.m; this.s.position.y = (y1 - y0) / 2; this.s.material = this.mat2; this.s.isPickable = false; noGlow(this.s);
    this.k = 1; this.a0 = a; this.set(hex, a);
  }
  set(hex, a) { const c = typeof hex === "string" ? C3.FromHexString(hex) : hex; this.c = c; this.mat.diffuseColor = c; this.mat.emissiveColor = c.scale(0.42); this.mat2.diffuseColor = c; this.mat2.emissiveColor = c.scale(0.45); this.a0 = a; this.fade(this.k); }
  fade(k) { this.k = k; this.mat.alpha = this.a0 * k; this.mat2.alpha = Math.min(0.9, this.a0 * 1.35 + 0.08) * k; this.m.setEnabled(k > 0.02); }
}
const mixC = (a, b, k) => { const p = C3.FromHexString(a), q = C3.FromHexString(b); return C3.Lerp(p, q, clamp(k)); };
class Plate {   // 모양이 바뀌는 금속판: 잠긴 부분이 녹아 얇아지거나 금속이 붙어 두꺼워진다
  constructor(hex, pos, info, o = {}) {
    const w = (this.w = o.w ?? PL_W), h = (this.h = o.h ?? PL_H), t = (this.t = o.t ?? PL_T), nx = o.nx ?? 26, ny = o.ny ?? 80;
    this.lv = (o.level ?? YL) - pos.y; this.hex = hex;
    const P = [], I = [], nf = (this.nf = (nx + 1) * (ny + 1)), quad = (a, b, c, d) => I.push(a, b, c, a, c, d);
    for (const s of [-1, 1]) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) P.push(-w / 2 + (w * i) / nx, -h / 2 + (h * j) / ny, (s * t) / 2);
    for (const f of [0, 1]) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = f * nf + j * (nx + 1) + i; if (f) quad(a, a + nx + 1, a + nx + 2, a + 1); else quad(a, a + 1, a + nx + 2, a + nx + 1); }
    const ring = []; for (let i = 0; i <= nx; i++) ring.push(i); for (let j = 1; j <= ny; j++) ring.push(j * (nx + 1) + nx); for (let i = nx - 1; i >= 0; i--) ring.push(ny * (nx + 1) + i); for (let j = ny - 1; j >= 1; j--) ring.push(j * (nx + 1));
    this.sb = P.length / 3; this.src = [];
    ring.forEach((r) => { this.src.push(r, r + nf); P.push(P[r * 3], P[r * 3 + 1], P[r * 3 + 2], P[(r + nf) * 3], P[(r + nf) * 3 + 1], P[(r + nf) * 3 + 2]); });
    const nr = ring.length; for (let q = 0; q < nr; q++) { const a = this.sb + 2 * q, b = this.sb + 2 * ((q + 1) % nr); quad(a, b, b + 1, a + 1); }
    this.P = new Float32Array(P); this.I = I; this.N = new Float32Array(P.length); const c = RGB(hex); this.C = new Float32Array((P.length / 3) * 4); for (let k = 0; k < P.length / 3; k++) this.C.set([c[0], c[1], c[2], 1], k * 4);
    const m = (this.m = new B.Mesh("plate", scene)), vd = new B.VertexData(); B.VertexData.ComputeNormals(this.P, I, this.N); vd.positions = this.P; vd.indices = I; vd.normals = this.N; vd.colors = this.C; vd.applyToMesh(m, true);
    this.mat = keep(new B.StandardMaterial("pl", scene)); this.mat.diffuseColor = C3.White(); this.mat.emissiveColor = new C3(0.1, 0.1, 0.1); this.mat.specularColor = new C3(0.75, 0.75, 0.75); this.mat.specularPower = 48; this.mat.backFaceCulling = false; this.mat.twoSidedLighting = true;
    m.material = this.mat; m.position.copyFrom(pos); m.metadata = { info }; noGlow(m); this.key = "";
  }
  deform(f) {   // f(x, y) → [두께 변화, r, g, b]
    const P = this.P, C = this.C, nf = this.nf, t2 = this.t / 2;
    for (let k = 0; k < nf; k++) { const q = f(P[k * 3], P[k * 3 + 1]), z = t2 + Math.max(-t2 * 0.94, q[0]); P[k * 3 + 2] = -z; P[(k + nf) * 3 + 2] = z; C[k * 4] = C[(k + nf) * 4] = q[1]; C[k * 4 + 1] = C[(k + nf) * 4 + 1] = q[2]; C[k * 4 + 2] = C[(k + nf) * 4 + 2] = q[3]; }
    this.src.forEach((s, q) => { const d = this.sb + q; P[d * 3] = P[s * 3]; P[d * 3 + 1] = P[s * 3 + 1]; P[d * 3 + 2] = P[s * 3 + 2]; C[d * 4] = C[s * 4]; C[d * 4 + 1] = C[s * 4 + 1]; C[d * 4 + 2] = C[s * 4 + 2]; });
    B.VertexData.ComputeNormals(P, this.I, this.N);
    this.m.updateVerticesData(B.VertexBuffer.PositionKind, P); this.m.updateVerticesData(B.VertexBuffer.NormalKind, this.N); this.m.updateVerticesData(B.VertexBuffer.ColorKind, C);
  }
  // fr > 0: 금속이 붙는다(두꺼워짐), fr < 0: 녹는다(얇아짐). fr = 잠긴 부분 두께의 변화 비율
  change(fr, dep) {
    const key = fr.toFixed(3) + dep; if (key === this.key) return; this.key = key;
    const t2 = this.t / 2, lv = this.lv, c0 = RGB(this.hex), c1 = RGB(dep || this.hex), up = fr > 0, a = Math.abs(fr);
    this.deform((x, y) => {
      const sub = smooth(lv + 0.1, lv - 0.25, y), n = up ? 0.55 * vnoise(x * 3 + 1, y * 3, 5) + 0.45 * vnoise(x * 9, y * 9, 7) ** 2 * 1.6 : 0.6 * vnoise(x * 2.6 + 3, y * 2.6, 1) + 0.4 * vnoise(x * 8, y * 8, 2);
      const d = (up ? 1 : -1) * t2 * a * sub * (0.45 + 1.1 * n), k = clamp(sub * Math.min(1, a * 3)) * (0.55 + 0.45 * n);
      return [d, lerp(c0[0], c1[0], k), lerp(c0[1], c1[1], k), lerp(c0[2], c1[2], k)];
    });
  }
}
class PathFlow {   // 길을 따라 움직이는 알갱이(도선의 전자, 염다리의 이온)
  constructor(path, n, hex, r, info, o = {}) {
    this.P = path; this.S = [0]; for (let i = 1; i < path.length; i++) this.S.push(this.S[i - 1] + V.Distance(path[i - 1], path[i])); this.len = this.S[this.S.length - 1];
    const el = hex === COL.e; this.b = new Balls(n, info, el ? { mat: emat(COL.e), seg: 12, glow: true } : { e: o.e ?? 0.3, seg: 12 }); this.n = n; this.hex = el ? "#ffffff" : hex; this.r = r; this.tmp = v3(0, 0, 0); this.jit = o.jit || 0;
  }
  at(s) { s = ((s % this.len) + this.len) % this.len; let i = 1; while (i < this.S.length - 1 && this.S[i] < s) i++; const k = (s - this.S[i - 1]) / Math.max(1e-6, this.S[i] - this.S[i - 1]); return V.Lerp(this.P[i - 1], this.P[i], k); }
  set(phase, on, a = 1) {
    if (!on) { this.b.hideAll(); this.b.flush(); return; }
    for (let k = 0; k < this.n; k++) { const s = (k / this.n) * this.len + phase + this.jit * hsh(k, 9) * this.len / this.n; let p = this.at(s); if (this.jit) p = p.add(v3(0.6 * (hsh(k, 3) - 0.5), 0.6 * (hsh(k, 4) - 0.5), 0.6 * (hsh(k, 5) - 0.5)).scale(this.jit)); this.b.put(k, p, this.r * a, this.hex); }
    this.b.flush();
  }
  get objs() { return [this.b]; }
}
function bubbleMat() { const m = keep(new B.StandardMaterial("bub", scene)); m.diffuseColor = new C3(0.9, 0.95, 1); m.emissiveColor = new C3(0.22, 0.25, 0.3); m.specularColor = new C3(1, 1, 1); m.specularPower = 90; m.alpha = 0.55; return m; }
// 회로 부품
function meterBox(pos, w, h, info, unitTxt) {
  const body = box(w, h, 0.9, pos, solidMat("#26303d", { e: 0.08, s: 0.5 }), info); noGlow(body);
  const dt = keep(new B.DynamicTexture("mt", { width: 512, height: 220 }, scene, true)), sm = keep(new B.StandardMaterial("ms", scene));
  sm.diffuseTexture = dt; sm.emissiveTexture = dt; sm.disableLighting = true; sm.backFaceCulling = false;
  const sc = B.MeshBuilder.CreatePlane("scr", { width: w * 0.84, height: h * 0.62 }, scene); sc.position.set(pos.x, pos.y + h * 0.08, pos.z - 0.46); sc.material = sm; sc.isPickable = false;
  const o = { body, sc, dt, sm, s: null, objs: [body, sc, dt, sm],
    set(txt, sub) { const k = txt + "|" + (sub || ""); if (k === o.s) return; o.s = k; const g = dt.getContext(); g.fillStyle = "#0b1a12"; g.fillRect(0, 0, 512, 220); g.fillStyle = "#7dffa0"; g.font = "bold 118px 'Consolas', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, sub ? 92 : 112); if (sub) { g.font = "44px 'Noto Sans KR', sans-serif"; g.fillStyle = "#5fc489"; g.fillText(sub, 256, 186); } dt.update(); } };
  [-1, 1].forEach((s) => { const tm = cyl(0.36, 0.3, v3(pos.x + s * w * 0.32, pos.y - h * 0.36, pos.z - 0.5), solidMat(s < 0 ? "#222831" : "#d23b3b", { e: 0.2 }), null, { rx: Math.PI / 2, tess: 20 }); o.objs.push(tm); });
  return o;
}
function bulb(pos, info) {
  const base = cyl(0.8, 0.8, pos, solidMat("#b9c0c8", { e: 0.1, s: 0.9 }), info, { tess: 28 }); noGlow(base);
  const gm = keep(new B.StandardMaterial("bg", scene)); gm.diffuseColor = new C3(0.9, 0.95, 1); gm.alpha = 0.22; gm.specularColor = new C3(1, 1, 1); gm.specularPower = 100; gm.emissiveColor = new C3(0, 0, 0);
  const gl = ball(1.7, pos.add(v3(0, 1.15, 0)), gm, info, 32);
  const fm = keep(new B.StandardMaterial("fil", scene)); fm.disableLighting = true; fm.emissiveColor = new C3(0.25, 0.2, 0.15);
  const fl = B.MeshBuilder.CreateTorus("fil", { diameter: 0.5, thickness: 0.06, tessellation: 24 }, scene); fl.position = pos.add(v3(0, 1.1, 0)); fl.rotation.x = Math.PI / 2; fl.material = fm; fl.isPickable = false;
  const o = { objs: [base, gl, fl], set(k) { k = clamp(k); fm.emissiveColor.set(lerp(0.25, 1.6, k), lerp(0.2, 1.25, k), lerp(0.15, 0.45, k)); gm.emissiveColor.set(0.5 * k, 0.42 * k, 0.15 * k); } };
  o.set(0); return o;
}
function knife(pos, info) {   // 칼 스위치
  const bm = solidMat("#3a2f28", { e: 0.08, s: 0.2 }), mm = solidMat("#d7b25a", { e: 0.15, s: 0.9 });
  const base = box(2.6, 0.3, 1.2, pos, bm, info); const c1 = box(0.25, 0.6, 0.5, pos.add(v3(-1, 0.4, 0)), mm, null), c2 = box(0.25, 0.6, 0.5, pos.add(v3(1, 0.4, 0)), mm, null);
  const piv = new B.TransformNode("piv", scene); piv.position = pos.add(v3(-1, 0.55, 0));
  const lev = box(2.2, 0.12, 0.3, v3(1.1, 0, 0), mm, info); lev.parent = piv; const hd = cyl(0.35, 0.7, v3(2.25, 0, 0), solidMat("#1d1d1d", { e: 0.05 }), null, { tess: 16 }); hd.parent = piv;
  [base, c1, c2, lev, hd].forEach(noGlow);
  return { objs: [base, c1, c2, lev, hd, piv], set(k) { piv.rotation.z = lerp(1.05, 0, clamp(k)); } };
}
function arrowMesh(hex, s = 1) { const m = B.MeshBuilder.CreateCylinder("ar", { diameterTop: 0, diameterBottom: 0.55 * s, height: 0.8 * s, tessellation: 18 }, scene); m.material = emat(hex); m.isPickable = false; return m; }
function placeArrow(m, p, dir) { m.position.copyFrom(p); m.rotationQuaternion = m.rotationQuaternion || new B.Quaternion(); upTo(dir, m.rotationQuaternion); }
const wireC = (path, hex, info, r = 0.09) => { const m = tube(path, () => r, solidMat(hex, { e: 0.15, s: 0.5 }), info, 12); noGlow(m); return m; };
function tri(n, a, b) { return a.add(b.subtract(a).scale(n)); }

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

// ═════════════════════════ ③ 볼타 전지와 분극 ═════════════════════════
const NV = {};
const VX = 3.0, VB_D = 12.4;
const ST_V = [
  { n: "볼타 전지 (1800)", t0: 0, d: H`볼타 전지는 아연판과 구리판을 묽은 황산 한 용액에 함께 넣은 전지이다. 1800년 볼타가 만든 최초의 화학 전지에서 이름을 땄다. 스위치를 열어 두어도 아연판에서는 기포가 조금 생긴다 — 아연이 산($\text{H}^+$)과 직접 반응하기 때문이다.` },
  { n: "전류가 흐른다", t0: 7, d: H`아연이 산화되어 녹아 나가고($\text{Zn} \to \text{Zn}^{2+} + 2e^-$), 전자는 도선을 따라 구리판으로 간다. 구리판 표면에서는 구리 이온이 아니라 용액의 $\text{H}^+$ 이 전자를 받아 <b>수소 기체</b>가 된다($2\text{H}^+ + 2e^- \to \text{H}_2$). 구리는 반응하지 않고 전자를 건네주는 자리일 뿐이다.` },
  { n: "분극: 전압이 떨어진다", t0: 18, d: H`수소 기포가 구리판 표면을 덮으면 $\text{H}^+$ 이 전극에 닿기 어려워지고, 기포 자체도 전류를 막는다. 그래서 전압이 금방 떨어지고 전구가 어두워진다. 이것을 <b>분극</b>이라 한다.` },
  { n: "감극제를 넣으면", t0: 30, d: H`과산화 수소($\text{H}_2\text{O}_2$) 같은 <b>감극제</b>를 넣으면 구리판에서 $\text{H}^+$ 대신 $\text{H}_2\text{O}_2$ 가 전자를 받아 물이 된다. 수소 기체가 생기지 않으니 기포가 사라지고 전압이 되살아난다.` },
  { n: "다니엘 전지와 견주기", t0: 40, d: H`다니엘 전지는 (+)극에서 $\text{Cu}^{2+}$ 가 환원되어 고체 구리가 붙을 뿐 기체가 생기지 않는다. 또 아연이 $\text{Cu}^{2+}$ 와 직접 만나지 않도록 용액을 염다리로 나누었다. 그래서 분극 없이 전압이 오래 유지된다.` }];
const CAM_V = [[v3(0, 3.6, 0), 30, -Math.PI / 2 - 0.25, 1.3], [v3(0, 5.4, 0), 33, -Math.PI / 2 + 0.15, 1.28], [v3(VX * 0.5, 4.6, 0), 29.5, -Math.PI / 2 + 0.3, 1.3], [v3(VX * 0.5, 5.4, 0), 33, -Math.PI / 2 + 0.25, 1.3], [v3(0, 4.4, 0), 31.5, -Math.PI / 2 - 0.2, 1.3]];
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
  g.font = `16px ${F}`; g.fillStyle = "#9fb3cc"; g.textAlign = "left"; g.fillText("H⁺/H₂", xl + 3, Y(0) - 5); g.fillText("0.00", xl + xw + 10, Y(0) + 4);
  Object.entries(METAL).forEach(([k, m]) => { const y = Y(m.E), dy = k === "Pb" ? 11 : 6, hi = k === an || k === ca, col = k === an ? COL.ox : k === ca ? COL.red : "#7c8ea4";
    g.strokeStyle = col; g.lineWidth = hi ? 5 : 3; g.beginPath(); g.moveTo(xl, y); g.lineTo(xl + xw, y); g.stroke();
    g.font = `${hi ? "bold 20px" : "18px"} ${F}`; g.fillStyle = hi ? "#fff" : "#a9b9cc"; g.textAlign = "right"; g.fillText(`${m.n} ${k}`, xl - 22, y + dy);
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
