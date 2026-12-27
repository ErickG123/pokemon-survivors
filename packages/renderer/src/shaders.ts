import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { Constants } from "@babylonjs/core/Engines/constants";
import type { Scene } from "@babylonjs/core/scene";

/** Ruído, sombra de nuvem e escurecimento fora dos limites jogáveis: iguais para chão, objetos e água. */
const common = `precision highp float;
uniform float time; uniform vec3 tint; uniform vec4 bounds;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return 1.-.16*smoothstep(.52,.78,vnoise(p*.055+vec2(time*.022,time*.009)));}
float outside(vec2 p){float d=max(max(bounds.x-p.x,p.x-bounds.y),max(bounds.z-p.y,p.y-bounds.w));
 return 1.-.42*smoothstep(1.,15.,d);}
`;

const propsVertex = `precision highp float;
attribute vec3 position; attribute vec3 normal; attribute vec4 color;
uniform mat4 world; uniform mat4 viewProjection; uniform float time; uniform float wind;
varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec3 vClip;
void main(){
 vec4 w=world*vec4(position,1.);
 float s=color.a*wind; float ph=time*1.35+w.x*.33+w.z*.21;
 w.x+=(sin(ph)+.45*sin(ph*2.3+w.z))*.085*s; w.z+=cos(ph*.8)*.05*s;
 gl_Position=viewProjection*w;
 vN=mat3(world)*normal; vW=w.xyz; vC=color.rgb; vClip=gl_Position.xyz;
}`;
const propsFragment =
  common +
  `varying vec3 vN; varying vec3 vW; varying vec3 vC; varying vec3 vClip;
uniform vec3 sun; uniform vec3 focus; uniform vec2 halfView; uniform float night;
void main(){
 // Janela de visão: o que cobre o personagem ativo vira trama; a colisão não muda.
 if(focus.z<5.&&vClip.z<focus.z){
  vec2 d=(vClip.xy-focus.xy)*halfView; float r=length(d*vec2(1.,.82));
  if(r<2.1){ vec2 q=mod(floor(gl_FragCoord.xy),2.); float t=(q.x*2.+q.y*3.-4.*q.x*q.y+.5)/4.;
   if(t>smoothstep(1.15,2.1,r)+.12) discard; }
 }
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 float l=smoothstep(-.25,.85,dot(n,sun));
 vec3 light=mix(vec3(.46,.47,.60),vec3(.70,.76,.80),n.y*.5+.5)+vec3(.52,.45,.32)*l;
 float glow=step(.985,vC.r)*step(vC.b,.8);
 vec3 c=vC*light*cloud(vW.xz)*tint;
 c=mix(c,vC*1.08,glow*(.35+.65*night));
 gl_FragColor=vec4(c*outside(vW.xz),1.);
}`;

const groundVertex = `precision highp float;
attribute vec3 position; attribute vec2 uv; uniform mat4 world; uniform mat4 viewProjection;
varying vec2 vUV; varying vec3 vW;
void main(){vec4 w=world*vec4(position,1.);vUV=uv;vW=w.xyz;gl_Position=viewProjection*w;}`;
const groundFragment =
  common +
  `varying vec2 vUV; varying vec3 vW; uniform sampler2D map;
void main(){
 // O loader glTF entrega a textura linearizada; o restante do mundo é pintado em espaço de tela.
 vec3 c=pow(texture2D(map,vUV).rgb,vec3(.4545));
 float g=vnoise(vW.xz*7.); c*=.955+.09*g;
 gl_FragColor=vec4(c*cloud(vW.xz)*tint*outside(vW.xz),1.);}`;

