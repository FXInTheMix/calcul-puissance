"use strict";

/* ============================================================
   Calculatrice de puissance électrique
   Triphasé : S = √3·U·I   P = √3·U·I·cosφ   Q = √3·U·I·sinφ
   Monophasé : S = U·I     P = U·I·cosφ      Q = U·I·sinφ
   S² = P² + Q² ;  sinφ = √(1 − cos²φ)
   Rendement : I = P / (k·U·cosφ·η)  où k = √3 (tri) ou 1 (mono)
   ============================================================ */

const SQRT3 = Math.sqrt(3);

const els = {
  btnTri: document.getElementById("btn-tri"),
  btnMono: document.getElementById("btn-mono"),
  btnModeP: document.getElementById("btn-mode-puissance"),
  btnModeI: document.getElementById("btn-mode-courant"),
  btnSrcP: document.getElementById("btn-src-p"),
  btnSrcS: document.getElementById("btn-src-s"),
  labelP: document.getElementById("label-p"),
  formula: document.getElementById("formula-display"),
  u: document.getElementById("inp-u"),
  unitU: document.getElementById("unit-u"),
  i: document.getElementById("inp-i"),
  p: document.getElementById("inp-p"),
  unitP: document.getElementById("unit-p"),
  cos: document.getElementById("inp-cos"),
  eta: document.getElementById("inp-eta"),
  outS: document.getElementById("out-s"),
  outP: document.getElementById("out-p"),
  outQ: document.getElementById("out-q"),
  outI: document.getElementById("out-i"),
  outPu: document.getElementById("out-pu"),
  rowEta: document.getElementById("row-eta"),
  error: document.getElementById("error"),
  onlyPuissance: document.querySelectorAll(".only-puissance"),
  onlyCourant: document.querySelectorAll(".only-courant"),
  examples: document.querySelectorAll(".example"),
};

let triphase = true;
let modeCourant = false; // false : U,I -> puissances ; true : P ou S, U -> I
let srcS = false;        // en mode courant : false = saisie de P, true = saisie de S

/* ---------- Formatage ---------- */

function fmt(value, unit) {
  if (!isFinite(value)) return "—";
  const abs = Math.abs(value);
  let s;
  if (abs >= 1e9) s = (value / 1e9).toFixed(3) + " G";
  else if (abs >= 1e6) s = (value / 1e6).toFixed(3) + " M";
  else if (abs >= 1e3) s = (value / 1e3).toFixed(3) + " k";
  else if (abs >= 1) s = value.toFixed(2);
  else if (abs >= 0.001) s = value.toFixed(4);
  else if (abs === 0) s = "0";
  else s = value.toExponential(3);
  return s.replace(".", ",") + " " + unit;
}

function num(el) {
  const v = parseFloat(String(el.value).replace(",", "."));
  return isFinite(v) ? v : null;
}

/* Courant : toujours affiché en ampères */
function fmtA(v) {
  if (!isFinite(v)) return "—";
  let s;
  if (Math.abs(v) >= 1000) s = v.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");
  else s = v.toFixed(2);
  return s.replace(".", ",") + " A";
}

function readCos() {
  const v = num(els.cos);
  if (v === null) return 1;
  if (v > 1 && v <= 100) return v / 100; // tolère 85 pour 0,85
  return v;
}

/* ---------- Calculs ---------- */

function computeFromCurrent(U, I, cosPhi, eta) {
  const k = triphase ? SQRT3 : 1;
  const S = k * U * I;
  const P = S * cosPhi;
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const Q = S * sinPhi;
  return { S, P, Q, I, Pu: eta !== null ? P * eta : null };
}

function computeFromPower(U, P, cosPhi, eta) {
  const k = triphase ? SQRT3 : 1;
  const denom = k * U * cosPhi * (eta !== null ? eta : 1);
  const I = P / denom;
  const S = P / cosPhi;
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const Q = S * sinPhi;
  return { S, P, Q, I, Pu: eta !== null ? P * eta : null };
}

/* Saisie de la puissance apparente S : I = S/(k·U), P = S·cosφ, Q = S·sinφ */
function computeFromApparent(U, S, cosPhi, eta) {
  const k = triphase ? SQRT3 : 1;
  const I = S / (k * U);
  const P = S * cosPhi;
  const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
  const Q = S * sinPhi;
  return { S, P, Q, I, Pu: eta !== null ? P * eta : null };
}

/* ---------- Rendu ---------- */

