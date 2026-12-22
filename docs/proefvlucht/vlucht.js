// Proefvlucht: een klein, speelbaar bewijs op de echte 3DBAG-stad van Gouda.
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { gebouw, grond, water, lucht, boom, vlok, KAART } from './stijl.js';

// Alle speelwaarden staan hier bij elkaar (hoofdstuk 6 van het ontwerp).
export const tuning = {
  kruis: 12, top: 20, traag: 5, draai: 1.9, helling: .62, klim: 7.5, grip: 4.2,
  straal: .28, duw: 1.1, kijk: 9, plafond: 58, bereik: 330, takeDuur: 75, terug: 3, kansen: 3, poortAfstand: 40,
};
// Route 1: Zeugstraat, Bostelbrug, Lange Tiendeweg, Achter de Kerk, toren, Markt, rond het Stadhuis. In meters oost, noord, hoog.
const ROUTE = [[104,125,3.2],[122,111,2.6],[138,93,2.4],[153,71,2.6],[167,46,2.6],[180,24,2.8],[193,9,3],[194,-4,3.1],[188,-14,3.4],[176,-19.5,3.6],[164,-26,4],[153.5,-34,5.5],[146.5,-42,8.5],[136,-48.5,13],[118,-51,18],[92,-53,23],[64,-54,25.5],[40,-53,26],[24,-44,24],[17,-29,19],[16,-10,12.5],[18,10,7.5],[23,32,5.2],[36,51,5],[54,55,6],[66,42,7],[69,22,8.5],[63,0,10],[48,-14,12]];
const LANDMARKS = [{ naam: 'Stadhuis', feit: 'gebouwd tussen 1448 en 1450', m: [44, 20, 12], r: 24 }, { naam: 'Sint-Janskerk', feit: 'met 123 meter de langste kerk van Nederland', m: [100, -76, 20], r: 55 }];

const hier = f => new URL(f, import.meta.url).href;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const klem = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const naar = ([x, y, z]) => V(x, z, -y);