const liquidVertex = `precision highp float;
attribute vec3 position; attribute vec4 color; uniform mat4 world; uniform mat4 viewProjection;
varying vec3 vW; varying float vD;
void main(){vec4 w=world*vec4(position,1.);vW=w.xyz;vD=color.r;gl_Position=viewProjection*w;}`;
const waterFragment =
  common +
  `varying vec3 vW; varying float vD; uniform vec3 shallow; uniform vec3 deep;
void main(){
 vec2 p=vW.xz; vec2 flow=vec2(time*.22,time*.06);
 float a=vnoise(p*.9+flow),b=vnoise(p*2.1-flow*1.4+a);
 vec3 c=mix(shallow,deep,smoothstep(.12,.95,vD+(a-.5)*.22));
 c*=.94+.12*b;
 // Cristas finas e reflexos curtos, sem mover o nível da água.
 float crest=smoothstep(.055,.0,abs(vnoise(p*vec2(.75,1.5)+flow*1.7)-.5))*smoothstep(.45,.75,vnoise(p*.35-flow));
 c=mix(c,vec3(.86,.95,.93),crest*.34*smoothstep(.2,.6,vD));
 float edge=vD+(b-.5)*.20+sin(time*1.1+a*6.)*.035;
 float foam=smoothstep(.26,.12,edge)+smoothstep(.05,.0,abs(edge-.38))*.45*step(.45,a);
 c=mix(c,vec3(.93,.97,.93),clamp(foam,0.,1.)*.78);
 gl_FragColor=vec4(c*cloud(p)*tint*outside(p),1.);
}`;
const lavaFragment =
  common +
  `varying vec3 vW; varying float vD;
void main(){
 vec2 p=vW.xz; float t=time*.10;
 float a=vnoise(p*.30+vec2(t,t*.4)),b=vnoise(p*.85-vec2(t*1.2,0.)+a*1.4),c1=vnoise(p*2.6+a*2.);
 float h=a*.55+b*.36+c1*.09;
 vec3 c=mix(vec3(.99,.72,.26),vec3(.93,.42,.12),smoothstep(.28,.46,h));
 c=mix(c,vec3(.70,.22,.09),smoothstep(.50,.62,h)); c=mix(c,vec3(.33,.12,.11),smoothstep(.64,.76,h));
 c=mix(c,vec3(1.,.86,.42),smoothstep(.30,.08,vD+(b-.5)*.2)*.75);
 gl_FragColor=vec4(c*outside(p),1.);
}`;

const spriteVertex = `precision highp float;
attribute vec3 position; attribute vec2 uv; uniform mat4 worldViewProjection; varying vec2 vUV;
void main(){vUV=uv;gl_Position=worldViewProjection*vec4(position,1.);}`;
const spriteFragment = `precision highp float;
varying vec2 vUV; uniform sampler2D map; uniform vec4 rect; uniform vec2 texel; uniform vec3 tint;
uniform vec4 flash; uniform float dissolve;
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){
 // Meio texel de margem: o quadro vizinho do atlas nunca vaza.
 vec2 uv=rect.xy+clamp(vUV*rect.zw,texel*.5,rect.zw-texel*.5);
 vec4 c=texture2D(map,uv); if(c.a<.5) discard;
 if(dissolve>0.&&hash(floor(uv/texel))<dissolve) discard;
 gl_FragColor=vec4(mix(c.rgb*tint,flash.rgb,flash.a),1.);
}`;

