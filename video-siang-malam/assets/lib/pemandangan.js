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
uniform float uDolly,uTime,uCloud,uDusk,uLit,uFlash,uShade;
const float HORIZON=.522;
const vec2 VP=vec2(.56,HORIZON);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}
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
void main(){
  vec2 q=uCenter+(vUv-.5)*uCrop;
  float px=uCrop.y/1920.;
  vec2 r=q-VP;
  float ground=smoothstep(-.004,.004,r.y),down=max(r.y,0.),up=max(-r.y,0.),t=uTime;
  // Kamera maju di atas daratan; awan lewat di atasnya
  vec2 g=VP+r/(1.+uDolly*down*2.6);
  vec2 warp=vec2(fbm(q*5.+vec2(uCloud*.1,0.)),fbm(q*5.+vec2(4.,uCloud*.09)))-.47;
  vec2 c=VP+r/(1.+uCloud*.05*up)+vec2(-uCloud*.0085,0.)*up/.52+warp*.05*smoothstep(0.,.25,up)*(uCloud/12.);
  float gm=smoothstep(-.022,.05,r.y);

  // Malam datang dari timur (kanan) ke barat (kiri)
  float ragged=(fbm(q*3.+1.7)-.47)*.35;
  float k=smoothstep(0.,1.,(uDusk*1.75-(1.-q.x)*.75-ragged*sin(uDusk*3.1416)));

  // Siang, lalu redup
  vec3 dSky=texture(uDay,c).rgb,dLand=texture(uDay,g).rgb;
  vec3 day=mix(dSky,dLand,ground);
  day=mix(vec3(dot(day,vec3(.3,.59,.11))),day,1.12);
  // Malam
  vec3 s=texture(uBase,c).rgb;
  float lum=dot(s,vec3(.3,.59,.11)),under=exp(-up*4.5);
  vec3 nSky=((s-.10)*1.22+.075)*mix(vec3(.80,.86,1.06),vec3(1.12,1.02,.9),under)*.92;
  vec3 nLand=texture(uBase,g).rgb*vec3(.62,.62,.66);
  vec3 night=mix(nSky,nLand,gm);
  // Campur di ruang log supaya terasa seperti cahaya yang meredup
  vec3 col=exp(mix(log(max(day,.006)),log(max(night,.006)),k));

  // Senja: jingga di barat dekat cakrawala, biru di atas
  float dusk=smoothstep(.06,.42,uDusk)*(1.-smoothstep(.6,1.,uDusk));
  float west=exp(-pow((q.x-.12)/.42,2.))*exp(-up*5.)*(1.-.65*smoothstep(0.,.18,r.y));
  float edge=.55+.9*smoothstep(.35,.8,dot(dSky,vec3(.333)))*fbm(c*7.);
  col*=mix(vec3(1.),mix(vec3(.74,.84,1.14),vec3(1.38,.93,.62),clamp(west*1.35,0.,1.)),dusk);
  col+=dusk*west*edge*vec3(.30,.105,.02)*(1.-.5*gm);

  // Kilat jauh
  vec2 fd=(c-uFlashPos)*vec2(1.,1.7);
  col+=(1.-gm)*uFlash*exp(-dot(fd,fd)*30.)*(smoothstep(.12,.55,lum)*.8+.2)*(.45+1.1*fbm(c*9.+uFlashPos*20.))*vec3(.72,.78,1.);

  // Ruang tenang di langit untuk teks
  col*=1.-uShade*smoothstep(.62,.30,vUv.y)*smoothstep(-.02,.14,vUv.y)*.28;

  // Lampu kota
  vec2 dt=texture(uData,g).rg;
  float front=uLit*1.25-dt.r,on=smoothstep(0.,.03,front);
  float pop=1.+1.6*exp(-max(front,0.)*18.)*on,far=1.-smoothstep(0.,.2,r.y);
  float tw=1.+(.16+.3*far)*sin(t*(3.+dt.g*5.)+dt.g*40.);
  col+=texture(uLights,g).rgb*on*pop*tw*1.12*ground;
  float dg=clamp(length((g-vec2(.83,.735))*vec2(1.,1.6))*1.1,0.,1.);
  col+=texture(uGlow,g).rgb*smoothstep(0.,.3,uLit*1.3-dg)*.36*smoothstep(-.02,0.,r.y);
  float road=smoothstep(.35,.7,uLit);
  if(road>0.&&r.y>0.){
    col+=road*.95*(cars(g,vec2(.352,.617),vec2(.500,.660),0.,px)+cars(g,vec2(.500,.660),vec2(.620,.690),.20,px)
      +cars(g,vec2(.620,.690),vec2(.755,.728),.363,px)+cars(g,vec2(.755,.728),vec2(.850,.757),.547,px)
      +cars(g,vec2(.850,.757),vec2(.985,.803),.677,px));
  }
  float hz=exp(-pow((r.y-.008)/.03,2.))*(.6+.6*fbm(vec2(q.x*7.+t*.12,q.y*20.)));
  col+=hz*vec3(.1,.088,.075)*smoothstep(.4,1.,uDusk);

  vec2 e=vUv-.5;
  col*=1.-.5*dot(e,e);
  col=mix(col,1.-exp(-col*1.35),.55*smoothstep(.2,1.,uDusk));
  col+=(hash(gl_FragCoord.xy+fract(t*7.13)*311.)-.5)*.02;
  o=vec4(clamp(col,0.,1.),1.);
}`;

  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  const smooth = (a, b, t) => { const x = clamp01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  // Kurva halus lewat titik-titik [detik, nilai]: tanpa sentakan antar gerakan kamera
  const jalur = (pts) => (t) => {
    const n = pts.length;
    if (t <= pts[0][0]) return pts[0][1];
    if (t >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (t > pts[i + 1][0]) i++;
    const m = (j) => j <= 0 || j >= n - 1 ? 0 : (pts[j + 1][1] - pts[j - 1][1]) / (pts[j + 1][0] - pts[j - 1][0]);
    const h = pts[i + 1][0] - pts[i][0], s = (t - pts[i][0]) / h, s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * pts[i][1] + (s3 - 2 * s2 + s) * h * m(i) + (-2 * s3 + 3 * s2) * pts[i + 1][1] + (s3 - s2) * h * m(i + 1);
  };

  const camX = jalur([[0, 0.315], [7, 0.45], [14, 0.62], [20, 0.71], [30, 0.585]]);
  const lebar = jalur([[0, 0.36], [7, 0.395], [14, 0.4], [20, 0.38], [30, 0.4]]);
  const camY = jalur([[0, 0.53], [7, 0.515], [20, 0.525], [30, 0.505]]);
  const KILAT = [{ t: 18.6, a: 0.45, x: 0.6, y: 0.44 }, { t: 25.4, a: 0.55, x: 0.45, y: 0.45 }];
  const kilat = (d) => d < 0 || d > 1.3 ? 0 : d < 0.14 ? d / 0.14 : d < 0.34 ? 1 - 0.55 * (d - 0.14) / 0.2 : d < 0.5 ? 0.45 + 0.2 * (d - 0.34) / 0.16 : 0.65 * (1.3 - d) / 0.8;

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
      const w = lebar(t), a = KILAT.map((x) => x.a * kilat(t - x.t)), i = a[1] > a[0] ? 1 : 0;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("uCrop"), w, (w * (2212 / 1659) * canvas.height) / canvas.width);
      gl.uniform2f(u("uCenter"), camX(t), camY(t));
      gl.uniform1f(u("uDolly"), 0.38 * (t / 30));
      gl.uniform1f(u("uTime"), t);
      // Awan melaju saat waktu dipercepat (detik 4-14)
      gl.uniform1f(u("uCloud"), t * 0.16 + 6.5 * smooth(3.5, 14.5, t));
      gl.uniform1f(u("uDusk"), smooth(2.6, 13.4, t));
      gl.uniform1f(u("uLit"), smooth(7, 14.8, t));
      gl.uniform1f(u("uShade"), smooth(11, 15.5, t));
      gl.uniform1f(u("uFlash"), a[i]);
      gl.uniform2f(u("uFlashPos"), KILAT[i].x, KILAT[i].y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.finish();
    };
  };
})();