async function haal(url, tel) {
  const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status);
  const delen = [], lezer = r.body.getReader();
  for (;;) { const { done, value } = await lezer.read(); if (done) break; delen.push(value); tel(value.length); }
  // de bestanden zijn ingepakt (deflate) en als tekst bewaard
  const tekst = await new Blob(delen).text(), rauw = Uint8Array.from(atob(tekst), c => c.charCodeAt(0));
  return new Response(new Blob([rauw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
}
const textuur = url => new Promise((ok, fout) => new THREE.TextureLoader().load(url, t => { t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; ok(t); }, undefined, fout));

function bouwStad(buf, kadeBuf) {
  const d = new DataView(buf), Q = 40, np = d.getUint32(4, true), nv = d.getUint32(8, true); let o = 16;
  const pand = []; for (let i = 0; i < np; i++, o += 6) pand.push([d.getUint16(o, true), d.getUint16(o + 2, true) / Q, d.getUint16(o + 4, true)]);
  const kop = o; let V_ = 0, I_ = 0; for (let i = 0; i < nv; i++) { V_ += d.getUint16(kop + i * 8 + 4, true); I_ += d.getUint16(kop + i * 8 + 6, true); }
  const kade = new Int16Array(kadeBuf), nk = kade.length / 4;
  const pos = new Float32Array((V_ + nk * 4) * 3), nor = new Int8Array((V_ + nk * 4) * 4), muur = new Float32Array((V_ + nk * 4) * 4), pa = new Float32Array((V_ + nk * 4) * 2), idx = new Uint32Array(I_ * 3 + nk * 6);
  let vo = kop + nv * 8, io = vo + V_ * 6, v = 0, k = 0; const groep = new Map(), muren = [];
  for (let f = 0; f < nv; f++) {
    const h = kop + f * 8, b = d.getUint16(h, true), isMuur = d.getUint8(h + 2), n = d.getUint16(h + 4, true), t = d.getUint16(h + 6, true), v0 = v;
    for (let i = 0; i < n; i++, vo += 6, v++) { pos[v * 3] = d.getInt16(vo, true) / Q; pos[v * 3 + 2] = -d.getInt16(vo + 2, true) / Q; pos[v * 3 + 1] = d.getInt16(vo + 4, true) / Q; }
    const g = n > 255; for (let i = 0; i < t * 3; i++) { idx[k++] = v0 + (g ? d.getUint16(io, true) : d.getUint8(io)); io += g ? 2 : 1; }
    // normaal: som over de driehoeken
    let nx = 0, ny = 0, nz = 0; for (let i = k - t * 3; i < k; i += 3) { const a = idx[i] * 3, q = idx[i + 1] * 3, c = idx[i + 2] * 3, ux = pos[q] - pos[a], uy = pos[q + 1] - pos[a + 1], uz = pos[q + 2] - pos[a + 2], wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2]; nx += uy * wz - uz * wy; ny += uz * wx - ux * wz; nz += ux * wy - uy * wx; }
    const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    const [jaar, goot, soort] = pand[b];
    for (let i = v0; i < v; i++) { nor[i * 4] = nx * 127; nor[i * 4 + 1] = ny * 127; nor[i * 4 + 2] = nz * 127; pa[i * 2] = b; pa[i * 2 + 1] = soort; muur[i * 4 + 2] = goot; muur[i * 4 + 3] = jaar; }
    if (isMuur) { // gevelstukken in hetzelfde vlak delen één raamindeling
      const hk = Math.hypot(nx, nz) || 1, tx = -nz / hk, tz = nx / hk, hoek = Math.round(Math.atan2(nz, nx) * 14), afst = Math.round((pos[v0 * 3] * nx + pos[v0 * 3 + 2] * nz) * 1.5), sl = b + '|' + hoek + '|' + afst;
      let r = groep.get(sl); if (!r) groep.set(sl, r = [1e9, -1e9, tx, tz]);
      for (let i = v0; i < v; i++) { const u = pos[i * 3] * r[2] + pos[i * 3 + 2] * r[3]; r[0] = Math.min(r[0], u); r[1] = Math.max(r[1], u); }
      muren.push(v0, v, r);
    }
  }
  for (let i = 0; i < muren.length; i += 3) { const r = muren[i + 2]; for (let j = muren[i]; j < muren[i + 1]; j++) { muur[j * 4] = pos[j * 3] * r[2] + pos[j * 3 + 2] * r[3] - r[0]; muur[j * 4 + 1] = r[1] - r[0]; } }
  const nGebouw = k;
  for (let i = 0; i < nk; i++) { // kademuren
    const [ax, ay, bx, by] = [0, 1, 2, 3].map(j => kade[i * 4 + j] / Q), l = Math.hypot(bx - ax, by - ay) || 1, nx = (by - ay) / l, nz = (bx - ax) / l;
    [[ax, .02, ay], [bx, .02, by], [bx, -1.4, by], [ax, -1.4, ay]].forEach(([x, y, z], j) => { const q = v + j; pos.set([x, y, -z], q * 3); nor.set([nx * 127, 0, nz * 127, 0], q * 4); pa.set([i % 7, 3], q * 2); });
    idx.set([v, v + 1, v + 2, v, v + 2, v + 3], k); k += 6; v += 4;
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  geo.setAttribute('aMuur', new THREE.BufferAttribute(muur, 4)); geo.setAttribute('aPand', new THREE.BufferAttribute(pa, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.boundingSphere = new THREE.Sphere(V(), 620);
  const bots = new THREE.BufferGeometry(); bots.setAttribute('position', geo.attributes.position); bots.setIndex(new THREE.BufferAttribute(idx.slice(0, nGebouw), 1));
  return { geo, bots, panden: np, driehoeken: nGebouw / 3 };
}

function bouwBomen(buf, mat) {
  const a = new Int16Array(buf), n = a.length / 3, kruin = new THREE.IcosahedronGeometry(1, 1), stam = new THREE.CylinderGeometry(.7, 1, 1, 5, 1, true).translate(0, .5, 0).toNonIndexed(), g = new THREE.InstancedBufferGeometry();
  const p = [...kruin.attributes.position.array, ...stam.attributes.position.array]; g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('aKruin', new THREE.Float32BufferAttribute(p.filter((_, i) => i % 3 === 0).map((_, i) => i < kruin.attributes.position.count ? 1 : 0), 1));
  g.setAttribute('aBoom', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => i % 4 === 3 ? 0 : a[Math.floor(i / 4) * 3 + i % 4] / 40), 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return { m, driehoeken: n * p.length / 9 };
}
function bouwDrone(kleur) {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: kleur }), licht = new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: .45, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(.16, .07, .3), m)); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const s = new THREE.Mesh(new THREE.CircleGeometry(.15, 16).rotateX(-Math.PI / 2), licht); s.position.set(x * .2, .04, z * .2); g.add(s); const arm = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, .28), m); arm.position.set(x * .1, 0, z * .1); arm.rotation.y = x * z * Math.PI / 4; g.add(arm); }
  g.scale.setScalar(1.5); return g;
}

