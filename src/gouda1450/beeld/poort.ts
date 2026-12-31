// Tekent de steeg van nu en de sprong naar 1450. In de steeg is het grijs en nat; het enige warme licht valt door de poort naar binnen en glimt op de klinkers.
import { AdditiveBlending, DoubleSide, Mesh, PlaneGeometry, Vector3 } from 'three';
import type { Podium } from '../../beeld/levend';
import { gedeeld } from '../../beeld/shaders/gedeeld';
import { vormLos } from '../../beeld/zuinig';
import { zeg } from '../../taal';
import { BOOG, Drempel, NU, STEEG, steegVorm } from '../stad/poort';
import { model } from './shaders/model';
import { wissel } from './shaders/wissel';
import './sprong.css';

const f = (v: number) => v.toFixed(4), c = Math.cos(STEEG.hoek), s = Math.sin(STEEG.hoek);
/** Plek in de steeg (u naar de poort, hoogte, z naar rechts), en hoe ver binnen de boog je ergens uitkomt. */
const maten = /* glsl */ `
vec3 steeg(vec3 d){ return vec3(d.x*${f(c)}-d.z*${f(s)},d.y,d.x*${f(s)}+d.z*${f(c)}); }
vec3 inSteeg(vec3 p){ return steeg(p-vec3(${f(STEEG.x)},0.,${f(-STEEG.y)})); }
float boog(vec2 q){ return ${f(BOOG.breed)}-(q.y<${f(BOOG.voet)}?abs(q.x):length(q-vec2(0.,${f(BOOG.voet)}))); }
/** Of een straal vanaf p in richting d door de poort naar buiten gaat. */
float eruit(vec3 a, vec3 d, float zacht){ if(d.x<.02) return 0.; float t0=max((${f(STEEG.voor)}-a.x)/d.x,0.), t1=max((${f(STEEG.eind)}-a.x)/d.x,0.); vec3 q=a+d*t0, r=a+d*t1; return smoothstep(-zacht,zacht,min(boog(vec2(q.z,q.y)),boog(vec2(r.z,r.y)))); }
`;
const steegStof = {
  vertexShader: model.vertexShader,
  fragmentShader: wissel(model.fragmentShader, [
    ['void main(){ int m=int(vK.a*255.+.5);', `${maten}void main(){ int m=int(vK.a*255.+.5);`],
    ['  float mx=max(b.r,max(b.g,b.b))', /* glsl */ `  vec3 ps=inSteeg(p); float nat=0.;
  if(m==${NU.straat}){ // klinkers dwars op de looprichting, met een stoeptegelrand langs de gevels en plassen in het midden
    vec2 g=vec2(ps.x,ps.z), gw=max(fwidth(g),vec2(.002)); float rand=step(1.52,abs(g.y)), goot=step(1.40,abs(g.y))*(1.-rand); vec2 maat=mix(vec2(.082,.205),vec2(.30),rand); float rij=floor(g.x/maat.x), schuif=rand>.5?0.:.5*mod(rij,2.); vec2 cel=vec2(rij,floor(g.y/maat.y+schuif)), u=vec2(fract(g.x/maat.x),fract(g.y/maat.y+schuif)); float eigen=h2(cel+rand*37.), naad=min(min(u.x,1.-u.x)*maat.x/max(gw.x,.004),min(u.y,1.-u.y)*maat.y/max(gw.y,.004)); naad=mix(.86,smoothstep(.3,1.6,naad),smoothstep(.09,.03,gw.x));
    b=mix(mix(C(112.,74.,62.),C(142.,98.,80.),eigen),C(136.,136.,132.)*(.86+.22*eigen),rand); b=mix(b,C(104.,106.,106.),goot); b*=(.62+.55*wolk(g*2.7+3.))*mix(.48,1.,naad); float plas=smoothstep(.55,.70,wolk(g*vec2(.9,1.5)+11.)*.75+ruis(g*3.)*.25)*(1.-rand); nat=mix(.34,1.,plas); b*=mix(.72,.42,plas); n=normalize(n+vec3(h2(cel)-.5,0.,h2(cel+7.)-.5)*.05*(1.-plas)+vec3(ruis(g*9.)-.5,0.,ruis(g*9.+5.)-.5)*.06*(1.-plas));
  }
  float mx=max(b.r,max(b.g,b.b))`],
    ['vec3 v=volume(p+n*1.1);', /* glsl */ `float hoog=clamp(ps.y/${f(STEEG.hoog)},0.,1.); vec3 v=vec3(.16+.50*hoog*sqrt(hoog)+.10*smoothstep(.0,.8,ps.y),0.,0.); v.x*=mix(.62,1.,smoothstep(.0,.5,${f(STEEG.breed)}-abs(ps.z)+abs(dot(steeg(n),vec3(0.,0.,1.)))));`],
    ['float z=zonlicht(p,n,bias);', 'vec3 zd=steeg(uZon); float z=eruit(ps,zd,.07);'],
    ['gl_FragColor=af(mist(k,p),p); }', /* glsl */ `k=mix(vec3(dot(k,vec3(.3,.55,.15))),k,mix(.62,1.,z))*mix(vec3(.80,.90,1.04),vec3(1.),z); // een grijze dag, behalve waar het licht van toen valt
  vec3 naar=vec3(${f(STEEG.voor)},2.6,0.)-ps; float af2=dot(naar,naar), op2=max(dot(steeg(n),naar/sqrt(af2))*.72+.28,0.); k+=b*vec3(1.9,1.12,.52)*op2*7./(6.+af2); // de gloed van de poort op de gevels
  if(m==${NU.straat}){ vec3 r2=steeg(reflect(V,n)); float fr=.05+.95*pow(1.-max(-dot(V,n),0.),4.); k+=nat*fr*mix(vec3(.20,.23,.27)*(.4+r2.y),vec3(2.6,1.75,.95),eruit(ps,r2,.12)); }
  if(m==9){ float fr=.07+.93*pow(1.-max(-dot(V,n),0.),4.); vec3 r2=steeg(reflect(V,n)); float licht=step(.5,b.r); vec2 kq=vec2(ps.x*.9+ps.z,ps.y); vec3 kamer=mix(vec3(.030,.034,.038),vec3(1.25,.70,.30)*(.45+.55*smoothstep(-.2,.9,sin(kq.x*2.2+1.)*.5+wolk(kq*1.7))),licht); kamer=mix(kamer,mix(vec3(.20,.21,.22),vec3(1.1,.78,.46)*.6,licht),smoothstep(.16,.10,abs(fract(ps.x*.31+.5)-.5))*.5); k=mix(kamer,mix(vec3(.13,.13,.14),vec3(.50,.55,.60),smoothstep(.2,.8,r2.y+.35*wolk(kq*.7)))+vec3(2.6,1.75,.95)*eruit(ps,r2,.2),fr); } // ruiten: een donkere of verlichte kamer, met de grijze lucht erin
  if(m==${NU.lucht}){ vec2 w=V.xz/max(V.y,.08); float wo=wolk(w*2.6+uTijd*.012)*.65+wolk(w*7.+4.+uTijd*.02)*.35; k=mix(vec3(.30,.34,.39),vec3(.74,.78,.82),smoothstep(.28,.72,wo)); }
  gl_FragColor=af(k,p); }`],
  ]),
};
/** Een dun gordijn van licht in de boog, dat feller wordt als je dichterbij komt. */
const sluier = {
  vertexShader: 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
  fragmentShader: `${gedeeld}${maten}varying vec3 vP;
void main(){ vec3 a=inSteeg(vP); float d=boog(vec2(a.z,a.y)); if(d<0.) discard; float ver=${f(STEEG.eind)}-inSteeg(uCam).x, bij=smoothstep(9.,.6,ver);
  float vlok=0.; for(int i=0;i<3;i++){ float q=float(i); vec2 g=vec2(a.z,a.y)*(5.+q*4.)+vec2(sin(uTijd*.5+q*2.)*.5,uTijd*(.30+.22*q)); vec2 k=floor(g), r=fract(g)-.5-.32*vec2(h2(k+q)-.5,h2(k+q+3.)-.5); vlok+=smoothstep(.10,.0,length(r))*step(.80,h2(k+q*7.))*(.5+.5*sin(uTijd*2.+h2(k)*40.)); }
  float golf=ruis(vec2(a.z*1.3+uTijd*.13,a.y*.5-uTijd*.35))*.6+ruis(vec2(a.z*3.1-uTijd*.2,a.y*1.1-uTijd*.6))*.4, rand=exp(-d*3.4);
  vec3 k=vec3(1.7,1.05,.48)*(rand*(.42+.4*golf)+.012+.03*golf)+vec3(2.2,1.6,.9)*vlok*.5; gl_FragColor=af(k*(1.+1.4*bij*bij)+vec3(1.5,1.05,.6)*bij*bij*bij*bij*.35,vP); }`,
};

