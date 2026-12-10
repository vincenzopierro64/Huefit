import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ALL_COLORS } from "./colorEngine";

// ─────────────────────────────────────────────────────────────
// Manichino 3D procedurale (three.js): gratuito, offline, istantaneo.
// Ogni capo usa esattamente il colore HEX scelto; i bicolore sono divisi a metà.
// ─────────────────────────────────────────────────────────────

const SKIN = "#F4F2EE"; // manichino bianco lucido, come nel catalogo
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const hexOf = (k) => (k ? ALL_COLORS[k]?.hex || null : null);

export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

function makeMaterial(c1, c2, opts = {}) {
  const kind = opts.kind || "fabric";
  const base = {
    roughness: opts.roughness ?? (kind === "fabric" ? 0.88 : kind === "plastic" ? 0.22 : 0.4),
    metalness: opts.metalness ?? 0,
    side: opts.side ?? THREE.FrontSide,
  };
  if (kind === "fabric") Object.assign(base, { sheen: 0.35, sheenRoughness: 0.8, sheenColor: new THREE.Color("#ffffff").multiplyScalar(0.15) });
  if (kind === "plastic") Object.assign(base, { clearcoat: 0.7, clearcoatRoughness: 0.25 });
  if (kind === "leather") Object.assign(base, { clearcoat: 0.3, clearcoatRoughness: 0.45 });
  if (opts.opacity != null) Object.assign(base, { transparent: true, opacity: opts.opacity });
  if (c2) {
    // regola 60-30-10: il dominante copre più superficie (bicolore 65/35, tricolore 60/30/10)
    const parts = opts.c3 ? [[c1, 6], [c2, 3], [opts.c3, 1]] : [[c1, 13], [c2, 7]];
    const cv = document.createElement("canvas");
    cv.width = parts.reduce((t, [, w]) => t + w, 0); cv.height = 1;
    const g = cv.getContext("2d");
    let x = 0;
    for (const [c, w] of parts) { g.fillStyle = c; g.fillRect(x, 0, w, 1); x += w; }
    const tex = new THREE.CanvasTexture(cv);
    tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.NearestFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshPhysicalMaterial({ ...base, map: tex });
  }
  return new THREE.MeshPhysicalMaterial({ ...base, color: new THREE.Color(c1) });
}

// Cilindro tra due punti (arti, maniche, gambe)
function limb(group, a, b, rA, rB, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(rB, rA, len, 28, 1, false);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(a).add(dir.clone().multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  m.castShadow = true;
  group.add(m);
  return m;
}
function ball(group, p, r, mat, scale) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.position.copy(p);
  if (scale) m.scale.set(...scale);
  m.castShadow = true;
  group.add(m);
  return m;
}
// Solido di rivoluzione schiacciato in profondità (busto, gonna, vestito, giacca)
function lathe(group, profile, mat, { scaleZ = 0.7, phiStart = 0, phiLength = Math.PI * 2 } = {}) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 64, phiStart, phiLength);
  const m = new THREE.Mesh(geo, mat);
  m.scale.z = scaleZ;
  m.castShadow = true;
  group.add(m);
  return m;
}

// ── Omino 3D stilizzato, slanciato: testa a sfera, corpo snello, gambe lunghe, piedi ovali ──
const BODY = "#F6F6F4";
const HEAD_Y = 2.95, HEAD_R = 0.43;
const armPath = (s) => ({ sh: V(s * 0.37, 2.3), el: V(s * 0.5, 1.86), wr: V(s * 0.585, 1.44) });

