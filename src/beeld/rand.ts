// De stad houdt niet op waar de kaart ophoudt: rondom staan eenvoudige rijtjes huizen en bomen, tot in de nevel. Alleen beeld, je kunt er niet komen.
import * as THREE from 'three';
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
  if(vS.y>.5){ b=(k<.58?C(138.,82.,64.):C(88.,86.,88.))*(.78+.34*h1(huis+z*9.)); b=mix(b,C(232.,238.,248.),uSneeuw*.88); }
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
const VULLING = [-395,9,52,141,-394,58,33,159,-369,21,18,152,-371,43,14,160,-394,91,20,173,-386,-63,28,129,-375,69,23,169,-364,-55,20,135,-355,44,27,165,-373,-85,22,129,-360,75,23,175,-382,108,26,182,-356,-92,35,131,-339,67,34,177,-393,-192,49,120,-371,127,24,189,-395,161,38,193,-382,-204,37,121,-394,-254,50,120,-367,-207,32,123,-361,146,49,195,-384,-302,32,121,-361,-258,32,123,-343,-222,18,125,-349,-269,50,124,-336,-319,31,125,-387,232,27,205,-372,238,19,208,-258,-381,21,132,-351,242,37,212,-223,-352,36,135,-343,261,36,215,-203,-393,22,136,-171,-414,33,138,-140,-410,29,140,-25,-393,15,147,-14,-428,20,147,-200,362,32,231,-183,372,30,232,128,-419,24,152,-149,365,37,232,147,-426,39,152,151,-392,13,153,-127,379,52,232,172,-426,55,152,-91,375,33,231,192,-427,31,152,-61,366,46,230,213,-426,26,152,-37,371,56,229,234,-411,39,152,27,361,23,226,254,-415,49,151,58,365,42,224,275,-420,44,150,279,-381,13,152,78,379,35,223,292,-423,52,149,316,-394,20,149,146,368,35,219,331,-415,21,147,376,-234,14,157,389,-69,21,171,347,-420,30,146,397,-24,29,175,224,349,26,212,400,-225,27,157,410,-110,26,166,238,356,23,212,364,-426,36,145,395,-298,41,151,405,-253,13,154,415,-12,54,174,404,51,14,180,395,-333,16,148,245,379,39,212,418,93,40,183];

/** `vrij`: plekken waar niets mag staan, zoals een weg die buiten de kaart doorloopt (x, z en hoe breed het rijtje is). */
export function bouwRand(mat: Mat, vrij: (x: number, z: number, lang: number) => boolean = () => true, vulling = VULLING): THREE.Mesh[] {
  let z = 5; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647, punt = Array.from({ length: TAART }, () => ({ plek: [] as number[], maat: [] as number[], boom: [] as number[] })); // in taartpunten verdeeld, zodat alleen meetelt wat in beeld is
  const buiten = (x: number, y: number) => Math.max(Math.abs(x - MX), Math.abs(y - MZ)) - M; // meters buiten de kaart
  const zetRij = (x: number, y: number, lang: number, wijk: number) => {
    const c = Math.cos(wijk), s = Math.sin(wijk), { plek, maat, boom } = punt[Math.floor(((Math.atan2(y - MZ, x - MX) / (Math.PI * 2) + 1) % 1) * TAART)], leeg = Math.sin(x / 95) * Math.cos(y / 120 + 0.6) > 0.72; if (!leeg) { plek.push(x, y, lang, Math.PI / 2 + wijk); const flat = rnd() < 0.045; maat.push(flat ? 14 + 9 * rnd() : 5 + 2.4 * rnd(), flat ? 0.02 : 3 + 1.4 * rnd(), flat ? 11 : 8 + 2 * rnd(), rnd() * 90); }
    for (let i = leeg ? 8 : 3; i > 0; i--) if (rnd() < 0.6) { const h = (rnd() - 0.5) * lang, w = leeg ? (rnd() - 0.5) * 24 : 10 + rnd() * 5; boom.push(x + w * c - h * s, y + w * s + h * c, 2.2 + 2.6 * rnd(), rnd()); }
  };
  for (let a = -(M + VER); a < M + VER; a += 25) for (let b = -(M + VER) + rnd() * 30; b < M + VER; ) {
    const lang = 26 + 34 * rnd(), x0 = a + (rnd() - 0.5) * 5, y0 = b + lang / 2; b += lang + 7 + (rnd() < 0.2 ? 26 : 0);
    const wijk = 0.35 * Math.sin(x0 / 310 + 1) + 0.4 * Math.sin(y0 / 270), c = Math.cos(wijk), s = Math.sin(wijk), x = MX + x0 * c - y0 * s, y = MZ + x0 * s + y0 * c, ver = buiten(x, y); if (ver < lang * 0.5 + 6 || ver > VER || !vrij(x, y, lang)) continue;
    zetRij(x, y, lang, wijk);
  }
  for (let i = 0; i < vulling.length; i += 4) zetRij(vulling[i], vulling[i + 1], vulling[i + 2], vulling[i + 3] / 100 - Math.PI / 2);
  const huis = rijtje(), bol = kruin(), mh = mat(huisjes, { side: THREE.DoubleSide }), mk = mat(kruinen);
  const zet = (vorm: THREE.InstancedBufferGeometry, m: THREE.Material, plek: number[], maat?: number[]) => {
    const g = new THREE.InstancedBufferGeometry(); for (const n in vorm.attributes) g.setAttribute(n, vorm.attributes[n]); if (vorm.index) g.setIndex(vorm.index);
    g.setAttribute('aPlek', new THREE.InstancedBufferAttribute(Float32Array.from(plek), 4)); if (maat) g.setAttribute('aMaat', new THREE.InstancedBufferAttribute(Float32Array.from(maat), 4)); g.instanceCount = plek.length / 4;
    const doos = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < plek.length; i += 4) doos.expandByPoint(v.set(plek[i], 0, plek[i + 1])); g.boundingSphere = doos.getBoundingSphere(new THREE.Sphere()); g.boundingSphere.radius += 40; return new THREE.Mesh(g, m);
  };
  return punt.flatMap(q => [zet(huis, mh, q.plek, q.maat), zet(bol, mk, q.boom)]);
}
