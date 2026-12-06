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
