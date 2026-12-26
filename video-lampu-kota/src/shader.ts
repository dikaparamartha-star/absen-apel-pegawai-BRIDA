export const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

// Koordinat foto: (0,0) kiri atas, (1,1) kanan bawah.
export const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uBase, uLights, uGlow, uData;
uniform vec2 uCrop;      // ukuran jendela kamera di foto
uniform vec2 uCenter;    // pusat jendela kamera
uniform float uDolly;    // jarak kamera maju
uniform float uTime;     // detik
uniform float uLit;      // 0..1 gelombang lampu menyala
uniform float uFlash;    // kekuatan kilat
uniform vec2 uFlashPos;
uniform float uFade;

const float HORIZON = .522;
const vec2 VP = vec2(.56, HORIZON);  // titik hilang

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }

// Kendaraan pada satu ruas jalan: putih di satu lajur, merah di lajur lain
vec3 cars(vec2 q, vec2 a, vec2 b, float s0, float px){
  vec2 asp=vec2(4./3.,1.); vec2 pa=(q-a)*asp, ba=(b-a)*asp;
  float L=length(ba); vec2 d=ba/L; float s=dot(pa,d);
  if(s<0.||s>L) return vec3(0);
  float n=dot(pa,vec2(-d.y,d.x));
  float persp=clamp((q.y-HORIZON)*5.,.25,1.2);
  float w=max(.0011*persp,px*.8);
  vec3 c=vec3(0);
  for(int k=0;k<2;k++){
    float dir=k==0?1.:-1.;
    float lane=n-dir*.0019*persp;
    float x=(s0+s)*26.-dir*uTime*.62;
    float id=floor(x), f=fract(x)-(.3+.4*hash(vec2(id,float(k)+3.)));
    float on=step(.3,hash(vec2(id,float(k)+9.)));
    float len=f*dir>0.?.035:.15;             // ekor cahaya di belakang
    float g=exp(-f*f/(len*len))*exp(-lane*lane/(w*w))*on;
    c+=g*(k==0?vec3(1.,.93,.78):vec3(1.,.2,.09));
  }
  return c;
}

void main(){
  vec2 q=uCenter+(vUv-.5)*uCrop;
  float px=uCrop.y/1080.;
  vec2 r=q-VP;
  float ground=smoothstep(-.004,.004,r.y);

  // Tanah = bidang datar yang dilewati kamera; awan = langit-langit di atasnya
  vec2 g=VP+r/(1.+uDolly*max(r.y,0.)*2.6);
  float up=max(-r.y,0.);
  float t=uTime;
  vec2 warp=vec2(fbm(q*5.+vec2(t*.10,0.)),fbm(q*5.+vec2(4.,t*.09)))-.47;
  vec2 c=VP+r/(1.+t*.052*up)+vec2(-t*.0085,0.)*up/.52+warp*.05*smoothstep(0.,.25,up)*(t/12.);
  vec2 uv=mix(c,g,ground);

  float wave=smoothstep(.15,1.,uLit);

  // Langit: dingin sebelum lampu menyala, lalu memantulkan cahaya kota
  vec3 sky=texture(uBase,c).rgb;
  float lum=dot(sky,vec3(.3,.59,.11));
  vec3 night=mix(vec3(lum),sky,.35)*vec3(.5,.66,1.)*.55;
  float under=exp(-up*4.5);
  vec3 lit=(sky-.10)*1.22+.075;
  lit*=mix(vec3(.86,.9,1.06),vec3(1.12,1.02,.9),under);
  sky=mix(night,lit,wave);

  // Kilat di dalam awan
  vec2 fd=(c-uFlashPos)*vec2(1.,1.7);
  float cloud=smoothstep(.12,.55,lum)*.8+.2;
  float fl=uFlash*exp(-dot(fd,fd)*26.)*cloud*(.45+1.1*fbm(c*9.+uFlashPos*20.));
  sky+=fl*vec3(.72,.78,1.);

  // Daratan
  vec3 land=texture(uBase,g).rgb;
  land*=mix(vec3(.22,.29,.42),vec3(.62,.62,.66),wave);
  land+=uFlash*.035*vec3(.7,.8,1.)*exp(-max(r.y,0.)*5.);
  // Pergantian warna dibuat lebar supaya cakrawala tampak berkabut, bukan garis
  vec3 col=mix(sky,land,smoothstep(-.022,.05,r.y));

  // Lampu: tiap lampu punya waktu nyala dan kelip sendiri
  vec2 dt=texture(uData,g).rg;
  float front=uLit*1.25-dt.r;
  float on=smoothstep(0.,.03,front);
  float pop=1.+1.6*exp(-max(front,0.)*18.)*on;
  float far=1.-smoothstep(0.,.2,r.y);
  float tw=1.+(.16+.3*far)*sin(t*(3.+dt.g*5.)+dt.g*40.);
  vec3 l=texture(uLights,g).rgb;
  float gm=smoothstep(-.02,.0,r.y);
  col+=l*on*pop*tw*1.12*ground;

  // Bloom memakai gelombang yang lebih halus supaya tidak berpetak
  float dg=clamp(length((g-vec2(.83,.735))*vec2(1.,1.6))*1.1,0.,1.);
  float gl=smoothstep(0.,.3,uLit*1.3-dg);
  col+=texture(uGlow,g).rgb*gl*.36*gm;

  // Lalu lintas di jalan utama
  float road=smoothstep(.55,.9,uLit);
  if(road>0.&&r.y>0.){
    vec3 k=cars(g,vec2(.352,.617),vec2(.500,.660),0.,px)
          +cars(g,vec2(.500,.660),vec2(.620,.690),.20,px)
          +cars(g,vec2(.620,.690),vec2(.755,.728),.363,px)
          +cars(g,vec2(.755,.728),vec2(.850,.757),.547,px)
          +cars(g,vec2(.850,.757),vec2(.985,.803),.677,px);
    col+=k*road*.95;
  }

  // Kabut tipis di cakrawala
  float hz=exp(-pow((r.y-.008)/.03,2.))*(.6+.6*fbm(vec2(q.x*7.+t*.12,q.y*20.)));
  col+=hz*mix(vec3(.02,.03,.05),vec3(.115,.1,.08),wave);

  // Gradasi akhir
  vec2 e=vUv-.5;
  col*=1.-.75*dot(e,e);
  col=mix(col,1.-exp(-col*1.35),.55);
  col+=(hash(gl_FragCoord.xy+fract(t*7.13)*311.)-.5)*.022;
  o=vec4(clamp(col*uFade,0.,1.),1.);
}`;
