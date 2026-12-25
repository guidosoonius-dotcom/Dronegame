// De bomen in het atrium: dezelfde opbouw als die buiten, maar slank, met fijn blad dat ook 's winters groen blijft.
import { gedeeld } from '../../../beeld/shaders/gedeeld';
import { atriumGlsl, garageGlsl, noordGlsl } from './binnenlicht';

/** Tekent vier twijgen naast elkaar: een steel met zijtakjes en blaadjes, elk met een lichte nerf. */
export const twijgen = /* glsl */ `varying vec2 vUv; float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ vec2 g=vUv*2., c=floor(g), q=(fract(g)*2.-1.)*1.04; float z=c.x+c.y*2.; vec4 k=vec4(.20,.30,.10,0.);
  for(int s=0;s<11;s++){ float fs=float(s), kant=mod(fs,2.)<.5?1.:-1., t0=s==0?-1.:-.88+fs*.155+.07*h(fs+z*9.), a=s==0?.0:kant*(.70+.45*h(fs*3.+z)), l=s==0?1.80:(.90-.048*fs)*(.75+.40*h(fs*5.+z*3.)); vec2 o=s==0?vec2(0.,-1.):vec2(sin(t0*2.+z)*.05,t0), d=vec2(sin(a),cos(a)), e=vec2(d.y,-d.x), r=q-o; float x=dot(r,d), y=dot(r,e)-sin(x*2.6+z)*.05; 
    float st=step(0.,x)*step(x,l)*(1.-smoothstep(.004,.012,abs(y)-.010*(1.-x/l))); k=mix(k,vec4(.30,.22,.13,1.),st);
    for(int i=0;i<19;i++){ float fi=float(i), n=fi+fs*23.+z*57., t=.06+(fi/18.)*l*.96; if(t>l) break; float w=mod(fi,2.)<.5?1.:-1., b=(i==18?0.:w*(.70+.55*h(n))), L=(.105+.050*h(n*3.))*(1.-.22*t/l); vec2 p0=o+d*t+e*sin(t*2.6+z)*.05, dd=vec2(d.x*cos(b)+e.x*sin(b),d.y*cos(b)+e.y*sin(b)), ee=vec2(dd.y,-dd.x), v=q-p0; float u=dot(v,dd)/L, m=dot(v,ee)/L; if(u<-.02||u>1.05) continue;
      float br=.235*pow(max(sin(3.1416*pow(clamp(u,0.,1.),.8)),0.),.85), rand=br-abs(m), dek=smoothstep(-.02,.045,rand); if(dek<=0.) continue; vec3 kl=mix(vec3(.22,.32,.13),vec3(.40,.49,.21),h(n*7.)); kl=mix(kl,vec3(.58,.60,.30),step(.9,h(n*11.))); kl*=.72+.42*h(n*13.)+.22*sign(m)*.5; kl=mix(kl,kl*1.35+.05,smoothstep(.03,.0,abs(m))*.8); kl*=1.-.16*smoothstep(.02,.0,abs(fract((u-abs(m)*.9)*6.)-.5)*.16); kl*=mix(.62,1.,smoothstep(0.,.25,u)); k=mix(k,vec4(kl,1.),dek); } }
  gl_FragColor=k; }`;

