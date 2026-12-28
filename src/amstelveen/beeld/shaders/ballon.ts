import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { BANEN, MAAT, RAND, STOF } from '../../stad/ballon';

const f = (v: number) => v.toFixed(4), H = 1 + 2 * RAND;
// De luchtballon van de maker: 24 bolle banen doek, met een zigzag, de naam van het spel als afstandsveld, en een brander die hem van binnen laat gloeien. uPlek: waar de mand hangt (x, hoogte, z) en hoe hij gedraaid is; uVlam: hoe hard de brander staat; uNaam: hoeveel letters er in een radiaal passen.
export const ballon = {
  vertexShader: /* glsl */ `attribute vec4 aKleur; varying vec3 vP, vN, vL; varying vec4 vK; uniform vec4 uPlek; uniform float uVlam, uTijd;
void main(){ vec3 p=position, n=normal; vK=vec4(aKleur.rgb,floor(aKleur.a*255.+.5)); vL=p;
  if(vK.a>${STOF.vuur}.-.5){ float k=uVlam*(.86+.10*sin(uTijd*23.+p.x*9.)+.06*sin(uTijd*41.)), m=sign(p.x)*.13, h=max(p.y-${f(MAAT.brander - 0.1)},0.); p=uVlam<.04?vec3(m,${f(MAAT.brander - 0.1)},0.):vec3(m+(p.x-m)*(.55+.45*k)+.05*h*sin(uTijd*9.+p.y*3.),${f(MAAT.brander - 0.1)}+h*k,p.z*(.55+.45*k)+.05*h*sin(uTijd*7.6+p.y*2.6)); }
  float c=cos(uPlek.w), s=sin(uPlek.w); mat2 R=mat2(c,-s,s,c); p.xz=R*p.xz; n.xz=R*n.xz; p+=uPlek.xyz; vP=p; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
  fragmentShader: gedeeld + /* glsl */ `varying vec3 vP, vN, vL; varying vec4 vK; uniform vec4 uPlek; uniform float uVlam, uNaam; uniform sampler2D uTekst;
void main(){ vec3 p=vP, n=normalize(vN), V=normalize(p-uCam); if(!gl_FrontFacing) n=-n; int m=int(vK.a+.5); vec3 k, extra=vec3(0.); bool wit=uEffen>.5; float hoog=vL.y-${f(MAAT.mond)};
  if(m==${STOF.vuur}){ float h=(vL.y-${f(MAAT.brander - 0.1)})*.48, g=ruis(vec2(vL.x*9.+vL.z*7.,vL.y*3.2-uTijd*7.))*.7+ruis(vec2(vL.z*17.-vL.x*13.,vL.y*7.-uTijd*13.))*.3; if(wit||g<h*.72-.12) discard;
    k=mix(C(70.,120.,255.)*1.6,C(255.,214.,140.)*5.,smoothstep(.02,.20,h)); k=mix(k,C(255.,120.,30.)*3.4,smoothstep(.42,.95,h+(.5-g)*.5)); gl_FragColor=af(mist(k*(.45+.55*uLampen+.25),p),p); return; }
  if(m==${STOF.doek}){
    float a=atan(vL.x,vL.z), b=a*${f(BANEN / (2 * Math.PI))}, u=fract(b), breed=length(vL.xz)*${f((2 * Math.PI) / BANEN)}, zig=abs(fract(b*.5)-.5)*2.;
    vec3 t=vec3(cos(a),0.,-sin(a)); float c=cos(uPlek.w), s=sin(uPlek.w); t.xz=mat2(c,-s,s,c)*t.xz; n=normalize(n+t*(u-.5)*(gl_FrontFacing?.95:-.95));
    vec3 creme=C(250.,238.,212.), marine=C(34.,54.,112.), oranje=C(244.,122.,28.), goud=C(250.,184.,58.); float w=max(fwidth(vL.y),.004), z1=4.1+zig*1.5, z2=14.9-zig*1.5;
    k=creme; k=mix(k,goud,smoothstep(-w,w,z1+.42-hoog)+smoothstep(-w,w,hoog-z2+.42)); k=mix(k,oranje,smoothstep(-w,w,z1-hoog)+smoothstep(-w,w,hoog-z2)); k=mix(k,marine,smoothstep(-w,w,z1-1.25-hoog)+smoothstep(-w,w,hoog-z2-1.25)); k=mix(k,oranje,smoothstep(-w,w,.95-hoog)+smoothstep(-w,w,hoog-17.35));
    float r=abs(a)>1.5707963?a-sign(a)*3.1415927:a; vec2 q=vec2(r*uNaam+.5,(vL.y-${f(MAAT.naam - RAND * MAAT.letter)})/${f(H * MAAT.letter)}); if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ float e=texture(uTekst,q).r-.5, d=max(fwidth(e),.004)*.8; k=mix(k,marine,smoothstep(-d,d,e)*(gl_FrontFacing?1.:.55)); }
    float px=max(fwidth(b),.0005)*breed, naad=min(u,1.-u)*breed, dwars=abs(fract(hoog/1.23)-.5)*1.23; k*=1.-.42*smoothstep(.022+px,.0,naad)*min(1.,.03/px)-.16*smoothstep(.016+w,.0,.615-dwars)*min(1.,.025/w); k*=.93+.10*ruis(vec2(b*3.,hoog*2.2));
    if(wit) k=vec3(.70,.68,.67); else { k=mix(k,vec3(.84,.88,.96),uSneeuw*smoothstep(.62,.9,n.y+(ruis(vec2(a*14.,hoog*3.))-.5)*.22)*(gl_FrontFacing?1.:0.));
      vec3 van=vec3(vL.x,vL.y-${f(MAAT.mond + 0.6)},vL.z); float d2=dot(van,van), gloed=uVlam*(.92+.08*sin(uTijd*19.))*34./(d2+22.); extra=k*vec3(2.5,1.18,.42)*gloed*(gl_FrontFacing?.30+.62*uLampen:.7+1.5*uLampen); // de vlam schijnt door het doek
      extra+=k*uZonK*(max(-dot(n,uZon),0.)*.30+.05)*zonlicht(p,-n,.05)*(gl_FrontFacing?.8:1.); if(!gl_FrontFacing) k*=.62; }
  } else { k=uitFoto(binnen1(vK.rgb));
    if(m==${STOF.riet}){ vec2 q=vec2(abs(vL.x)>abs(vL.z)?vL.z:vL.x,vL.y)*vec2(11.,19.); float w=max(fwidth(q.x),fwidth(q.y)), rij=floor(q.y), v=fract(q.y)-.5, o=sin((q.x+mod(rij,2.))*3.1416), l=(.62+.38*o)*(1.-2.2*v*v); k*=mix(.72,l*1.12,smoothstep(1.1,.3,w)); n=normalize(n+vec3(0.,v*.7,0.)*smoothstep(1.1,.3,w)); }
    if(wit) k=vec3(.70,.68,.67); else extra=k*vec3(2.4,1.1,.4)*uVlam*(.10+.35*uLampen)*max(0.,.4+.6*n.y); }
  vec3 v=volume(p+n*1.2); float z=zonlicht(p,n,.12); k=k*schijn(n,p,v,z)+extra; if(!wit){ vec3 r=reflect(V,n); k+=uZonK*z*pow(max(dot(r,uZon),0.),26.)*(m==${STOF.doek}?.035:.12); }
  gl_FragColor=af(mist(k,p),p); }`,
};
