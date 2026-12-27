// Pemandangan siang -> malam. Setiap frame hanya bergantung pada waktu t (detik).
(() => {
  const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;

  const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform vec2 uGelombang;
uniform sampler2D uDay,uBase,uLights,uGlow,uData;
uniform vec2 uCrop,uCenter;
uniform float uDolly,uTime,uCloud,uLit,uDaya,uPop,uFront;
const float HORIZON=.522;
const vec2 VP=vec2(.56,HORIZON);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
// Acak berbasis bilangan bulat: tidak membentuk pola garis
float acak(ivec2 p,int f){uvec3 v=uvec3(p+4096,f+7);v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;return float(v.x>>8u)/16777216.;}
float butir(vec2 p,int f){ivec2 i=ivec2(floor(p));vec2 u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(acak(i,f),acak(i+ivec2(1,0),f),u.x),mix(acak(i+ivec2(0,1),f),acak(i+ivec2(1,1),f),u.x),u.y);}
vec3 cars(vec2 q,vec2 a,vec2 b,float s0,float px){
  vec2 asp=vec2(4./3.,1.),pa=(q-a)*asp,ba=(b-a)*asp;
  float L=length(ba);vec2 d=ba/L;float s=dot(pa,d);
  if(s<0.||s>L)return vec3(0);
  float n=dot(pa,vec2(-d.y,d.x)),persp=clamp((q.y-HORIZON)*5.,.25,1.2),w=max(.0011*persp,px*.8);
  vec3 c=vec3(0);
  for(int k=0;k<2;k++){
    float dir=k==0?1.:-1.,lane=n-dir*.0019*persp,x=(s0+s)*26.-dir*uTime*.62;
    float id=floor(x),f=fract(x)-(.3+.4*hash(vec2(id,float(k)+3.)));
    float on=step(.3,hash(vec2(id,float(k)+9.))),len=f*dir>0.?.035:.15;
    c+=exp(-f*f/(len*len))*exp(-lane*lane/(w*w))*on*(k==0?vec3(1.,.93,.78):vec3(1.,.2,.09));
  }
  return c;
}
// Satu titik pemandangan. lv: 0 siang .. 1 malam. lit: 0..1 gelombang lampu.
vec3 pandang(vec2 q,float lv,float lit,float dolly,float px){
  vec2 r=q-VP;
  float ground=smoothstep(-.004,.004,r.y),down=max(r.y,0.),up=max(-r.y,0.),t=uTime;
  vec2 g=VP+r/(1.+dolly*down*2.6);
  vec2 c=VP+r/(1.+uCloud*.05*up+dolly*.35*up)+vec2(-uCloud*.0085,0.)*up/.52;
  float gm=smoothstep(-.022,.05,r.y);
  vec3 col=vec3(0.),night=vec3(0.);
  if(lv<.999){
    vec3 d=mix(texture(uDay,c,-.5).rgb,texture(uDay,g).rgb,ground);
    float y=dot(d,vec3(.3,.59,.11));
    d=mix(vec3(y),d,1.1);
    col=d*d*(3.-2.*d)*.35+d*.65;                    // kontras film
    col*=mix(vec3(1.05,1.,.93),vec3(.93,1.,1.05),smoothstep(.2,.75,y));
  }
  if(lv>.001){
    vec3 s=texture(uBase,c).rgb;
    float lum=dot(s,vec3(.3,.59,.11)),under=exp(-up*4.5);
    vec3 nSky=((s-.10)*1.25+.06)*mix(vec3(.80,.85,1.04),vec3(1.16,.98,.86),under)*.86;
    // Bentuk rumah, sawah, dan pohon di gelap: detail asli dari foto siang di titik yang sama
    vec3 L=vec3(.3,.59,.11);
    float tegas=clamp(pow((dot(texture(uDay,g).rgb,L)+.03)/(dot(textureLod(uDay,g,5.).rgb,L)+.03),.9),.45,2.1);
    night=mix(nSky,texture(uBase,g).rgb*vec3(.66,.69,.75)*tegas,gm);
  }
  if(lv<=.001) return col;
  // Jam di antaranya: cahaya turun dulu, warnanya mendingin belakangan
  col=lv>=.999?night:exp(mix(log(max(col,.006)),log(max(night,.006)),lv))*mix(vec3(1.),vec3(.86,.98,1.16),sin(lv*3.1416)*.8);

  if(lit>0.){
    vec3 gelap=col;
    vec2 dt=texture(uData,g).rg;
    float front=lit*1.25-dt.r,on=smoothstep(0.,.025,front);
    float pop=1.+uPop*exp(-max(front,0.)*11.)*on,far=1.-smoothstep(0.,.2,r.y);
    float tw=1.+(.1+.3*far)*sin(t*(3.+dt.g*5.)+dt.g*40.);
    pop+=uGelombang.y*exp(-pow((dt.r-uGelombang.x)/.13,2.));   // riak cahaya di tiap kick
    vec3 l=texture(uLights,g,-.6).rgb;
    col+=l*on*pop*tw*1.15*ground;
    float dg=clamp(length((g-vec2(.83,.735))*vec2(1.,1.6))*1.1,0.,1.);
    float w=lit*1.3-dg;
    // Halasi: pinggiran kemerahan seperti lampu di film analog
    vec3 gl=texture(uGlow,g).rgb;
    col+=gl*vec3(.24,.17,.12)*smoothstep(0.,.3,w)*(1.+uPop*.9*exp(-max(w,0.)*7.))*smoothstep(-.02,0.,r.y);
    if(lit>.7&&r.y>0.)
      col+=.95*smoothstep(.7,.95,lit)*(cars(g,vec2(.352,.617),vec2(.500,.660),0.,px)+cars(g,vec2(.500,.660),vec2(.620,.690),.20,px)
        +cars(g,vec2(.620,.690),vec2(.755,.728),.363,px)+cars(g,vec2(.755,.728),vec2(.850,.757),.547,px)+cars(g,vec2(.850,.757),vec2(.985,.803),.677,px));
    col+=exp(-pow((r.y-.008)/.03,2.))*vec3(.075,.068,.06)*lit*lv;
    col=gelap+(col-gelap)*uDaya;
  }
  return col;
}

const float LEBAR=1.25;                              // gradasi lebih lebar dari layar: tidak ada tepi
void main(){
  float px=uCrop.y/1920.;
  vec2 q=uCenter+(vUv-.5)*uCrop;
  // Malam mengalir dari kanan; awan membuat batasnya tidak lurus
  float awan=(noise(q*vec2(5.,7.)+uTime*.12)-.5)*.22;
  float lv=smoothstep(0.,1.,(uFront*(1.22+LEBAR)-.11-(1.-vUv.x)+awan)/LEBAR);
  float lit=uLit*smoothstep(.22,.62,lv);
  vec3 col=vec3(0.);
  int fr=int(uTime*30.+.5);
  col=pandang(q,lv,lit,uDolly,px);

  vec2 e=vUv-.5;
  col*=1.-.42*dot(e,e);
  col=mix(col,1.-exp(-col*1.35),.5*lv);
  col=col*.965+vec3(.012,.014,.018);                // hitam yang sedikit terangkat
  // Butiran film: gumpalan kecil, paling terlihat di nada tengah
  vec2 gp=mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/1.8+2000.;
  float y=dot(col,vec3(.3,.59,.11));
  col+=(butir(gp,fr)+acak(ivec2(gl_FragCoord.xy),fr+999)*.6-.8)*.3*(.035+.06*smoothstep(0.,.35,y)*(1.-smoothstep(.55,1.,y)));
  o=vec4(clamp(col,0.,1.),1.);
}`;

  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const campur = (a, b, k) => a + (b - a) * k;

  // ---- Naskah waktu, diukur dari "Did I Stutter?" (126 bpm) ----
  const KICK = [0.08, 1.52, 2.46, 3.89, 5.32, 6.52, 7.70, 9.13, 10.09, 11.51, 12.94, 14.14, 15.33, 16.75, 17.71, 19.13, 20.56, 21.75, 22.95, 24.37, 25.32, 26.75, 28.18, 29.37];
  const CLAP = [8.66, 10.57, 12.47, 16.27, 18.18, 20.08, 21.99, 23.90, 27.71, 29.61];
  const BESAR = [7.70, 15.33, 26.75];                 // musik masuk penuh
  const dorong = (a, d, t) => 1 - Math.pow(1 - clamp01((t - a) / d), 3);
  const umur = (daftar, t) => { let u = 99; for (const k of daftar) if (t >= k) u = t - k; return u; };
  // Malam mengalir terus dan terdorong sedikit lebih jauh di tiap kick
  const depan = (t) => 0.6 * smooth(0.6, 8.4, t) + 0.08 * (dorong(1.52, 1.3, t) + dorong(2.46, 1.3, t) + dorong(3.89, 1.3, t) + dorong(5.32, 1.2, t) + dorong(7.70, 0.8, t));
  // Lampu menyala bergelombang di tiap kick, lengkap saat musik masuk penuh
  const nyala = (t) => 0.1 * dorong(2.46, 1.3, t) + 0.12 * dorong(3.89, 1.4, t) + 0.12 * dorong(5.32, 1.2, t) + 0.12 * dorong(6.52, 1.1, t) + 0.54 * dorong(7.70, 0.9, t);
  // Daya listrik kota: meredup saat musik teredam (13-15,3) dan berhenti (25,8-26,7)
  const daya = (t) => {
    const redup = 0.5 * smooth(12.6, 13.9, t) * (t < 15.33 ? 1 : 0) + 0.68 * smooth(25.75, 26.25, t) * (t < 26.75 ? 1 : 0);
    return (1 - redup) * (1 + (t < 7.7 ? 0.1 : 0.2) * Math.exp(-umur(KICK, t) * 5) + 0.1 * Math.exp(-umur(CLAP, t) * 7) + 0.55 * Math.exp(-umur(BESAR, t) * 3));
  };
  const halus = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };

  // Satu gerakan kamera tanpa potongan: jumlah beberapa ayunan halus yang bertumpuk,
  // sehingga posisi, kecepatan, dan percepatannya selalu menyambung
  const kamera = (t) => ({
    x: 0.40 + 0.265 * halus(-2, 10.5, t) + 0.045 * halus(8, 16.5, t) - 0.25 * halus(13.5, 27, t) + 0.05 * halus(23, 33, t)
      + 0.0008 * (Math.sin(t * 1.13) + 0.5 * Math.sin(t * 2.31 + 1)),
    y: 0.51 + 0.01 * halus(0, 9, t) + 0.03 * halus(9.5, 17, t) - 0.04 * halus(19, 31, t)
      + 0.0009 * (Math.sin(t * 0.97 + 2) + 0.5 * Math.sin(t * 2.63)),
    w: 0.385 + 0.007 * halus(0, 9, t) - 0.012 * halus(9, 17, t) + 0.03 * halus(18.5, 31, t),
    dolly: 0.1 * halus(3.5, 12, t) + 0.08 * halus(8, 34, t),
  });


  // Titik x (px) tempat tulisan berganti dari tinta gelap ke terang
  window.batasTulisan = (t) => (1 - (depan(t) * 2.47 - 0.11 - 1.25 * 0.36)) * 1080;

  window.buatPemandangan = async (canvas) => {
    const nama = [["uDay", "siang.jpg"], ["uBase", "dasar.jpg"], ["uLights", "lampu.png"], ["uGlow", "glow.jpg"], ["uData", "data.png"]];
    const gambar = await Promise.all(nama.map(async ([, f]) => { const i = new Image(); i.src = "assets/" + f; await i.decode(); return i; }));
    const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true, alpha: false });
    if (!gl) throw new Error("WebGL2 tidak tersedia");
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(prog, s);
    }
    gl.linkProgram(prog); gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    nama.forEach(([n], i) => {
      const f = n === "uData" ? gl.NEAREST : gl.LINEAR;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gambar[i]);
      if (n !== "uData") gl.generateMipmap(gl.TEXTURE_2D);
      for (const [p, v] of [["MIN_FILTER", n === "uData" ? f : gl.LINEAR_MIPMAP_LINEAR], ["MAG_FILTER", f], ["WRAP_S", gl.MIRRORED_REPEAT], ["WRAP_T", gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + p], v);
      gl.uniform1i(gl.getUniformLocation(prog, n), i);
    });
    const L = {}, u = (n) => (L[n] ??= gl.getUniformLocation(prog, n));
    return (t) => {
      const detik = t;
      t += 0.02;                                        // cahaya tidak boleh terlambat dari bunyinya
      const k = kamera(detik), uk = umur(KICK, t), ub = umur(BESAR, t);
      k.w *= 1 - 0.014 * Math.exp(-ub * 2.6) * (1 - Math.exp(-ub * 30));
      const rasio = ((2212 / 1659) * canvas.height) / canvas.width;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("uCrop"), k.w, k.w * rasio);
      gl.uniform2f(u("uCenter"), k.x, k.y);
      gl.uniform1f(u("uDolly"), k.dolly);
      gl.uniform1f(u("uFront"), depan(t));
      gl.uniform1f(u("uLit"), nyala(t));
      gl.uniform1f(u("uDaya"), daya(t));
      gl.uniform2f(u("uGelombang"), uk * 1.35 - 0.1, t < 7.7 ? 0 : 0.95 * (1 - smooth(0.35, 0.93, uk)));
      gl.uniform1f(u("uPop"), 2.2 * (1 - smooth(7.8, 9.4, t)));
      gl.uniform1f(u("uCloud"), detik * 0.25 + 3 * smooth(1, 9, t));
      gl.uniform1f(u("uTime"), detik);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();
    };
  };
})();
