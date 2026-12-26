// Pemandangan siang -> malam. Setiap frame hanya bergantung pada waktu t (detik).
(() => {
  const VERT = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv=vec2(p.x*.5+.5,.5-p.y*.5); gl_Position=vec4(p,0.,1.); }`;

  const FRAG = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 o;
uniform sampler2D uDay,uBase,uLights,uGlow,uData;
uniform vec2 uCrop,uCenter,uFlashPos;
uniform float uDolly,uDollyV,uTime,uCloud,uLit,uFlash,uSky,uPop,uSlice;
uniform float uEdge[9],uLv[9],uOff[9],uOffV[9];
uniform vec2 uVel;
uniform int uN;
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
    vec3 d=mix(texture(uDay,c).rgb,texture(uDay,g).rgb,ground);
    float y=dot(d,vec3(.3,.59,.11));
    d=mix(vec3(y),d,1.1);
    col=d*d*(3.-2.*d)*.35+d*.65;                    // kontras film
    col*=mix(vec3(1.05,1.,.93),vec3(.93,1.,1.05),smoothstep(.2,.75,y));
  }
  if(lv>.001){
    vec3 s=texture(uBase,c).rgb;
    float lum=dot(s,vec3(.3,.59,.11)),under=exp(-up*4.5);
    vec3 nSky=((s-.10)*1.25+.06)*mix(vec3(.80,.85,1.04),vec3(1.16,.98,.86),under)*.86;
    night=mix(nSky,texture(uBase,g).rgb*vec3(.56,.6,.66),gm);
    vec2 fd=(c-uFlashPos)*vec2(1.,1.7);
    night+=(1.-gm)*uFlash*exp(-dot(fd,fd)*30.)*(smoothstep(.12,.55,lum)*.8+.2)*(.45+1.1*fbm(c*9.))*vec3(.72,.8,1.);
    night*=uSky;
  }
  if(lv<=.001) return col;
  // Jam di antaranya: cahaya turun dulu, warnanya mendingin belakangan
  col=lv>=.999?night:exp(mix(log(max(col,.006)),log(max(night,.006)),lv))*mix(vec3(1.),vec3(.86,.98,1.16),sin(lv*3.1416)*.8);

  if(lit>0.){
    vec2 dt=texture(uData,g).rg;
    float front=lit*1.25-dt.r,on=smoothstep(0.,.025,front);
    float pop=1.+uPop*exp(-max(front,0.)*11.)*on,far=1.-smoothstep(0.,.2,r.y);
    float tw=1.+(.1+.3*far)*sin(t*(3.+dt.g*5.)+dt.g*40.);
    vec3 l=texture(uLights,g).rgb;
    col+=l*on*pop*tw*1.15*ground;
    float dg=clamp(length((g-vec2(.83,.735))*vec2(1.,1.6))*1.1,0.,1.);
    float w=lit*1.3-dg;
    // Halasi: pinggiran kemerahan seperti lampu di film analog
    vec3 gl=texture(uGlow,g).rgb;
    col+=gl*vec3(.42,.29,.20)*smoothstep(0.,.3,w)*(1.+uPop*.9*exp(-max(w,0.)*7.))*smoothstep(-.02,0.,r.y);
    if(lit>.7&&r.y>0.)
      col+=.95*smoothstep(.7,.95,lit)*(cars(g,vec2(.352,.617),vec2(.500,.660),0.,px)+cars(g,vec2(.500,.660),vec2(.620,.690),.20,px)
        +cars(g,vec2(.620,.690),vec2(.755,.728),.363,px)+cars(g,vec2(.755,.728),vec2(.850,.757),.547,px)+cars(g,vec2(.850,.757),vec2(.985,.803),.677,px));
    col+=exp(-pow((r.y-.008)/.03,2.))*vec3(.075,.068,.06)*lit*lv;
  }
  return col;
}

void main(){
  int i=0; for(int j=1;j<9;j++) if(vUv.x>=uEdge[j]) i=j;
  float lv=uLv[i],px=uCrop.y/1920.;
  float lit=lv*uLit;
  if(uSlice>.5) lit=smoothstep(.42,.85,lv);
  vec2 q=uCenter+(vUv-.5)*uCrop+vec2(0.,uOff[i]);
  vec3 col=vec3(0.);
  // Motion blur sungguhan: beberapa cuplikan selama rana terbuka
  int fr=int(uTime*30.+.5);
  float jit=acak(ivec2(gl_FragCoord.xy),fr);
  for(int k=0;k<uN;k++){
    float s=uN==1?0.:(float(k)+jit)/float(uN)-.5;
    vec2 m=uVel*s; m.y+=uOffV[i]*s;
    col+=pandang(q+m,lv,lit,uDolly+uDollyV*s,px);
  }
  col/=float(uN);

  vec2 e=vUv-.5;
  col*=1.-.42*dot(e,e);
  col=mix(col,1.-exp(-col*1.35),.5*lv);
  col=col*.965+vec3(.012,.014,.018);                // hitam yang sedikit terangkat
  // Butiran film: gumpalan kecil, paling terlihat di nada tengah
  vec2 gp=mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/1.8+2000.;
  float y=dot(col,vec3(.3,.59,.11));
  col+=(butir(gp,fr)+acak(ivec2(gl_FragCoord.xy),fr+999)*.6-.8)*.75*(.035+.06*smoothstep(0.,.35,y)*(1.-smoothstep(.55,1.,y)));
  o=vec4(clamp(col,0.,1.),1.);
}`;

  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const keluar = (a, b, t, p = 3) => 1 - Math.pow(1 - clamp01((t - a) / (b - a)), p);
  const campur = (a, b, k) => a + (b - a) * k;

  // ---- Naskah waktu (100 bpm: satu ketukan 0,6 dtk) ----
  const IRIS = 4.2, BANTING = 8.4, PADAM = 9.6, NYALA = 10.8, POTONG = 16.8, AKHIR = 21.6;
  // Lebar irisan sengaja tidak sama
  const TEPI = [0, 0.105, 0.235, 0.33, 0.462, 0.56, 0.688, 0.79, 0.905];
  const datang = (i) => IRIS + (8 - i) * 0.3;
  const habis = (i) => BANTING + (8 - i) * 0.15;

  // Tingkat malam per irisan, dan selip vertikal saat irisan mendarat
  const irisan = (t) => TEPI.map((_, i) => {
    if (t < IRIS) return { lv: 0, off: 0 };
    if (t >= PADAM) return { lv: 1, off: 0 };
    const target = 0.04 + 0.96 * Math.pow(i / 8, 0.9);
    let lv = 0, off = 0;
    if (t >= datang(i)) { lv = target; off = 0.085 * (i % 2 ? 1 : -1) * Math.exp(-(t - datang(i)) * 17); }
    if (t >= habis(i)) { lv = 1; off = 0.06 * (i % 2 ? -1 : 1) * Math.exp(-(t - habis(i)) * 17); }
    return { lv, off };
  });

  // Potongan cepat: framing sama, siang lalu malam. [x, y, lebar]
  const DEKAT = [[0.70, 0.70, 0.24], [0.30, 0.67, 0.25], [0.52, 0.56, 0.23], [0.80, 0.735, 0.22]];

  const kamera = (t) => {
    let x, y, w, dolly = 0;
    if (t < NYALA) {
      x = campur(0.40, 0.55, smooth(-3, NYALA + 1, t)); y = 0.51; w = campur(0.385, 0.40, smooth(0, NYALA, t));
    } else if (t < POTONG) {
      const k = keluar(NYALA, NYALA + 2.6, t, 4);
      x = campur(0.63, 0.66, k) + 0.006 * (t - NYALA);
      y = campur(0.505, 0.52, k); w = campur(0.41, 0.385, k);
      dolly = 0.62 * k + 0.012 * (t - NYALA);
    } else if (t < AKHIR) {
      const i = Math.min(3, Math.floor((t - POTONG + 1e-6) / 1.2)), u = (t - POTONG - i * 1.2) / 1.2;
      [x, y, w] = DEKAT[i];
      w *= 1 - 0.05 * u; x += (i % 2 ? -0.008 : 0.008) * u;
    } else {
      const u = (t - AKHIR) / (30 - AKHIR), k = keluar(AKHIR, AKHIR + 1.1, t, 4);
      x = campur(0.50, 0.56, u); y = campur(0.515, 0.505, u); w = campur(0.36, 0.41, 0.7 * k + 0.3 * u);
      dolly = campur(0.3, 0.12, k) + 0.1 * u;
    }
    // Kamera di tangan: beberapa ayunan lambat yang tidak kelipatan satu sama lain
    const s = t >= POTONG && t < AKHIR ? 0.6 : 1;
    x += s * 0.0011 * (Math.sin(t * 1.93) + 0.6 * Math.sin(t * 3.71 + 1) + 0.25 * Math.sin(t * 8.3));
    y += s * 0.0013 * (Math.sin(t * 1.57 + 2) + 0.55 * Math.sin(t * 4.13) + 0.25 * Math.sin(t * 9.1 + 1));
    // Hentakan saat lampu menyala dan di tiap potongan
    const hentak = (t0, a) => t < t0 ? 0 : a * Math.exp(-(t - t0) * 6) * Math.sin((t - t0) * 42);
    y += hentak(NYALA, 0.011) + hentak(AKHIR, 0.005);
    return { x, y, w, dolly };
  };

  const KILAT = [{ t: 14.7, a: 0.4, x: 0.6, y: 0.44 }, { t: 25.9, a: 0.5, x: 0.45, y: 0.45 }];
  const kilat = (d) => d < 0 || d > 1.3 ? 0 : d < 0.14 ? d / 0.14 : d < 0.34 ? 1 - 0.55 * (d - 0.14) / 0.2 : d < 0.5 ? 0.45 + 0.2 * (d - 0.34) / 0.16 : 0.65 * (1.3 - d) / 0.8;

  // Bagian layar (px) yang sudah gelap, dipakai untuk warna tulisan
  window.jalurGelap = (t) => {
    const s = irisan(t); let d = "";
    s.forEach(({ lv }, i) => { if (lv > 0.4) d += `M${Math.round(TEPI[i] * 1080)} 0H${Math.round((TEPI[i + 1] ?? 1) * 1080)}V1920H${Math.round(TEPI[i] * 1080)}Z`; });
    return d || "M0 0Z";
  };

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
      for (const [p, v] of [["MIN_FILTER", f], ["MAG_FILTER", f], ["WRAP_S", gl.MIRRORED_REPEAT], ["WRAP_T", gl.MIRRORED_REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + p], v);
      gl.uniform1i(gl.getUniformLocation(prog, n), i);
    });
    const L = {}, u = (n) => (L[n] ??= gl.getUniformLocation(prog, n));
    return (t) => {
      // Kecepatan diukur dari kamera itu sendiri selama rana 180 derajat
      const batas = [0, NYALA, POTONG, POTONG + 1.2, POTONG + 2.4, POTONG + 3.6, AKHIR, 31];
      const seg = batas.findLastIndex((b) => t >= b - 1e-6), h = 1 / 120;
      const t0 = Math.max(t - h, batas[seg]), t1 = Math.min(t + h, batas[seg + 1] - 1e-4);
      const k = kamera(t), a0 = kamera(t0), a1 = kamera(t1);
      const s = irisan(t), so = irisan(Math.max(0, t - h)), sn = irisan(t + h);
      const offV = s.map((v, i) => (Math.abs(v.off) > 0.002 ? (Math.abs(so[i].off) > 0 ? sn[i].off - so[i].off : v.off * 0.4) : 0));
      const dv = a1.dolly - a0.dolly, vx = a1.x - a0.x, vy = a1.y - a0.y;
      const gerak = Math.max(Math.abs(dv) * 0.5, Math.abs(vx), Math.abs(vy), ...offV.map(Math.abs));
      let lv = s.map((v) => v.lv), lit = 1, sky = 1, pop = 0;
      if (t >= PADAM && t < NYALA) { lit = 0; sky = 0.34; }
      else if (t >= NYALA && t < POTONG) { lit = 0.04 + 0.96 * keluar(NYALA, NYALA + 1.7, t, 1.7); sky = 0.34 + 0.66 * keluar(NYALA, NYALA + 1.5, t, 2); pop = 3.2 * (1 - smooth(NYALA + 1.2, NYALA + 2.4, t)); }
      else if (t >= POTONG && t < AKHIR) { const malam = (t - POTONG + 1e-6) % 1.2 >= 0.6; lv = lv.map(() => (malam ? 1 : 0)); }
      const a = KILAT.map((x) => x.a * kilat(t - x.t)), i = a[1] > a[0] ? 1 : 0;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("uCrop"), k.w, (k.w * (2212 / 1659) * canvas.height) / canvas.width);
      gl.uniform2f(u("uCenter"), k.x, k.y);
      gl.uniform2f(u("uVel"), vx, vy);
      gl.uniform1f(u("uDolly"), k.dolly);
      gl.uniform1f(u("uDollyV"), dv);
      gl.uniform1i(u("uN"), gerak > 0.0012 ? 10 : 1);
      gl.uniform1fv(u("uEdge"), TEPI);
      gl.uniform1fv(u("uLv"), lv);
      gl.uniform1fv(u("uOff"), s.map((v) => v.off));
      gl.uniform1fv(u("uOffV"), offV);
      gl.uniform1f(u("uSlice"), t >= IRIS && t < PADAM ? 1 : 0);
      gl.uniform1f(u("uTime"), t);
      gl.uniform1f(u("uCloud"), t * 0.3 + 2.2 * smooth(IRIS, PADAM, t));
      gl.uniform1f(u("uLit"), lit);
      gl.uniform1f(u("uSky"), sky);
      gl.uniform1f(u("uPop"), pop);
      gl.uniform1f(u("uFlash"), a[i]);
      gl.uniform2f(u("uFlashPos"), KILAT[i].x, KILAT[i].y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();
    };
  };
})();