// Geluid: motor, wind en een zoef bij rakelingse passages. Start pas na een tik.
function maakGeluid() {
  let c, motor = [], filter, wind, vol, zoefGain; const zet = (p, v, t = .08) => p.setTargetAtTime(v, c.currentTime, t);
  return {
    start() { if (c) { c.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); vol = c.createGain(); vol.gain.value = .0; vol.connect(c.destination); filter = c.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900; filter.connect(vol);
      for (const f of [1, 1.013, 2.02]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; g.gain.value = .10 / f; o.connect(g).connect(filter); o.start(); motor.push([o, f]); }
      const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1;
      const bron = f => { const s = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = .7; g.gain.value = 0; s.connect(bp).connect(g).connect(vol); s.start(); return g; }; wind = bron(500); zoefGain = bron(1900); },
    stel(aan, snel, draai, nabij) { if (!c) return; zet(vol.gain, aan ? .5 : 0); const f = 88 + snel * 7 + Math.abs(draai) * 16; for (const [o, k] of motor) zet(o.frequency, f * k); zet(filter.frequency, 500 + snel * 70); zet(wind.gain, .02 + snel * snel * .0007); zet(zoefGain.gain, nabij * .22, .04); },
    klap() { if (!c) return; const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.setValueAtTime(900, c.currentTime); o.frequency.exponentialRampToValueAtTime(90, c.currentTime + .09); g.gain.setValueAtTime(.35, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .14); o.connect(g).connect(vol); o.start(); o.stop(c.currentTime + .15); },
  };
}