/** aBoom: oost, noord, straal van de kroon en hoogte. De boom staat op de aarde in de pot. */
export const kamerboom = {
  vertexShader: /* glsl */ `
attribute vec4 aBoom, aDeel; attribute vec3 aHoek; varying vec3 vP, vN; varying vec2 vK; flat varying float vHout, vZaad; varying float vDiep; uniform float uTijd, uSneeuw; float h(float n){ return fract(sin(n*12.9898)*43758.5453); }
void main(){ float z=h(aBoom.x*.37+aBoom.y*.71), soort=aDeel.w, lot=fract(aDeel.z), rr=aBoom.z, stam=1.25+z*.5, hoog=(aBoom.w-1.42-stam)/1.72, dr=z*6.2831; mat2 M=mat2(cos(dr),sin(dr),-sin(dr),cos(dr)); vec3 p=position, o=aHoek, n=normal; vHout=soort>3.5?2.:step(soort,1.5); vZaad=aDeel.z; vK=aDeel.xy; vDiep=smoothstep(.15,1.02,length(p*vec3(1.,.95,1.)))*(.72+.28*smoothstep(-.7,.5,p.y));
  p.xz=M*p.xz; o.xz=M*o.xz; n.xz=M*n.xz; float smal=mix(1.,.62,smoothstep(.1,1.,p.y)); p=vec3(p.x*rr*smal,p.y*hoog+stam+hoog*.74,p.z*rr*smal); if(soort<1.5){ if(soort>.5) p.y=0.; else if(position.y<-.6) p.y=.2; p+=o*.44; p.y=max(p.y,0.); } else if(soort<3.5) p+=o*rr*(1.02+.3*h(lot*91.)); // blaadjes bewegen nauwelijks: er is geen wind binnen
  p.y+=1.42; p.x+=sin(uTijd*.5+z*20.+p.y*.3)*.010*max(p.y-3.,0.); if(soort>1.5){ float t=uTijd*(.8+lot)+lot*60.; p+=o*rr*sin(t)*.012; } p+=vec3(aBoom.x,0.,-aBoom.y); vP=p; vN=n; vec4 oog=viewMatrix*vec4(p,1.); if(soort>3.5) oog.xy+=aDeel.xy*max(.034,-oog.z*.0016); gl_Position=soort>3.5&&uSneeuw<.5?vec4(2.,2.,2.,1.):projectionMatrix*oog; } // de lampjes hangen er alleen in de winter in`,
  fragmentShader: gedeeld + noordGlsl + garageGlsl + atriumGlsl + /* glsl */ `
varying vec3 vP, vN; varying vec2 vK; flat varying float vHout, vZaad; varying float vDiep; uniform sampler2D uTwijg; uniform float uHard;
void main(){ vec3 p=vP, V=normalize(p-uCam), n=normalize(vN);
  if(vHout>1.5){ float r=length(vK); if(r>1.) discard; gl_FragColor=vec4(af(mix(C(255.,232.,180.),C(255.,186.,96.),smoothstep(.2,1.,r))*(1.1+3.2*uLampen)*(.8+.2*sin(uTijd*(1.+vZaad*2.)+vZaad*40.)),p).rgb,1.); return; }
  if(vHout>.5){ float ho; vec2 go; vec3 b=C(142.,128.,108.)*stof(vec2(vK.x*.6,-p.y),8,ho,go); gl_FragColor=vec4(af(b*mix(.6,1.,ho)*(atriumlicht(p,n)+atriumzon(p,n)),p).rgb,1.); return; }
  float i=floor(vZaad); vec4 g=texture(uTwijg,(vec2(mod(i,2.),floor(i*.5))+clamp(vK*.5+.5,.004,.996))*.5); float fijn=max(0.,log2(max(length(fwidth(vK)),1e-4)*256.)); g.a*=1.+fijn*.30; float a=uHard>.5?step(.45,g.a):clamp((g.a-.45)/max(fwidth(g.a),.02)+.5,0.,1.); vec3 vlak=normalize(cross(dFdx(p),dFdy(p))); if(dot(vlak,V)>0.) vlak=-vlak; a*=smoothstep(.08,.32,-dot(vlak,V)); if(a<.03) discard;
  vec3 b=g.rgb*g.rgb*vec3(.92,1.,.86)*(.78+.44*h1(vZaad*9.1)), m=normalize(n*.75+vlak*.3+vec3(0.,.25,0.)); if(uEffen>.5) b=vec3(.7,.68,.67);
  vec3 E=atriumlicht(p,m)*mix(.42,1.08,vDiep)+atriumzon(p,m), door=b*vec3(1.5,1.35,.6)*(dakdag()*.42*max(V.y+.15,0.)+atriumzon(p,uZon)*.35)*mix(.4,1.,vDiep); float glim=pow(1.-max(-dot(V,vlak),0.),4.)*.14; gl_FragColor=vec4(af(b*E+door+rondomAtrium(p,reflect(V,vlak),.2)*glim*vDiep,p).rgb,uHard>.5?1.:a); }`,
};