function update() {
  hideError();
  els.outS.textContent = "—";
  els.outP.textContent = "—";
  els.outQ.textContent = "—";
  els.outI.textContent = "—";
  els.outPu.textContent = "—";

  const U = num(els.u) * parseFloat(els.unitU.value);
  const cosPhi = readCos();
  const eta = num(els.eta);
  const hasEta = eta !== null && eta > 0 && eta <= 1;
  els.rowEta.classList.toggle("hidden", !hasEta);

  if (U === null || U <= 0) return;

  if (cosPhi <= 0 || cosPhi > 1) {
    showError("cosφ doit être compris entre 0 (exclu) et 1.");
    return;
  }
  if (hasEta && (eta <= 0 || eta > 1)) {
    showError("Le rendement η doit être compris entre 0 (exclu) et 1.");
    return;
  }

  let r;
  if (!modeCourant) {
    const I = num(els.i);
    if (I === null || I < 0) return;
    r = computeFromCurrent(U, I, cosPhi, hasEta ? eta : null);
  } else {
    const val = num(els.p) * parseFloat(els.unitP.value);
    if (val === null || val <= 0) return;
    r = srcS
      ? computeFromApparent(U, val, cosPhi, hasEta ? eta : null)
      : computeFromPower(U, val, cosPhi, hasEta ? eta : null);
  }

  els.outS.textContent = fmt(r.S, "VA");
  els.outP.textContent = fmt(r.P, "W");
  els.outQ.textContent = fmt(r.Q, "VAR");
  els.outI.textContent = fmtA(r.I);
  if (hasEta) els.outPu.textContent = fmt(r.Pu, "W");
}

function showError(msg) {
  els.error.textContent = msg;
  els.error.classList.remove("hidden");
}
function hideError() {
  els.error.classList.add("hidden");
}

/* ---------- Interface ---------- */

function setTriphase(t) {
  triphase = t;
  els.btnTri.classList.toggle("active", t);
  els.btnMono.classList.toggle("active", !t);
  els.btnTri.setAttribute("aria-selected", String(t));
  els.btnMono.setAttribute("aria-selected", String(!t));
  const k = t ? "√3" : "";
  els.formula.innerHTML =
    `S = ${k}U·I &nbsp;·&nbsp; P = ${k}U·I·cosφ &nbsp;·&nbsp; Q = ${k}U·I·sinφ`;
  update();
}

function setMode(courant) {
  modeCourant = courant;
  els.btnModeP.classList.toggle("active", !courant);
  els.btnModeI.classList.toggle("active", courant);
  els.btnModeP.setAttribute("aria-selected", String(!courant));
  els.btnModeI.setAttribute("aria-selected", String(courant));
  els.onlyPuissance.forEach((n) => n.classList.toggle("hidden", courant));
  els.onlyCourant.forEach((n) => n.classList.toggle("hidden", !courant));
  update();
}

/* En mode courant : saisie via P (active) ou S (apparente) */
function setSource(s) {
  srcS = s;
  els.btnSrcP.classList.toggle("active", !s);
  els.btnSrcS.classList.toggle("active", s);
  els.btnSrcP.setAttribute("aria-selected", String(!s));
  els.btnSrcS.setAttribute("aria-selected", String(s));
  if (s) {
    els.labelP.textContent = "Puissance apparente S";
    els.unitP.options[0].textContent = "VA";
    els.unitP.options[1].textContent = "kVA";
  } else {
    els.labelP.textContent = "Puissance active P";
    els.unitP.options[0].textContent = "W";
    els.unitP.options[1].textContent = "kW";
  }
  update();
}

els.btnTri.addEventListener("click", () => setTriphase(true));
els.btnMono.addEventListener("click", () => setTriphase(false));
els.btnModeP.addEventListener("click", () => setMode(false));
els.btnModeI.addEventListener("click", () => setMode(true));
els.btnSrcP.addEventListener("click", () => setSource(false));
els.btnSrcS.addEventListener("click", () => setSource(true));

[els.u, els.i, els.p, els.cos, els.eta].forEach((el) =>
  el.addEventListener("input", update)
);
[els.unitU, els.unitP].forEach((el) => el.addEventListener("change", update));

/* Exemples pré-remplis */
els.examples.forEach((btn) => {
  btn.addEventListener("click", () => {
    const ex = JSON.parse(btn.dataset.ex);
    setTriphase(ex.tri);
    els.unitU.value = ex.u >= 1000 ? "1000" : "1";
    els.u.value = ex.u >= 1000 ? ex.u / 1000 : ex.u;
    if (ex.p !== undefined) {
      setMode(true);
      setSource(false);
      els.unitP.value = "1000";
      els.p.value = ex.p / 1000;
    } else if (ex.s !== undefined) {
      setMode(true);
      setSource(true);
      els.unitP.value = "1000";
      els.p.value = ex.s / 1000;
    } else if (ex.i !== undefined) {
      setMode(false);
      els.i.value = ex.i;
    }
    els.cos.value = ex.cos !== 1 ? ex.cos : "";
    update();
  });
});

/* Sauvegarde de la saisie */
const STORAGE_KEY = "calc-puissance-state";
function save() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        tri: triphase,
        mode: modeCourant,
        srcS: srcS,
        u: els.u.value, unitU: els.unitU.value,
        i: els.i.value, p: els.p.value, unitP: els.unitP.value,
        cos: els.cos.value, eta: els.eta.value,
      })
    );
  } catch (e) { /* localStorage indisponible */ }
}
function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!s) return;
    setTriphase(!!s.tri);
    setMode(!!s.mode);
    setSource(!!s.srcS);
    els.u.value = s.u || "";
    els.unitU.value = s.unitU || "1";
    els.i.value = s.i || "";
    els.p.value = s.p || "";
    els.unitP.value = s.unitP || "1";
    els.cos.value = s.cos || "";
    els.eta.value = s.eta || "";
  } catch (e) { /* ignore */ }
}

document.addEventListener("input", save);
document.addEventListener("change", save);

restore();
update();