/** Um lote para todos os efeitos: quadros voltados à câmera ou deitados no chão, forma decidida no fragmento. */
const fxVertex = `precision highp float;
attribute vec3 position; attribute vec4 color; attribute vec2 uv; attribute vec4 fxA; attribute vec4 fxB;
uniform mat4 viewProjection; uniform vec3 right; uniform vec3 up; uniform vec3 toward;
varying vec2 vUV; varying vec4 vC; varying vec4 vB;
void main(){
 float c=cos(fxA.z),s=sin(fxA.z); vec2 q=vec2(uv.x*c-uv.y*s,uv.x*s+uv.y*c); vec2 e=uv*fxA.xy;
 vec2 r=vec2(e.x*c-e.y*s,e.x*s+e.y*c);
 vec3 p=position+(fxA.w>.5?vec3(r.x,0.,r.y):right*r.x+up*r.y)+toward*(fxA.w>.5?.42:1.3);
 vUV=uv;vC=color;vB=fxB;gl_Position=viewProjection*vec4(p,1.);
}`;
const fxFragment = `precision highp float;
varying vec2 vUV; varying vec4 vC; varying vec4 vB; uniform float time;
void main(){
 vec2 p=vUV; float r=length(p),a=0.; vec3 c=vC.rgb; float k=vB.x,m=vB.y;
 if(k<.5){a=smoothstep(1.,.0,r);a*=a;}
 else if(k<1.5){float w=.62*(1.-p.y*p.y);a=step(abs(p.x),w)*step(abs(p.y),1.);c=mix(c,vec3(1.,1.,.8),step(abs(p.x),.10)*.6);}
 else if(k<2.5){a=smoothstep(1.,.1,abs(p.x)/(.35+.65*(.5+.5*p.y)))*smoothstep(1.,.3,abs(p.y));}
 else if(k<3.5){a=smoothstep(m,m*.35,abs(r-(1.-m)));}
 else if(k<4.5){float d=length(p-vec2(0.,-.42));a=smoothstep(1.,.96,r)*smoothstep(.86,1.02,d)*smoothstep(-.35,.25,p.y);c=mix(c,vec3(1.),smoothstep(.96,1.25,d)*.6);}
 else if(k<5.5){float e=smoothstep(1.,.985,r);a=e*(.16+.30*step(r,m))+smoothstep(.045,.0,abs(r-.965))*.95;
  float an=atan(p.y,p.x);a+=e*step(.86,r)*step(.5,fract(an*2.5465+time*.6))*.25;}
 else if(k<6.5){float an=atan(p.y,p.x);float st=mix(.30,1.,pow(abs(cos(an*2.)),6.));a=smoothstep(st,st*.45,r);c=mix(vec3(1.),c,smoothstep(.0,.6,r));}
 else if(k<7.5){float n=sin(p.x*5.+m*9.)*sin(p.y*5.-m*7.)*.14;a=smoothstep(.98,.72,r+n);c*=.82+.3*smoothstep(.6,-.8,p.y);}
 else if(k<8.5){float an=atan(p.y,p.x);float g=step(.34,abs(fract(an*.6366+.125)-.5)*2.);a=smoothstep(.12,.05,abs(r-.86))*mix(.45,1.,g);}
 else if(k<9.5){float an=atan(p.y,p.x);float t=time*.25*m;
  a=smoothstep(.028,.010,abs(r-.95))+smoothstep(.022,.008,abs(r-.58))*.9;
  float seg=fract((an+t)*1.9099);a+=smoothstep(.98,.97,r)*step(.64,r)*step(r,.88)*step(seg,.55)*smoothstep(.05,.02,abs(fract(r*8.)-.5)-.30)*.75;
  a+=smoothstep(1.,.2,r)*.22*m; float w=fract(time*.35); a+=smoothstep(.06,.0,abs(r-w))*.6*m*(1.-w);}
 else if(k<10.5){vec2 b=abs(p);float f=step(max(b.x,b.y),1.);float inb=step(b.x,.965)*step(b.y,.62);float x=p.x*.5+.5;
  a=f*.85;c=mix(vec3(.10,.10,.12),x<m?vC.rgb:mix(vec3(.26,.24,.26),vec3(1.),step(x,vB.z)*.8),inb);if(vB.w>.5&&abs(x-.70)<.012)c=vec3(1.,.93,.7);}
 else if(k<11.5){a=smoothstep(1.,.0,abs(p.x))*smoothstep(-1.,-.7,p.y)*smoothstep(1.,-.4,p.y);a*=.75+.25*sin(p.x*14.+time*5.);}
 else {vec2 b=abs(p);float d=p.y>0.?b.x+p.y*.0:b.x;float tri=step(b.x,(p.y+1.)*.5)*step(-1.,p.y);a=tri;c=mix(vec3(.12,.10,.08),c,step(b.x+.16,(p.y+.82)*.5)*step(p.y,.82));}
 a*=vC.a; if(a<.004) discard;
 float add=k>9.5&&k<10.5?0.:k>6.5&&k<7.5?0.:k>.5&&k<1.5?0.:k>11.5?0.:vB.z;
 gl_FragColor=vec4(c*a,a*(1.-add));
}`;