export async function startVlucht({ doek, voortgang, hud, stijl = 0, rustig = false }) {
  const gl = new THREE.WebGLRenderer({ canvas: doek, antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const [stadBuf, kadeBuf, boomBuf, tLicht, tGrond] = await Promise.all([haal(hier("stad.txt"), voortgang), haal(hier("kade.txt"), voortgang), haal(hier("bomen.txt"), voortgang), textuur(hier("licht.png")), textuur(hier("grond.png"))]);
  const az = 238 * Math.PI / 180, el = 17 * Math.PI / 180, zon = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  const U = { uLicht: { value: tLicht }, uGrond: { value: tGrond }, uZon: { value: zon }, uCam: { value: V() }, uGolfPlek: { value: V() }, uGolf: { value: 1e4 }, uTijd: { value: 0 }, uOud: { value: stijl }, uNieuw: { value: stijl }, uPx: { value: 1000 } };
  const mat = (d, extra) => new THREE.ShaderMaterial({ vertexShader: d.vertex, fragmentShader: d.fragment, uniforms: U, ...extra });
  const wereld = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 16 / 9, .12, 1400);
  const stad = bouwStad(stadBuf, kadeBuf), bvh = new MeshBVH(stad.bots), stadMesh = new THREE.Mesh(stad.geo, mat(gebouw, { side: THREE.DoubleSide })); stadMesh.frustumCulled = false; wereld.add(stadMesh);
  const vlak = (m, y, maat) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(maat, maat, 24, 24).rotateX(-Math.PI / 2), m); q.position.set(KAART.x + KAART.maat / 2, y, -(KAART.y + KAART.maat / 2)); wereld.add(q); return q; };
  vlak(mat(grond), 0, 1700); vlak(mat(water), -1.1, 816);
  const bomen = bouwBomen(boomBuf, mat(boom, { side: THREE.DoubleSide })); wereld.add(bomen.m);
  const koepel = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat(lucht, { side: THREE.BackSide, depthWrite: false })); koepel.frustumCulled = false; koepel.renderOrder = 5; wereld.add(koepel);
  const nV = 1400, gV = new THREE.BufferGeometry(); gV.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3)); gV.setAttribute('aV', new THREE.BufferAttribute(Float32Array.from({ length: nV * 3 }, Math.random), 3));
  const vlokken = new THREE.Points(gV, mat(vlok, { transparent: true, depthWrite: false })); vlokken.frustumCulled = false; vlokken.renderOrder = 6; wereld.add(vlokken);

  const route = new THREE.CatmullRomCurve3(ROUTE.map(naar), false, 'centripetal'); route.arcLengthDivisions = 600; const routeLengte = route.getLength();
  const geluid = maakGeluid(), poorten = new THREE.Group(), geest = bouwDrone(0xffd34d); geest.visible = false; wereld.add(poorten, geest);

  // ---- toestand
  const s = { pos: V(), yaw: 0, vel: V(), rol: 0, neus: 0, bocht: 0, klim: 0 };
  const inp = { bocht: 0, hoogte: 0, gas: 0, rem: 0 };
  let modus = 'demo', tijd = 0, demoT = 0, stil = 0, spoor = [], take = null, race = null, rest = 0, vorige = 0, zichtbaar = true, klok = 0, px = Math.min(devicePixelRatio || 1, 1.75), traag = 0, geluidAan = true, eigenLijn = null, kader = {}, dichtst = { d: 99, kant: 0, boven: 0 };
  const doel = { point: V(), distance: 0 }, straal = new THREE.Ray(), tmp = V(), tmp2 = V();
  const afstand = p => { doel.distance = Infinity; const r = bvh.closestPointToPoint(p, doel, 0, 14); return r ? r.distance : 14; };
  const kijk = (p, dir, max) => { straal.origin.copy(p); straal.direction.copy(dir); const h = bvh.raycastFirst(straal, THREE.DoubleSide, 0, max); return h ? h.distance : max; };
  const vooruit = (yaw, uit = V()) => uit.set(-Math.sin(yaw), 0, -Math.cos(yaw));

  function zetStart(p, yaw) { s.pos.copy(p); s.yaw = yaw; vooruit(yaw, s.vel).multiplyScalar(tuning.kruis * .6); s.rol = s.neus = s.bocht = s.klim = 0; }
  const beginYaw = () => { const t = route.getTangentAt(0); return Math.atan2(-t.x, -t.z); };

  function stap(dt) {
    const T = tuning, bocht = klem(inp.bocht, -1, 1), hoogte = klem(inp.hoogte, -1, 1);
    s.bocht += (bocht - s.bocht) * (1 - Math.exp(-9 * dt)); s.klim += (hoogte - s.klim) * (1 - Math.exp(-7 * dt));
    let snel = T.kruis + inp.gas * (T.top - T.kruis) - inp.rem * (T.kruis - T.traag), hulp = 0;
    const f = vooruit(s.yaw, tmp);
    if ((klok++ & 3) === 0) { // Toerist kijkt vooruit en stuurt zacht van muren weg
      const l = kijk(s.pos, tmp2.copy(f).applyAxisAngle(V(0, 1, 0), .42), T.kijk), r = kijk(s.pos, tmp2.copy(f).applyAxisAngle(V(0, 1, 0), -.42), T.kijk), m = kijk(s.pos, f, 16);
      s.hulp = klem((r - l) / T.kijk, -1, 1) * .55 * (1 - Math.abs(bocht) * .6); s.afrem = m < 12 ? mix(.45, 1, m / 12) : 1;
    }
    hulp = s.hulp || 0; snel *= s.afrem || 1;
    s.yaw -= (s.bocht * T.draai * (1 + inp.rem * .45) - hulp * .9) * dt; vooruit(s.yaw, f);
    tmp2.copy(f).multiplyScalar(snel); tmp2.y = s.klim * T.klim; s.vel.lerp(tmp2, 1 - Math.exp(-T.grip * dt));
    const d = afstand(s.pos); tmp2.copy(s.pos).sub(doel.point); if (d > 1e-4) tmp2.divideScalar(d); const erin = s.vel.dot(tmp2);
    if (d < T.duw && erin < 0) s.vel.addScaledVector(tmp2, -erin * (1 - d / T.duw) * 9 * dt * 2);
    s.pos.addScaledVector(s.vel, dt);
    let klap = false; if (d < T.straal) { if (erin < -.42 * s.vel.length()) klap = true; else { s.pos.addScaledVector(tmp2, T.straal - d); s.vel.addScaledVector(tmp2, Math.max(0, -erin) * 1.1); if (take) take.flow = Math.max(1, take.flow - .02); } }
    if (s.pos.y < .55) { s.pos.y = .55; s.vel.y = Math.max(0, s.vel.y); } if (s.pos.y > T.plafond) { s.pos.y = T.plafond; s.vel.y = Math.min(0, s.vel.y); }
    const ver = Math.hypot(s.pos.x, s.pos.z); if (ver > T.bereik) { s.vel.x -= s.pos.x / ver * (ver - T.bereik) * dt * 2; s.vel.z -= s.pos.z / ver * (ver - T.bereik) * dt * 2; const thuis = Math.atan2(s.pos.x, s.pos.z); s.yaw += Math.sin(thuis - s.yaw) * dt * 1.6; }
    dichtst.d = d; dichtst.kant = -(tmp2.x * Math.cos(s.yaw) - tmp2.z * Math.sin(s.yaw)); dichtst.boven = -tmp2.y;
    s.rol += (-s.bocht * T.helling - s.rol) * (1 - Math.exp(-7 * dt)); s.neus += (klem(s.vel.y / 16, -.42, .42) - s.neus) * (1 - Math.exp(-6 * dt));
    return klap;
  }
  function volgCamera(dt, scherp) {
    cam.position.copy(s.pos); cam.rotation.set(s.neus - .06, s.yaw, s.rol, 'YXZ');
    const sn = klem((s.vel.length() - 8) / 12, 0, 1), h = (100 + 12 * sn) * Math.PI / 180, a = cam.aspect, v = 2 * Math.atan(Math.tan(h / 2) / Math.max(a, 1.15)) * 180 / Math.PI; cam.fov += (klem(v, 50, 86) - cam.fov) * (scherp ? 1 : 1 - Math.exp(-4 * dt)); cam.updateProjectionMatrix();
  }
  function demo(dt, sprong) {
    demoT = (demoT + dt * 14 / routeLengte) % 1.06; const t = Math.min(demoT, .999), p = route.getPointAt(t), a = route.getTangentAt(t), b = route.getTangentAt(Math.min(t + .022, .9995)), y0 = Math.atan2(-a.x, -a.z), y1 = Math.atan2(-b.x, -b.z); let dy = Math.atan2(Math.sin(y1 - y0), Math.cos(y1 - y0));
    if (t > .72) { const k = klem((t - .72) / .06, 0, 1), st = V(44, 9, -20).sub(p), y2 = Math.atan2(-st.x, -st.z); dy = mix(dy, klem(Math.atan2(Math.sin(y2 - y0), Math.cos(y2 - y0)), -1.25, 1.25), k * .8); }
    const oud = s.yaw; s.pos.copy(p); const doelYaw = y0 + dy; if (sprong || demoT < dt * .1) s.yaw = doelYaw; else s.yaw += Math.atan2(Math.sin(doelYaw - s.yaw), Math.cos(doelYaw - s.yaw)) * (1 - Math.exp(-5 * dt));
    const w = dt > 0 && !sprong ? Math.atan2(Math.sin(s.yaw - oud), Math.cos(s.yaw - oud)) / dt : 0; s.rol += (klem(w * .42, -.6, .6) - s.rol) * (sprong ? 1 : 1 - Math.exp(-4 * dt)); s.neus += (klem(a.y * .7, -.4, .4) - s.neus) * (sprong ? 1 : 1 - Math.exp(-4 * dt)); vooruit(s.yaw, s.vel).multiplyScalar(14);
  }

  // ---- take en race
  const bewaar = () => spoor.push([s.pos.x, s.pos.y, s.pos.z, s.yaw, s.rol, s.neus, tijd, take ? take.punten : 0]);
  function beginTake() { modus = 'take'; tijd = 0; spoor = []; stil = 0; kader = {}; take = { punten: 0, rakel: 0, flow: 1, hoogsteFlow: 1, crashes: 0, dichtst: 99, lagen: new Set(), kaartjes: [] }; race = null; poorten.clear(); geest.visible = false; const p = route.getPointAt(0); zetStart(p, beginYaw()); start = { p: p.clone(), yaw: s.yaw }; cam.fov = 60; hud.modus('take'); }
  let start = null;
  function beginRace(lijn = eigenLijn) {
    if (!lijn || lijn.length < 40) return; modus = 'race'; tijd = 0; stil = 0; spoor = []; take = null; poorten.clear(); const lijst = []; let af = 0;
    for (let i = 1; i < lijn.length; i++) { const a = lijn[i - 1], b = lijn[i]; af += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (af >= tuning.poortAfstand || i === lijn.length - 1) { af = 0; const p = V(b[0], b[1], b[2]), r = klem(afstand(p) + .5, 1.1, 2.6), ring = new THREE.Mesh(new THREE.TorusGeometry(r, .07, 6, 40), new THREE.MeshBasicMaterial({ color: 0xffd34d })); ring.position.copy(p); ring.rotation.y = b[3]; poorten.add(ring); lijst.push({ p, r, yaw: b[3], ring, t: b[6] }); } }
    race = { lijn, lijst, bij: 0, gemist: 0, straf: 0 }; const a = lijn[0]; zetStart(V(a[0], a[1], a[2]), a[3]); geest.visible = true; hud.modus('race');
  }
  function kaderen(dt) {
    let beste = null;
    for (const L of LANDMARKS) { if (kader[L.naam] >= 1) continue; const c = naar(L.m); tmp.copy(c).sub(cam.position); const d = tmp.length(); tmp.divideScalar(d); cam.getWorldDirection(tmp2); const goed = d > 16 && d < L.r + 70 && tmp.dot(tmp2) > .85 && kijk(cam.position, tmp, d) > d - L.r;
      kader[L.naam] = goed ? (kader[L.naam] || 0) + dt : 0; if (goed) { beste = { L, d, c, v: kader[L.naam] }; if (kader[L.naam] >= 1) { take.punten += 250 * take.flow; take.kaartjes.push(L.naam); hud.kaartje(L.naam, L.feit); } } }
    if (beste) { const q = beste.c.clone().project(cam); hud.kader(q.x, q.y, klem(beste.L.r / beste.d * 1.5, .25, 1.1), beste.v); } else hud.kader();
  }
  function crash() { stil = .75; geluid.klap(); hud.cut(true); if (take) { take.crashes++; take.flow = 1; } if (race) race.straf += 1; }
  function herstel() { hud.cut(false); if (take && take.crashes > tuning.kansen) return eindTake('crash'); const n = Math.min(spoor.length - 1, Math.round(tuning.terug * 30)); if (n < 5) { const a = race ? race.lijn[0] : null; zetStart(a ? V(a[0], a[1], a[2]) : start.p, a ? a[3] : start.yaw); if (!race) spoor = []; return; }
    const b = spoor[spoor.length - 1 - n]; if (!race) { spoor.length -= n; tijd = b[6]; take.punten = b[7]; hud.terug(tuning.kansen - take.crashes); } zetStart(V(b[0], b[1], b[2]), b[3]); }
  function eindTake(reden) { if (modus !== 'take') return; modus = 'uitslag'; hud.kader(); if (spoor.length > 60) eigenLijn = spoor.slice(); const a = start, loop = s.pos.distanceTo(a.p) < 2 && Math.abs(Math.sin((s.yaw - a.yaw) / 2)) < .13; let m = 0; for (let i = 1; i < spoor.length; i++) m += Math.hypot(spoor[i][0] - spoor[i - 1][0], spoor[i][1] - spoor[i - 1][1], spoor[i][2] - spoor[i - 1][2]);
    hud.uitslag({ reden, punten: Math.round(take.punten), meters: Math.round(m), rakel: Math.round(take.rakel), dichtst: take.dichtst, flow: take.hoogsteFlow, kaartjes: take.kaartjes, keur: [take.crashes === 0 && 'Eén take', loop && 'Loop', take.lagen.size === 3 && 'Drie hoogtes'].filter(Boolean), racen: !!eigenLijn }); terugblik = 0; }
  function eindRace() { modus = 'uitslag'; geest.visible = false; poorten.clear(); const van = race.lijn[race.lijn.length - 1][6], jij = tijd + race.straf; hud.raceUitslag({ jij, ghost: van, gemist: race.gemist, poorten: race.lijst.length }); terugblik = 0; }
  let terugblik = 0;
  function opLijn(lijn, t) { let i = klem(Math.floor(t * 30), 0, lijn.length - 2); while (i > 0 && lijn[i][6] > t) i--; while (i < lijn.length - 2 && lijn[i + 1][6] < t) i++; const a = lijn[i], b = lijn[i + 1], k = klem((t - a[6]) / Math.max(b[6] - a[6], 1e-3), 0, 1); return a.map((v, j) => j === 3 ? v + Math.atan2(Math.sin(b[3] - v), Math.cos(b[3] - v)) * k : mix(v, b[j], k)); }

  function speel(dt) {
    if (stil > 0) { stil -= dt; if (stil <= 0) herstel(); return; }
    rest += dt; let n = 0; const DT = 1 / 120;
    while (rest >= DT && n++ < 14) { rest -= DT; tijd += DT; const v = s.pos.clone(), klap = stap(DT), weg = s.pos.distanceTo(v), d = dichtst.d;
      if (klap) { crash(); rest = 0; return; }
      if (Math.floor(tijd * 30) !== Math.floor((tijd - DT) * 30)) bewaar();
      if (take) { const w = d < .6 ? 8 : d < 1.5 ? 3 : d < 3 ? 1 : 0; take.punten += w * weg * take.flow; if (d < 3) take.rakel += weg; take.dichtst = Math.min(take.dichtst, d); take.flow = klem(take.flow + (w ? .28 : .05) * DT - Math.max(0, Math.abs(inp.bocht - s.bocht) - .5) * .5 * DT, 1, 5); take.hoogsteFlow = Math.max(take.hoogsteFlow, take.flow); take.lagen.add(s.pos.y < 4 ? 1 : s.pos.y < 11 ? 2 : 3); if (tijd >= tuning.takeDuur) return eindTake('politie'); }
      if (race) { const g = race.lijst[race.bij]; if (g) { const r = tmp.copy(s.pos).sub(g.p), langs = r.dot(vooruit(g.yaw, tmp2)); if (r.length() < 14 && langs > 0) { const naast = Math.sqrt(Math.max(0, r.lengthSq() - langs * langs)); const mis = naast > g.r + .4; if (mis) { race.gemist++; race.straf += 2; } g.ring.material.color.set(mis ? 0xd0202e : 0xffffff); race.bij++; hud.poort(mis); if (race.bij >= race.lijst.length) return eindRace(); } } }
    }
    if (race) { const q = opLijn(race.lijn, tijd); geest.position.set(q[0], q[1], q[2]); geest.rotation.set(q[5], q[3], q[4], 'YXZ'); race.lijst.forEach((g, i) => { g.ring.visible = i >= race.bij - 1 && i < race.bij + 4; g.ring.scale.setScalar(i === race.bij ? 1 + .04 * Math.sin(klokT * 6) : 1); }); const g = race.lijst[Math.min(race.bij, race.lijst.length - 1)]; tmp.copy(g.p).project(cam); hud.pijl(tmp.z < 1 && Math.abs(tmp.x) < .95 && Math.abs(tmp.y) < .95 ? null : Math.atan2(tmp2.copy(g.p).sub(s.pos).dot(V(Math.cos(s.yaw), 0, -Math.sin(s.yaw))), tmp2.dot(vooruit(s.yaw)))); }
    if (take) kaderen(dt);
    hud.stand({ modus, tijd, over: tuning.takeDuur - tijd, punten: take ? take.punten : 0, flow: take ? take.flow : 1, d: dichtst.d, kant: dichtst.kant, race: race && { bij: race.bij, van: race.lijst.length, straf: race.straf } });
  }

  // ---- lus
  let klokT = 0;
  function teken(nu) {
    const dt = klem((nu - vorige) / 1000, 0, .1); vorige = nu; klokT += dt; U.uTijd.value = klokT; if (U.uOud.value !== U.uNieuw.value) { U.uGolf.value += dt * (30 + U.uGolf.value * 1.5); if (U.uGolf.value > 700) { U.uOud.value = U.uNieuw.value; U.uGolf.value = 1e4; } }
    if (modus === 'demo') { if (!rustig) demo(dt); } else if (modus === 'uitslag') { const l = eigenLijn || spoor; if (l.length > 2 && !rustig) { terugblik = (terugblik + dt) % (l[l.length - 1][6] + .5); const q = opLijn(l, terugblik); s.pos.set(q[0], q[1], q[2]); s.yaw = q[3]; s.rol = q[4]; s.neus = q[5]; } } else speel(dt);
    volgCamera(dt); if (stil > 0) { cam.position.x += (Math.random() - .5) * .05 * stil; } U.uCam.value.copy(cam.position); koepel.visible = true;
    geluid.stel(geluidAan && (modus === 'take' || modus === 'race') && stil <= 0, s.vel.length(), s.bocht, klem((1.2 - dichtst.d) / 1.2, 0, 1));
    gl.render(wereld, cam);
    traag = mix(traag, dt, .04); if (dt < .09 && klokT > 3) { if (traag > .024 && px > .7) { px *= .88; traag = .016; maat(); } } }
  function maat() { const r = doek.parentElement, w = r.clientWidth, h = r.clientHeight; if (!w || !h) return; gl.setPixelRatio(px); gl.setSize(w, h, false); cam.aspect = w / h; U.uPx.value = h * px; volgCamera(0, true); }
  function lus(nu) { if (zichtbaar && !document.hidden) teken(nu); else vorige = nu; requestAnimationFrame(lus); }
  const rm = new ResizeObserver(() => { maat(); if (rustig && modus === 'demo') gl.render(wereld, cam); }); rm.observe(doek.parentElement); const kijker = new IntersectionObserver(e => { zichtbaar = e[0].isIntersecting; }); kijker.observe(doek);
  if (rustig) demoT = .735; demo(0, true); maat(); volgCamera(0, true); requestAnimationFrame(t => { vorige = t; lus(t); });

  return {
    inp, s, meet() { return { oproepen: gl.info.render.calls, driehoeken: gl.info.render.triangles }; }, cijfers: { panden: stad.panden, driehoeken: Math.round(stad.driehoeken + bomen.driehoeken), route: Math.round(routeLengte) },
    take() { geluid.start(); hud.cut(false); beginTake(); }, race() { geluid.start(); beginRace(); }, stop() { if (modus === 'take') eindTake('zelf'); else if (modus === 'race') { modus = 'demo'; geest.visible = false; poorten.clear(); hud.modus('demo'); } },
    demo() { modus = 'demo'; take = race = null; geest.visible = false; poorten.clear(); demoT = 0; demo(0, true); hud.modus('demo'); },
    stijl(n) { if (n === U.uNieuw.value) return; U.uOud.value = U.uNieuw.value; U.uNieuw.value = n; if (rustig) { U.uOud.value = n; return; } U.uGolf.value = 0; U.uGolfPlek.value.copy(s.pos); },
    geluid(v) { geluidAan = v; }, get modus() { return modus; }, get tijd() { return tijd; }, maat,
    // voor controles: vaste plek op de route, vrije ruimte langs de route
    toon(t) { rustig = true; modus = 'demo'; demoT = t; demo(0, true); volgCamera(0, true); }, plaats(p, yaw, rol = 0, neus = 0) { rustig = true; modus = 'demo'; zetStart(naar(p), yaw); s.rol = rol; s.neus = neus; volgCamera(0, true); }, ruimte(n = 300) { return Array.from({ length: n + 1 }, (_, i) => { const p = route.getPointAt(i / n); return [i / n, p.x, -p.z, p.y, afstand(p)]; }); },
  };
}