function capsule(group, a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const geo = new THREE.CapsuleGeometry(r, Math.max(dir.length(), 0.001), 12, 32);
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(a).add(dir.clone().multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  m.castShadow = true; group.add(m); return m;
}
// Braccio/manica: due capsule dello stesso raggio (nessuno scalino al gomito)
function armCaps(group, s, r, mat, upto = 1) {
  const { sh, el, wr } = armPath(s);
  if (upto <= 0.5) { capsule(group, sh, sh.clone().lerp(el, upto * 2), r, mat); return; }
  capsule(group, sh, el, r, mat);
  capsule(group, el, el.clone().lerp(wr, (upto - 0.5) * 2), r, mat);
}
// Lathe con apertura frontale variabile per anello (scollo a V vero, revers della giacca)
function openLathe(group, profile, mat, scaleZ = 0.84, seg = 64) {
  const pos = [], idx = [];
  profile.forEach(([r, y, gap]) => {
    for (let j = 0; j <= seg; j++) {
      const phi = gap / 2 + (j / seg) * (Math.PI * 2 - gap);
      pos.push(Math.sin(phi) * r, y, Math.cos(phi) * r);
    }
  });
  for (let i = 0; i < profile.length - 1; i++)
    for (let j = 0; j < seg; j++) {
      const a = i * (seg + 1) + j, b = a + seg + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.scale.z = scaleZ; m.castShadow = true; group.add(m); return m;
}

function buildFigure(outfit, options, gender, isDressMode) {
  const g = new THREE.Group();
  const female = gender === "donna";
  const {
    topType = "shirt", topSleeves = "long", jacketOpen = false, hatStyle = "none",
    pantsLength = "long", shoesStyle = "closed", heelType = "flat", heelOpen = "closed", bottomType = "pants",
    topFit = "regolare", bottomFit = "regolare", jacketFit = "regolare", shoeType = "stringate",
  } = options || {};
  // Vestibilità: di quanto si allarga ogni capo rispetto alla misura regolare
  const TOP_D = { aderente: -0.008, regolare: 0, oversize: 0.06 }[topFit] ?? 0;
  const SLV_R = { aderente: 0.113, regolare: 0.122, oversize: 0.15 }[topFit] ?? 0.122;
  // la giacca contiene sempre la maglia: sopra una maglia oversize si allarga quanto basta per coprirla
  const JK = Math.max({ aderente: 0.975, regolare: 1, oversize: 1.13 }[jacketFit] ?? 1, topFit === "oversize" ? 1.1 : 0);
  const JSLV_R = Math.max({ aderente: 0.134, regolare: 0.142, oversize: 0.172 }[jacketFit] ?? 0.142, SLV_R + 0.016);
  const skirt = female && !isDressMode && bottomType === "gonna";
  const shortPants = !skirt && pantsLength === "short";
  const heels = female && heelType === "heels" && shoesStyle !== "open";

  const body = makeMaterial(BODY, null, { kind: "plastic", roughness: 0.5 });
  const mat = (k1, k2, o = {}, k3) => { const c1 = hexOf(k1); return c1 ? makeMaterial(c1, hexOf(k2), { ...o, c3: k2 ? hexOf(k3) : null }) : null; };
  const top = mat(outfit.top_color, outfit.top_color2, {}, outfit.top_color3) || makeMaterial("#ECECEA");
  const pants = mat(outfit.pants_color, outfit.pants_color2, {}, outfit.pants_color3);
  const shoes = mat(outfit.shoes_color, outfit.shoes_color2, { kind: "leather" }, outfit.shoes_color3);
  const socks = !female ? mat(outfit.socks_color, outfit.socks_color2, {}, outfit.socks_color3) : null;
  const belt = mat(outfit.belt_color, outfit.belt_color2, { kind: "leather" }, outfit.belt_color3);
  const jacket = mat(outfit.jacket_color, outfit.jacket_color2, { side: THREE.DoubleSide }, outfit.jacket_color3);
  const hat = mat(outfit.hat_color, outfit.hat_color2, {}, outfit.hat_color3);
  const tie = !female ? mat(outfit.tie_color, outfit.tie_color2, { kind: "silk", roughness: 0.4 }, outfit.tie_color3) : null;
  const bag = female ? mat(outfit.borsa_color, outfit.borsa_color2, { kind: "leather" }) : null;
  const jewel = female ? mat(outfit.gioielli_color, null, { kind: "metal", roughness: 0.2, metalness: 0.9 }) : null;
  const collantHex = female ? hexOf(outfit.collant_color) : null;
  const legMat = collantHex
    ? makeMaterial("#" + new THREE.Color(BODY).lerp(new THREE.Color(collantHex), 0.72).getHexString(), null, { kind: "silk", roughness: 0.5 })
    : body;
  const lift = heels ? 0.08 : 0;
  const darker = (k, f) => makeMaterial("#" + new THREE.Color(hexOf(k) || "#ECECEA").multiplyScalar(f).getHexString());

  // ── Corpo bianco ──
  lathe(g, [[0, 1.36], [0.24, 1.39], [0.33, 1.5], [0.355, 1.68], [0.345, 1.9], [0.35, 2.1], [0.355, 2.28], [0.325, 2.41], [0.2, 2.5], [0.1, 2.54], [0, 2.55]], body, { scaleZ: 0.8 });
  ball(g, V(0, HEAD_Y), HEAD_R, body); // testa a sfera
  for (const s of [-1, 1]) {
    capsule(g, V(s * 0.17, 1.44), V(s * 0.18, 0.3 + lift), 0.16, legMat); // gamba lunga e snella
    armCaps(g, s, 0.1, body);                                             // braccio
    const hand = ball(g, V(s * 0.6, 1.33), 0.11, body, [0.8, 1.1, 0.65]);  // mano a manopola
    hand.rotation.z = s * 0.12;
    capsule(g, V(s * 0.55, 1.39), V(s * 0.54, 1.3), 0.04, body).position.z = 0.05; // pollice
  }

  // ── Calzini (uomo): appena più larghi della gamba, sotto l'orlo del pantalone ──
  if (socks && shoesStyle !== "open") for (const s of [-1, 1]) capsule(g, V(s * 0.18, 0.3), V(s * 0.178, 0.47), 0.164, socks);

  // ── Piedi / scarpe ──
  for (const s of [-1, 1]) {
    const x = s * 0.185;
    if (shoesStyle === "open") {
      ball(g, V(x, 0.11, 0.1), 0.17, body, [0.95, 0.58, 1.55]);
      const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 32), shoes || body);
      sole.scale.set(1.0, 1, 1.6); sole.position.set(x, 0.022, 0.1); g.add(sole);
      for (const z of [0.03, 0.2]) {
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.022, 10, 32, Math.PI), shoes || body);
        strap.position.set(x, 0.05, z); strap.rotation.set(0, Math.PI / 2, 0); strap.scale.set(1, 0.72, 1); g.add(strap);
      }
    } else if (heels) {
      const f = ball(g, V(x, 0.15, 0.09), 0.16, shoes || body, [0.95, 0.62, 1.45]); f.rotation.x = -0.3;
      capsule(g, V(x, 0.02, -0.09), V(x, 0.14, -0.09), 0.03, shoes || body);
      if (heelOpen === "open") ball(g, V(x, 0.12, 0.28), 0.05, body);
    } else {
      const sm = shoes || body;
      const soleMat = (c) => makeMaterial(c, null, { kind: "plastic", roughness: 0.6 });
      const shoeHex = hexOf(outfit.shoes_color) || "#888888";
      const dark = "#" + new THREE.Color(shoeHex).multiplyScalar(0.45).getHexString();
      if (shoeType === "sneakers") {               // tomaia morbida + suola spessa chiara
        ball(g, V(x, 0.16, 0.1), 0.2, sm, [1.0, 0.62, 1.58]);
        const lightShoe = new THREE.Color(shoeHex).getHSL({}).l > 0.85;
        const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.075, 40), soleMat(lightShoe ? "#C9C9C6" : "#F4F4F2"));
        sole.scale.set(1.02, 1, 1.62); sole.position.set(x, 0.04, 0.1); sole.castShadow = true; g.add(sole);
        ball(g, V(x, 0.22, 0.3), 0.06, soleMat(lightShoe ? "#C9C9C6" : "#F4F4F2"), [1.4, 0.35, 0.5]); // allacciatura
      } else if (shoeType === "stivaletti") {      // piede + gambale alla caviglia
        ball(g, V(x, 0.13, 0.1), 0.2, sm, [1.0, 0.66, 1.6]);
        capsule(g, V(s * 0.18, 0.18), V(s * 0.178, 0.4), 0.178, sm); // gambale (copre la calza)
        const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 36), soleMat(dark));
        sole.scale.set(1.0, 1, 1.6); sole.position.set(x, 0.02, 0.1); g.add(sole);
      } else if (shoeType === "mocassini") {       // basso, con mascherina sul collo del piede
        ball(g, V(x, 0.11, 0.1), 0.2, sm, [1.0, 0.56, 1.6]);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 24, Math.PI), soleMat(dark));
        band.position.set(x, 0.19, 0.22); band.rotation.set(-Math.PI / 2 + 0.35, 0, 0); g.add(band);
        if (shortPants) ball(g, V(x, 0.22, -0.02), 0.13, body, [1, 0.6, 1]);  // caviglia nuda (calza invisibile)
      } else if (shoeType === "ballerine") {       // scarpa sottile, collo del piede scoperto
        ball(g, V(x, 0.12, 0.08), 0.165, body, [0.95, 0.6, 1.5]);
        ball(g, V(x, 0.08, 0.1), 0.175, sm, [0.98, 0.48, 1.55]);
      } else {                                     // stringate: classiche con suola scura
        ball(g, V(x, 0.13, 0.1), 0.2, sm, [1.0, 0.66, 1.6]);
        const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 36), soleMat(dark));
        sole.scale.set(1.0, 1, 1.6); sole.position.set(x, 0.018, 0.1); g.add(sole);
        for (const z of [0.2, 0.26, 0.32]) ball(g, V(x, 0.235 - (z - 0.2) * 0.35, z), 0.012, soleMat(dark), [5, 1, 1]); // lacci
      }
    }
  }

  // ── Parte inferiore ──
  if (isDressMode) {
    lathe(g, [[0.13, 2.56], [0.25, 2.5], [0.365, 2.4], [0.37, 2.2], [0.36, 1.95], [0.375, 1.7], [0.42, 1.45], [0.55, 0.92], [0.54, 0.9]], top, { scaleZ: 0.84 }).material.side = THREE.DoubleSide;
  } else if (skirt && pants) {
    const sk = {
      aderente: [[0.372, 1.82], [0.39, 1.62], [0.37, 1.02], [0.36, 1.0]],
      regolare: [[0.372, 1.82], [0.385, 1.62], [0.5, 1.02], [0.49, 1.0]],
      oversize: [[0.372, 1.82], [0.43, 1.66], [0.7, 1.02], [0.69, 1.0]],
    }[bottomFit] || [[0.372, 1.82], [0.385, 1.62], [0.5, 1.02], [0.49, 1.0]];
    lathe(g, sk, pants, { scaleZ: 0.86 }).material.side = THREE.DoubleSide;
  } else if (pants) {
    const hip = bottomFit === "oversize" ? 0.03 : 0;
    lathe(g, [[0, 1.33], [0.255 + hip, 1.36], [0.345 + hip, 1.5], [0.372 + hip * 0.6, 1.68], [0.368 + hip * 0.4, 1.82]], pants, { scaleZ: 0.82 });
    const hem = shortPants ? 0.9 : 0.12 + lift;
    for (const s of [-1, 1]) {
      if (bottomFit === "aderente") {           // a sigaretta: si stringe verso la caviglia
        limb(g, V(s * 0.17, 1.56), V(s * 0.18, hem), 0.182, shortPants ? 0.176 : 0.168, pants);
      } else if (bottomFit === "oversize") {    // gamba ampia, si allarga verso l'orlo
        limb(g, V(s * 0.18, 1.56), V(s * 0.205, hem), 0.19, shortPants ? 0.235 : 0.255, pants);
      } else {
        capsule(g, V(s * 0.17, 1.44), V(s * 0.18, shortPants ? 1.0 : 0.3 + lift), 0.185, pants);
      }
    }
  }

  // ── Busto e maniche (camicia infilata nei pantaloni) ──
  if (!isDressMode) {
    const d = TOP_D;
    const torsoTop = [[0.365 + d, 2.1], [0.37 + d, 2.28], [0.34 + d * 0.8, 2.42], [0.215, 2.51], [0.13, 2.56]];
    // l'oversize esce dai pantaloni e cade morbido sui fianchi
    const topProf = topFit === "oversize"
      ? [[0.41 + d * 0.4, 1.46], [0.42 + d * 0.5, 1.5], [0.41 + d * 0.6, 1.7], [0.36 + d, 1.9], ...torsoTop]
      : [[0.36 + d, 1.72], [0.36 + d, 1.9], ...torsoTop];
    lathe(g, topProf, top, { scaleZ: 0.82 }).material.side = THREE.DoubleSide;
    if (topSleeves !== "sleeveless") for (const s of [-1, 1]) armCaps(g, s, SLV_R, top, topSleeves === "long" ? 0.94 : (topFit === "oversize" ? 0.48 : 0.4));
    // colletto: piccolo, aderente al collo (resta dentro il collo della giacca)
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.135, topType === "shirt" ? 0.038 : 0.022, 12, 40), top);
    collar.position.set(0, 2.55, 0.01); collar.rotation.x = Math.PI / 2 - 0.12; collar.scale.set(1, 0.85, 1); g.add(collar);
    if (topType === "shirt" && !tie) {
      const bm = darker(outfit.top_color, 0.72);
      for (const y of [2.32, 2.14, 1.96]) ball(g, V(0, y, 0.302), 0.015, bm);
    }
  }

  // ── Cravatta ──
  if (tie && topType === "shirt" && !isDressMode) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 10, 40), tie);
    band.position.set(0, 2.555, 0.01); band.rotation.x = Math.PI / 2 - 0.12; band.scale.set(1, 0.85, 1); g.add(band);
    const sh = new THREE.Shape();
    sh.moveTo(-0.035, 0); sh.lineTo(0.035, 0); sh.lineTo(0.08, -0.44); sh.lineTo(0, -0.54); sh.lineTo(-0.08, -0.44); sh.closePath();
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }), tie);
    t.position.set(0, 2.42, 0.305); t.castShadow = true; g.add(t); // lama appoggiata sul petto
    const knot = ball(g, V(0, 2.465, 0.255), 0.05, tie, [1, 1.1, 0.7]); knot.rotation.x = -0.5; // nodo
  }

  // ── Cintura ──
  if (belt && !isDressMode && !(jacket && !jacketOpen) && topFit !== "oversize") { // coperta anche dalla maglia oversize, fuori dai pantaloni; // sotto una giacca chiusa la cintura non si vede
    const bR = 0.368 + (bottomFit === "oversize" ? 0.008 : 0); // appoggiata sul pantalone, dentro la giacca
    const b = new THREE.Mesh(new THREE.TorusGeometry(bR, 0.022, 10, 48), belt);
    b.position.set(0, 1.78, 0); b.rotation.x = Math.PI / 2; b.scale.set(1, 0.83, 1); g.add(b);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 0.025), makeMaterial("#C8B27A", null, { kind: "metal", metalness: 0.85, roughness: 0.3 }));
    buckle.position.set(0, 1.78, bR * 0.83 + 0.004); g.add(buckle);
  }

  // ── Giacca: revers a V che si chiude al bottone, orlo leggermente aperto ──
  if (jacket) {
    const prof = jacketOpen
      ? [[0.19, 2.6, 1.3], [0.3, 2.52, 1.25], [0.395, 2.4, 1.15], [0.4, 2.2, 1.05], [0.405, 1.95, 1.0], [0.415, 1.75, 0.95], [0.42, 1.55, 0.95], [0.42, 1.36, 1.0], [0.415, 1.32, 1.0]]
      : [[0.19, 2.6, 1.3], [0.3, 2.52, 1.2], [0.395, 2.4, 1.0], [0.4, 2.2, 0.62], [0.405, 1.98, 0.22], [0.415, 1.8, 0.02], [0.42, 1.55, 0.02], [0.42, 1.38, 0.3], [0.415, 1.33, 0.38]];
    openLathe(g, prof.map(([r, y, gap]) => [r * JK, y, gap]), jacket, 0.84);
    for (const s of [-1, 1]) armCaps(g, s, JSLV_R, jacket, 0.92);
    if (!jacketOpen) {
      const bm = darker(outfit.jacket_color, 0.6);
      for (const y of [1.74, 1.56]) ball(g, V(0, y, 0.35), 0.02, bm);
    }
  }

  // ── Borsa (appesa alla mano) ──
  if (bag) {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.25, 0.12), bag);
    bx.position.set(-0.64, 1.02, 0.04); bx.castShadow = true; g.add(bx);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.017, 8, 24, Math.PI), bag);
    h.position.set(-0.64, 1.14, 0.04); g.add(h);
  }

  // ── Gioielli ──
  if (jewel) {
    const n = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 48), jewel);
    n.position.set(0, 2.5, 0.03); n.rotation.x = Math.PI / 2 - 0.4; n.scale.set(1, 1.1, 1); g.add(n);
    ball(g, V(0, 2.41, 0.27), 0.028, jewel);
    for (const s of [-1, 1]) ball(g, V(s * 0.42, 2.85, 0.04), 0.03, jewel);
  }

  // ── Cappello: modellato sulla testa di riferimento (r 0.55, centro 2.62) e poi scalato ──
  if (hat) {
    const hg = new THREE.Group();
    const k = HEAD_R / 0.55;
    hg.scale.setScalar(k); hg.position.y = HEAD_Y - 2.62 * k; g.add(hg);
    const style = hatStyle && hatStyle !== "none" ? hatStyle : "fedora";
    const add = (geo, pos, rot, scale) => { const m = new THREE.Mesh(geo, hat); m.position.set(...pos); if (rot) m.rotation.set(...rot); if (scale) m.scale.set(...scale); m.castShadow = true; hg.add(m); return m; };
    const dark = darker(outfit.hat_color, 0.55);
    if (style === "baseball") {
      add(new THREE.SphereGeometry(0.565, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), [0, 2.74, 0], null, [1, 0.8, 1]);
      add(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 40, 1, false, -Math.PI / 2, Math.PI), [0, 2.75, 0.32], [0.1, 0, 0], [1, 1, 1.15]);
    } else if (style === "beanie") {
      add(new THREE.SphereGeometry(0.57, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), [0, 2.78, 0], null, [1, 0.95, 1]);
      add(new THREE.TorusGeometry(0.56, 0.07, 12, 48), [0, 2.82, 0], [Math.PI / 2, 0, 0]);
    } else if (style === "beret") {
      add(new THREE.SphereGeometry(0.58, 40, 20), [0.06, 3.06, 0], [0, 0, -0.2], [1, 0.28, 1]);
    } else if (style === "bucket") {
      add(new THREE.CylinderGeometry(0.42, 0.52, 0.32, 40), [0, 3.12, 0]);
      add(new THREE.CylinderGeometry(0.52, 0.75, 0.14, 40, 1, true), [0, 2.92, 0]).material.side = THREE.DoubleSide;
    } else if (style === "cowboy") {
      add(new THREE.CylinderGeometry(0.36, 0.46, 0.4, 40), [0, 3.22, 0]);
      add(new THREE.CylinderGeometry(0.92, 0.92, 0.03, 48), [0, 3.02, 0]);
      add(new THREE.TorusGeometry(0.92, 0.05, 10, 56), [0, 3.06, 0], [Math.PI / 2, 0, 0]);
    } else {
      add(new THREE.CylinderGeometry(0.4, 0.47, 0.38, 40), [0, 3.17, 0]);
      add(new THREE.CylinderGeometry(0.85, 0.85, 0.03, 48), [0, 2.98, 0]);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.472, 0.472, 0.09, 40), dark); band.position.set(0, 3.03, 0); hg.add(band);
    }
  }

  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function disposeGroup(group) {
  group.traverse((o) => {
    if (o.isMesh) {
      o.geometry?.dispose();
      const m = o.material;
      if (m) { m.map?.dispose(); m.dispose(); }
    }
  });
}