/** Folhas, pólen, brasas ou chuva: animadas no vértice, em volta do foco da câmera. */
const driftVertex = `precision highp float;
attribute vec3 position; attribute vec2 uv; uniform mat4 viewProjection; uniform vec3 right; uniform vec3 up;
uniform vec3 center; uniform float time; uniform vec4 motion; uniform vec2 size;
varying vec2 vUV; varying float vA;
void main(){
 vec3 box=vec3(44.,9.,46.);
 vec3 s=position+vec3(motion.x*time+sin(time*.7+position.z)*motion.w,motion.y*time,motion.z*time+cos(time*.5+position.x)*motion.w);
 vec3 p=center+mod(s-center,box)-box*.5; p.y=mod(s.y,box.y);
 float a=time*(.6+fract(position.x)*1.4)*step(.01,motion.w)+position.x; float c=cos(a),n=sin(a); vec2 q=uv*size;
 if(motion.w>.01) q=vec2(q.x*c-q.y*n,q.x*n+q.y*c);
 vA=smoothstep(0.,1.2,p.y)*smoothstep(9.,6.5,p.y); vUV=uv;
 gl_Position=viewProjection*vec4(p+right*q.x+up*q.y,1.);
}`;
const driftFragment = `precision highp float;
varying vec2 vUV; varying float vA; uniform vec4 color; uniform float shape;
void main(){float a=shape<.5?smoothstep(1.,.1,length(vUV)):shape<1.5?step(abs(vUV.x),.6*(1.-vUV.y*vUV.y)):smoothstep(1.,.2,abs(vUV.x));
 a*=color.a*vA; if(a<.01) discard; gl_FragColor=vec4(color.rgb*a,a*(shape<.5?.35:1.));}`;

const make = (
  scene: Scene,
  name: string,
  vertexSource: string,
  fragmentSource: string,
  attributes: string[],
  uniforms: string[],
  samplers: string[] = [],
  blend = false,
) => {
  const m = new ShaderMaterial(
    name,
    scene,
    { vertexSource, fragmentSource },
    { attributes, uniforms, samplers, needAlphaBlending: blend },
  );
  m.backFaceCulling = false;
  if (blend) {
    m.alphaMode = Constants.ALPHA_PREMULTIPLIED;
    m.disableDepthWrite = true;
  }
  return m;
};
const shared = ["world", "viewProjection", "time", "tint", "bounds"];

export const propsMaterial = (s: Scene) =>
  make(s, "props", propsVertex, propsFragment, ["position", "normal", "color"], [
    ...shared, "wind", "sun", "focus", "halfView", "night",
  ]);
export const groundMaterial = (s: Scene) =>
  make(s, "ground", groundVertex, groundFragment, ["position", "uv"], shared, ["map"]);
export const liquidMaterial = (s: Scene, lava: boolean) =>
  make(s, "liquid", liquidVertex, lava ? lavaFragment : waterFragment, ["position", "color"], [
    ...shared, "shallow", "deep",
  ]);
export const spriteMaterial = (s: Scene, id: string) =>
  make(s, "sprite-" + id, spriteVertex, spriteFragment, ["position", "uv"], [
    "worldViewProjection", "rect", "texel", "tint", "flash", "dissolve",
  ], ["map"]);
export const fxMaterial = (s: Scene) =>
  make(s, "fx", fxVertex, fxFragment, ["position", "color", "uv", "fxA", "fxB"], [
    "viewProjection", "right", "up", "toward", "time",
  ], [], true);
export const driftMaterial = (s: Scene, name: string) =>
  make(s, name, driftVertex, driftFragment, ["position", "uv"], [
    "viewProjection", "right", "up", "center", "time", "motion", "size", "color", "shape",
  ], [], true);
