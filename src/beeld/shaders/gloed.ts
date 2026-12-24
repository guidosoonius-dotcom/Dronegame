/** Alle brandende lampen: van auto's, verkeerslichten, het vliegtuig, lantaarns en fietsen. Een felle kern met een zachte krans, altijd naar je toe. */
export const gloed = {
  vertexShader: /* glsl */ `
attribute vec4 aLicht, aKleur; uniform float uPx; uniform vec3 uMist; varying vec2 vU; varying vec4 vK;
void main(){ vec4 o=viewMatrix*vec4(aLicht.xyz,1.); float ver=length(o.xyz); o.xyz*=1.-min(.30/ver,.3); float r=max(aLicht.w,-o.z*3.4/(uPx*projectionMatrix[1][1])); vU=position.xy; o.xy+=position.xy*r; vK=vec4(aKleur.rgb*exp(-pow(ver*uMist.x*.6,uMist.y)),aKleur.a); gl_Position=projectionMatrix*o; }`,
  fragmentShader: /* glsl */ `
uniform float uDirect; varying vec2 vU; varying vec4 vK;
void main(){ float d=dot(vU,vU); if(d>1.) discard; if(vK.a<0.){ gl_FragColor=vec4(uDirect>.5?min(vK.rgb,vec3(1.)):vK.rgb*(1.-.45*d),1.); return; } float k=1.-d; k=k*k*k*vK.a+exp(-d*34.)*1.6; vec3 l=vK.rgb*k; gl_FragColor=vec4(uDirect>.5?min(l*.35,vec3(1.)):l,1.); }`,
};