export class Poort {
  readonly beelden: Mesh[]; private readonly drempel = new Drempel(); private readonly flits: HTMLElement; private readonly p: Podium;
  constructor(p: Podium) {
    this.p = p; const vorm = steegVorm(); vormLos(vorm); const steeg = p.zet(new Mesh(vorm, p.mat(steegStof, { side: DoubleSide, defines: { LOS: 1 } })), 0), doek = new Mesh(new PlaneGeometry(2 * BOOG.breed, BOOG.voet + BOOG.breed), p.mat(sluier, { side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    doek.position.copy(new Vector3(STEEG.x + c * (STEEG.eind - 0.3), (BOOG.voet + BOOG.breed) / 2, -STEEG.y - s * (STEEG.eind - 0.3))); doek.rotation.y = STEEG.hoek - Math.PI / 2; p.zet(doek, 6.2); this.beelden = [steeg, doek]; for (const b of this.beelden) b.visible = false;
    this.flits = document.createElement('div'); this.flits.id = 'sprong'; this.flits.hidden = true; this.flits.innerHTML = `<b>1450</b><span>${zeg('Donderdag 15 oktober', 'Thursday 15 October')}</span>`; document.getElementById('spel')?.append(this.flits); this.flits.addEventListener('animationend', e => { if (e.target === this.flits) this.flits.hidden = true; });
  }
  /** Of je nog in het Gouda van nu bent. */
  get nu() { return this.drempel.nu; }
  stap() { const erdoor = this.drempel.stap(this.p.cam.position); for (const b of this.beelden) b.visible = this.drempel.nu; if (erdoor) { this.flits.hidden = true; void this.flits.offsetWidth; this.flits.hidden = false; } }
}
