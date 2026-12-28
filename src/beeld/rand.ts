// De stad houdt niet op waar de kaart ophoudt: rondom staan eenvoudige rijtjes huizen en bomen, tot in de nevel. Alleen beeld, je kunt er niet komen.
import * as THREE from 'three';
import { NOORDBOMEN, NOORDRAND } from './noordrand';
import { gedeeld, KAART } from './shaders/gedeeld';

const VER = 620, TAART = 12, M = KAART.maat / 2, MX = KAART.x + M, MZ = -(KAART.y + M);

/** Een rijtje huizen van 1 lang, 1 diep en 1 hoog met een zadeldak, en een bol voor een boom. aDeel: hoeveel het hoekpunt met de nok meegaat, en of het dak is. */
function rijtje(): THREE.InstancedBufferGeometry {
  const p: number[] = [], n: number[] = [], d: number[] = [], i: number[] = [];
  const vlak = (h: number[][], nor: number[], dak: number) => { const b = p.length / 3; h.forEach(v => { p.push(v[0], v[1], v[2]); n.push(...nor); d.push(v[3] ?? 0, dak); }); for (let k = 1; k + 1 < h.length; k++) i.push(b, b + k, b + k + 1); };
  for (const s of [-1, 1]) { vlak([[-0.5 * s, 0, 0.5 * s], [0.5 * s, 0, 0.5 * s], [0.5 * s, 1, 0.5 * s], [-0.5 * s, 1, 0.5 * s]], [0, 0, s], 0); vlak([[-0.5 * s, 1, 0.5 * s], [0.5 * s, 1, 0.5 * s], [0.5 * s, 1, 0, 1], [-0.5 * s, 1, 0, 1]], [0, 1, s], 1); vlak([[0.5 * s, 0, 0.5 * s], [0.5 * s, 0, -0.5 * s], [0.5 * s, 1, -0.5 * s], [0.5 * s, 1, 0, 1], [0.5 * s, 1, 0.5 * s]], [s, 0, 0], 0); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('aDeel', new THREE.Float32BufferAttribute(d, 2)); g.setIndex(i); return g;
}
function kruin(): THREE.InstancedBufferGeometry {
  const b = new THREE.IcosahedronGeometry(1, 0).attributes.position, g = new THREE.InstancedBufferGeometry(), v = new THREE.Vector3(), p: number[] = [];
  for (let i = 0; i < b.count; i++) { v.fromBufferAttribute(b, i); v.multiplyScalar(0.86 + 0.2 * Math.sin(v.x * 7 + v.y * 5) * Math.cos(v.z * 6 - v.y * 3)); p.push(v.x, v.y, v.z); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
}

const huisjes = {
  vertexShader: /* glsl */ `attribute vec4 aPlek, aMaat; attribute vec2 aDeel; varying vec3 vP, vN; varying vec2 vU; flat varying vec3 vS;
void main(){ float c=cos(aPlek.w), s=sin(aPlek.w); mat2 R=mat2(c,s,-s,c); vec3 p=vec3(position.x*aPlek.z,position.y*aMaat.x+aDeel.x*aMaat.y,position.z*aMaat.z), n=normal; if(aDeel.y>.5) n=vec3(0.,aMaat.z*.5,normal.z*aMaat.y);
  vU=vec2(abs(normal.x)>.5?p.z:p.x,p.y); vS=vec3(aMaat.w,aDeel.y,aMaat.x); p.xz=R*p.xz; n.xz=R*n.xz; vP=p+vec3(aPlek.x,0.,aPlek.y); vN=normalize(n); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN; varying vec2 vU; flat varying vec3 vS;
void main(){ vec3 n=normalize(vN), b; float z=vS.x, huis=floor(vU.x/5.4), k=h1(z*3.1+huis*.37*step(.5,h1(z*7.7))); vec3 L=vec3(0.);
  if(z<0.) b=mix(C(104.,106.,66.)*(.8+.3*ruis(vP.xz*.35)),C(232.,238.,248.),uSneeuw*.85); // een spoordijk
  else if(vS.y>.5){ b=(k<.58?C(138.,82.,64.):C(88.,86.,88.))*(.78+.34*h1(huis+z*9.)); b=mix(b,C(232.,238.,248.),uSneeuw*.88); }
  else { b=k<.62?C(142.,98.,80.):k<.76?C(190.,180.,164.):C(142.,132.,120.); vec2 c=vec2(fract(vU.x/2.7),fract(vU.y/2.9)); float r=step(abs(c.x-.5),.24)*step(abs(c.y-.55),.26)*step(vU.y,vS.z); b=mix(b,vec3(.05,.055,.07),r); L+=C(255.,190.,104.)*r*step(.45,h2(floor(vU/vec2(2.7,2.9))+z*31.))*uLampen*1.3; }
  L+=b*schijn(n,vP,vec3(.72,.18,.10),.9); gl_FragColor=af(mist(L,vP),vP); }`,
};
const kruinen = {
  vertexShader: /* glsl */ `attribute vec4 aPlek; varying vec3 vP, vN; flat varying float vS; void main(){ vN=position; vS=aPlek.w; vP=position*vec3(aPlek.z,aPlek.z*1.12,aPlek.z)+vec3(aPlek.x,aPlek.z*1.25,aPlek.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN; flat varying float vS;
void main(){ vec3 n=normalize(vN+(vec3(ruis(vP.xz*.9+vP.y),ruis(vP.xy*1.1),ruis(vP.zy*.8+5.))-.5)*1.5), b=vS<.5?C(206.,150.,48.):vS<.75?C(186.,104.,42.):C(104.,112.,52.); b=mix(b*.8,C(124.,122.,132.),uSneeuw); gl_FragColor=af(mist(b*schijn(n,vP,vec3(.62,.15,.05),.8)*(.55+.45*smoothstep(-.9,.6,vN.y)),vP),vP); }`,
};

type Mat = (s: { vertexShader: string; fragmentShader: string }, extra?: THREE.ShaderMaterialParameters) => THREE.ShaderMaterial;

/** De kaart is groter dan de stad: aan de randen is hij leeg. Daar staan ook rijtjes, op plekken zonder pand, water of weg: x, z, lengte, en de draai in honderdsten. */
const VULLING = [-396,96,36,135,-395,50,54,120,-391,11,20,115,-378,28,14,121,-363,38,14,127,-374,132,14,166,-385,149,20,169,-338,89,14,158,-382,173,20,177,-395,197,28,179,-379,-69,20,112,-331,110,14,170,-360,158,28,178,-392,225,20,184,-358,-93,20,114,-343,-79,14,117,-371,240,28,189,-396,-283,36,113,-372,-221,44,113,-381,-362,14,117,-363,-285,54,115,-339,-250,20,116,-337,229,36,195,-350,261,20,195,-375,381,36,192,-346,-378,36,120,-335,-322,28,118,-314,-406,44,123,-330,280,14,201,-353,374,54,197,-280,-443,28,127,-279,-403,14,125,-342,394,54,199,-249,-447,44,128,-236,-377,28,127,-207,-456,28,131,-200,-394,28,129,-320,392,44,204,-171,-467,44,134,-169,-416,36,132,-137,-481,54,136,-131,-427,36,135,-102,-492,54,139,-63,-528,20,142,-69,-475,28,140,2,-529,54,145,9,-403,14,143,38,-528,54,147,-225,390,14,222,69,-466,20,147,-189,347,14,226,96,-457,20,148,136,-407,20,150,-156,368,14,229,-174,396,14,227,161,-482,28,151,161,-454,14,150,165,-402,28,151,-126,359,14,230,-152,397,14,229,186,-485,44,151,192,-432,14,151,217,-452,14,152,219,-420,36,152,-55,347,20,231,-89,386,20,232,245,-525,28,153,243,-443,54,152,250,-394,28,153,-32,364,28,231,-79,411,54,232,266,-494,20,153,271,-420,54,152,-14,375,20,231,-62,425,54,232,295,-528,54,154,290,-451,44,152,298,-387,14,153,-28,423,20,232,-47,445,14,232,320,-529,36,153,317,-472,20,152,87,356,14,228,47,391,54,230,-8,443,28,232,342,-525,20,152,338,-466,54,151,345,-397,14,152,133,356,20,225,99,378,20,228,61,412,44,230,359,-463,44,150,366,-415,36,151,152,374,36,225,72,444,14,230,48,461,14,230,382,-522,54,150,222,343,28,220,162,397,36,225,125,429,20,227,399,-523,54,149,401,-479,28,148,407,-426,36,149,414,-384,14,150,246,360,44,219,181,420,28,224,126,467,28,227,417,-528,54,148,418,-486,20,147,424,-431,36,147,257,381,20,218,190,446,28,224,148,487,36,226,454,-390,14,147,310,364,28,214,264,418,28,219,200,481,54,223,450,-529,54,144,458,-469,54,143,475,-388,28,146,314,407,14,215,270,452,14,219,371,379,54,210,328,436,36,215,481,-528,54,139,517,-389,54,143,374,421,54,211,457,356,54,203,383,453,36,211,550,-414,44,138,614,-158,14,156,617,-123,14,159,460,401,44,204,427,444,14,207,527,-529,54,133,542,-483,14,134,568,-411,54,137,622,105,54,176,510,377,28,199,450,467,14,206,547,-524,44,130,586,-419,28,135,623,206,14,183,562,343,14,194];

/** Achter de singel, waar de Kleiweg op uitkijkt, staan de echte panden van de stationsbuurt; daar komt niets verzonnens tussen. */
const inNoord = (x: number, z: number) => Math.abs(x) < 215 && z < -436 && z > -776;

/** Geeft de stukken rand terug. Laag tussen de huizen tekent het beeld ze niet; `userData.laag` zegt waar dat toch moet, omdat een straat er recht op uitkijkt (in Gouda de Kleiweg).
 *  `vrij`: plekken waar niets mag staan, zoals een weg die buiten de kaart doorloopt (x, z en hoe breed het rijtje is). */
export function bouwRand(mat: Mat, vrij: (x: number, z: number, lang: number) => boolean = () => true, vulling = VULLING): THREE.Mesh[] {
  const echt = vulling === VULLING; let z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, punt = Array.from({ length: TAART }, () => ({ plek: [] as number[], maat: [] as number[], boom: [] as number[] })); // in taartpunten verdeeld, zodat alleen meetelt wat in beeld is
  const bij = (x: number, y: number) => punt[Math.floor(((Math.atan2(y - MZ, x - MX) / (Math.PI * 2) + 1) % 1) * TAART)], weg: (typeof punt)[0] = { plek: [], maat: [], boom: [] };
  const buiten = (x: number, y: number) => Math.max(Math.abs(x - MX), Math.abs(y - MZ)) - M; // meters buiten de kaart
  const zetRij = (x: number, y: number, lang: number, wijk: number) => {
    const c = Math.cos(wijk), s = Math.sin(wijk), { plek, maat, boom } = echt && inNoord(x, y) ? weg : bij(x, y), leeg = Math.sin(x / 95) * Math.cos(y / 120 + 0.6) > 0.72; if (!leeg) { plek.push(x, y, lang, Math.PI / 2 + wijk); const flat = rnd() < 0.045; maat.push(flat ? 14 + 9 * rnd() : 5 + 2.4 * rnd(), flat ? 0.02 : 3 + 1.4 * rnd(), flat ? 11 : 8 + 2 * rnd(), rnd() * 90); }
    for (let i = leeg ? 8 : 3; i > 0; i--) if (rnd() < 0.6) { const h = (rnd() - 0.5) * lang, w = leeg ? (rnd() - 0.5) * 24 : 10 + rnd() * 5; boom.push(x + w * c - h * s, y + w * s + h * c, 2.2 + 2.6 * rnd(), rnd()); }
  };
  for (let a = -(M + VER); a < M + VER; a += 25) for (let b = -(M + VER) + rnd() * 30; b < M + VER; ) {
    const lang = 26 + 34 * rnd(), x0 = a + (rnd() - 0.5) * 5, y0 = b + lang / 2; b += lang + 7 + (rnd() < 0.2 ? 26 : 0);
    const wijk = 0.35 * Math.sin(x0 / 310 + 1) + 0.4 * Math.sin(y0 / 270), c = Math.cos(wijk), s = Math.sin(wijk), x = MX + x0 * c - y0 * s, y = MZ + x0 * s + y0 * c, ver = buiten(x, y); if (ver < lang * 0.5 + 6 || ver > VER || !vrij(x, y, lang)) continue;
    zetRij(x, y, lang, wijk);
  }
  for (let i = 0; i < vulling.length; i += 4) zetRij(vulling[i], vulling[i + 1], vulling[i + 2], vulling[i + 3] / 100 - Math.PI / 2);
  if (echt) {
    const q: (typeof punt)[0] = { plek: [], maat: [], boom: [] }; punt.push(q);
    for (let i = 0; i < NOORDRAND.length; i += 7) { const [x, y, lang, diep, goot, nok, draai] = NOORDRAND.slice(i, i + 7); q.plek.push(x / 10, -y / 10, lang / 10, -draai * Math.PI / 180); q.maat.push(goot / 10, Math.max(nok - goot, 0.2) / 10, diep / 10, nok ? rnd() * 90 : -1); }
    for (let i = 0; i < NOORDBOMEN.length; i += 2) q.boom.push(NOORDBOMEN[i], -NOORDBOMEN[i + 1], 2.4 + 2 * rnd(), rnd());
  }
  const huis = rijtje(), bol = kruin(), mh = mat(huisjes, { side: THREE.DoubleSide }), mk = mat(kruinen);
  const zet = (vorm: THREE.InstancedBufferGeometry, m: THREE.Material, plek: number[], maat?: number[]) => {
    const g = new THREE.InstancedBufferGeometry(); for (const n in vorm.attributes) g.setAttribute(n, vorm.attributes[n]); if (vorm.index) g.setIndex(vorm.index);
    g.setAttribute('aPlek', new THREE.InstancedBufferAttribute(Float32Array.from(plek), 4)); if (maat) g.setAttribute('aMaat', new THREE.InstancedBufferAttribute(Float32Array.from(maat), 4)); g.instanceCount = plek.length / 4;
    const doos = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < plek.length; i += 4) doos.expandByPoint(v.set(plek[i], 0, plek[i + 1])); g.boundingSphere = doos.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 40; return new THREE.Mesh(g, m);
  };
  const uit = punt.flatMap(q => [zet(huis, mh, q.plek, q.maat), zet(bol, mk, q.boom)]); if (echt) for (const m of uit) m.userData.laag = (p: THREE.Vector3) => p.z < -150 && Math.abs(p.x) < 60; return uit;
}