// view: "front" | "back" → vista fissa (usata dalla modalità 2D), senza rotazione
export default function OutfitAvatar3D({ outfit = {}, options = {}, gender, isDressMode, height = 440, view = null }) {
  const mountRef = useRef(null);
  const stateRef = useRef(null);
  const [autoRotate, setAutoRotate] = useState(false);

  // Scena, camera, luci: create una sola volta
  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#FFFFFF");
    const camera = new THREE.PerspectiveCamera(30, el.clientWidth / height, 0.1, 100);
    if (view) { camera.position.set(0, 2.0, 7.6); camera.lookAt(0, 1.78, 0); } // per il retro si gira l'omino, così la luce resta la stessa
    else camera.position.set(2.5, 2.35, 8.2); // vista 3/4
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(el.clientWidth, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping; // conserva le tinte reali dei colori
    renderer.toneMappingExposure = 1.0;
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.touchAction = "pan-y";

    scene.add(new THREE.HemisphereLight("#ffffff", "#d6d3d1", 0.55));
    const key = new THREE.DirectionalLight("#ffffff", 1.35);
    key.position.set(1.4, 10, 2.2); key.castShadow = true; // luce alta: l'ombra intera (testa compresa) resta sul pavimento
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0008;
    key.shadow.normalBias = 0.02;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 }); key.shadow.camera.updateProjectionMatrix();
    scene.add(key);
    const rim = new THREE.DirectionalLight("#ffffff", 0.5);
    rim.position.set(-4, 3, -4);
    scene.add(rim);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.ShadowMaterial({ opacity: 0.22 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    scene.add(floor);
    // ombra di contatto morbida sotto i piedi (si vede da ogni angolazione)
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const cx = cv.getContext("2d"); const gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,0.38)"); gr.addColorStop(0.55, "rgba(0,0,0,0.16)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
    contact.rotation.x = -Math.PI / 2; contact.position.set(0, 0.003, 0.08); contact.renderOrder = 1;
    scene.add(contact);

    // vista fissa: nessun controllo, si disegna solo quando cambia qualcosa
    const controls = view ? { update() {}, dispose() {}, autoRotate: false } : new OrbitControls(camera, renderer.domElement);
    if (!view) {
    controls.target.set(0, 1.85, 0);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minDistance = 4;
    controls.maxDistance = 10;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotateSpeed = 2.2;
    controls.update();
    }

    let raf;
    const draw = () => renderer.render(scene, camera);
    const loop = () => { controls.update(); draw(); raf = requestAnimationFrame(loop); };
    if (view) draw(); else loop();
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth || 300;
      renderer.setSize(w, height);
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      if (view) draw();
    });
    ro.observe(el);
    stateRef.current = { scene, controls, figure: null, draw };
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      if (stateRef.current?.figure) disposeGroup(stateRef.current.figure);
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      el.removeChild(renderer.domElement);
      stateRef.current = null;
    };
  }, [height, view]);

  // Ricostruisce il manichino quando cambiano colori o opzioni
  const key = JSON.stringify({ outfit, options, gender, isDressMode });
  useEffect(() => {
    const st = stateRef.current;
    if (!st) return;
    if (st.figure) { st.scene.remove(st.figure); disposeGroup(st.figure); }
    st.figure = buildFigure(outfit, options, gender, isDressMode);
    if (view === "back") st.figure.rotation.y = Math.PI;
    st.scene.add(st.figure);
    if (view) st.draw();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (stateRef.current) stateRef.current.controls.autoRotate = autoRotate;
  }, [autoRotate]);

  if (view) return <div ref={mountRef} className="w-full rounded-xl overflow-hidden" style={{ height }} />;
  return (
    <div>
      <div ref={mountRef} className="w-full rounded-xl overflow-hidden" style={{ height }} />
      <div className="flex flex-wrap items-center justify-between mt-3 gap-2">
        <p className="text-[11px] text-gray-400">Trascina per ruotare · pizzica per lo zoom</p>
        <button
          type="button"
          aria-pressed={autoRotate}
          onClick={() => setAutoRotate((v) => !v)}
          className={`text-xs font-semibold min-h-[36px] px-3 rounded-full border transition-colors ${autoRotate ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-700 border-gray-200"}`}
        >
          {autoRotate ? "Ferma rotazione" : "Ruota"}
        </button>
      </div>
    </div>
  );
}
