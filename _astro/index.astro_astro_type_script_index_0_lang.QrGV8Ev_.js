import{t as e}from"./site.config.CLYcLORS.js";var t=`
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`,n=`
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform float uReveal;
uniform float uForce;
uniform vec2 uPointer;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform float uHasPhoto;
uniform float uPhotoAspect;
uniform vec3 uBg;
uniform vec3 uSmoke;
uniform vec3 uInk;
uniform float uSmokeAmount;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main() {
  float aspect = uRes.x / uRes.y;
  vec2 uv = vUv;
  vec2 p = vec2(uv.x * aspect, uv.y);

  // Curl the smoke around the pointer.
  vec2 d = p - vec2(uPointer.x * aspect, uPointer.y);
  float near = exp(-dot(d, d) * 14.0);
  p += (vec2(-d.y, d.x) * 0.8 + d * 0.15) * near * uForce;

  vec2 rise = vec2(0.0, -uTime * 0.05);
  vec2 q = vec2(fbm(p * 1.6 + rise), fbm(p * 1.6 + vec2(5.2, 1.3) + rise));
  vec2 r = vec2(fbm(p * 1.6 + 3.0 * q + vec2(1.7, 9.2) + 0.11 * uTime), fbm(p * 1.6 + 3.0 * q + vec2(8.3, 2.8) - 0.08 * uTime));
  float f = fbm(p * 1.6 + 3.0 * r + rise * 2.0);

  // Thin wisps over a darker body; thick while the intro runs, thinning as the wordmark settles.
  float wisp = smoothstep(0.5, 0.95, f);
  float body = smoothstep(0.45, 1.1, f * f * 1.4 + 0.35 * length(q));
  float density = wisp * 0.75 + body * 0.45;
  density *= mix(1.7, 0.7, uReveal) * (0.35 + 0.9 * smoothstep(1.05, 0.0, uv.y));
  density = clamp(density * uSmokeAmount, 0.0, 1.0);

  // The wordmark is pushed around by the smoke until it settles.
  vec2 warp = (r - 0.5) * 0.09 * (1.0 - uReveal);
  float text = texture2D(uText, uv + warp).a;
  float appear = smoothstep(0.0, 0.35, uReveal * 1.35 - (1.0 - f) * 0.35);

  vec3 base = uBg;
  if (uHasPhoto > 0.5) {
    vec2 s = aspect > uPhotoAspect ? vec2(1.0, uPhotoAspect / aspect) : vec2(aspect / uPhotoAspect, 1.0);
    vec3 photo = texture2D(uPhoto, (uv - 0.5) * s + 0.5 + warp * 0.3).rgb;
    base = mix(uBg, photo, mix(0.15, 0.72, uReveal));
  }
  vec3 col = mix(base, uSmoke, density * 0.8);
  col = mix(col, uInk, text * appear * (1.0 - density * 0.35));
  col += (hash(uv * uRes + fract(uTime) * 91.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`,r=2600,i=1.25,a=.4;function o(e){let t=e.trim().replace(`#`,``),n=parseInt(t.length===3?[...t].map(e=>e+e).join(``):t,16);return[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]}function s(e,s){let c=e.getContext(`webgl`,{antialias:!1,alpha:!1,preserveDrawingBuffer:!1});if(!c)return null;let l=(e,t)=>{let n=c.createShader(e);return c.shaderSource(n,t),c.compileShader(n),n},u=c.createProgram();if(c.attachShader(u,l(c.VERTEX_SHADER,t)),c.attachShader(u,l(c.FRAGMENT_SHADER,n)),c.linkProgram(u),!c.getProgramParameter(u,c.LINK_STATUS))return null;c.useProgram(u),c.bindBuffer(c.ARRAY_BUFFER,c.createBuffer()),c.bufferData(c.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),c.STATIC_DRAW);let d=c.getAttribLocation(u,`aPos`);c.enableVertexAttribArray(d),c.vertexAttribPointer(d,2,c.FLOAT,!1,0,0);let f=e=>c.getUniformLocation(u,e),p={res:f(`uRes`),time:f(`uTime`),reveal:f(`uReveal`),force:f(`uForce`),pointer:f(`uPointer`),hasPhoto:f(`uHasPhoto`),photoAspect:f(`uPhotoAspect`),bg:f(`uBg`),smoke:f(`uSmoke`),ink:f(`uInk`),amount:f(`uSmokeAmount`)};c.uniform1i(f(`uText`),0),c.uniform1i(f(`uPhoto`),1),c.pixelStorei(c.UNPACK_FLIP_Y_WEBGL,!0);let m=e=>{let t=c.createTexture();return c.activeTexture(c.TEXTURE0+e),c.bindTexture(c.TEXTURE_2D,t),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MAG_FILTER,c.LINEAR),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_S,c.CLAMP_TO_EDGE),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_WRAP_T,c.CLAMP_TO_EDGE),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,1,1,0,c.RGBA,c.UNSIGNED_BYTE,new Uint8Array(4)),t},h=m(0),g=m(1),_=document.createElement(`canvas`),v=matchMedia(`(prefers-reduced-motion: reduce)`),y=null,b=0,x=!0,S=0,C=performance.now(),w=Math.min(devicePixelRatio,i),T=0,E={t:0},D={x:.5,y:.5,force:0},O=``;function k(){let t=getComputedStyle(e),n=e.clientWidth*Math.min(devicePixelRatio,2),r=e.clientHeight*Math.min(devicePixelRatio,2);_.width=n,_.height=r;let i=_.getContext(`2d`),a=t.getPropertyValue(`--smoke-font`).trim(),o=t.getPropertyValue(`--smoke-font-weight`).trim()||`800`,l=t.getPropertyValue(`--smoke-font-stretch`).trim(),u=t.getPropertyValue(`--smoke-uppercase`).trim()===`1`,d=u?s.toUpperCase():s,f=n/r<1.1?s.split(/(?=[A-Z])/):[s],p=u?f.map(e=>e.toUpperCase()):f;p.join(``)!==d.replace(/\s/g,``)&&p.splice(0,p.length,d),i.clearRect(0,0,n,r),i.fillStyle=`#fff`,i.textAlign=`center`,i.textBaseline=`alphabetic`,l&&`fontStretch`in i&&(i.fontStretch=l),i.font=`${o} 100px ${a}`;let m=Math.max(...p.map(e=>i.measureText(e).width)),g=Math.min(n*.88*100/m,r*(.55/p.length));i.font=`${o} ${g}px ${a}`;let v=g*.92,y=r*.47-v*(p.length-1)/2;p.forEach((e,t)=>i.fillText(e,n/2,y+t*v+g*.35)),c.activeTexture(c.TEXTURE0),c.bindTexture(c.TEXTURE_2D,h),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,_)}async function A(e){if(O=e,!e){c.uniform1f(p.hasPhoto,0);return}let t=new Image;t.src=e,await t.decode(),O===e&&(c.activeTexture(c.TEXTURE1),c.bindTexture(c.TEXTURE_2D,g),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,t),c.uniform1f(p.photoAspect,t.naturalWidth/t.naturalHeight),c.uniform1f(p.hasPhoto,1))}function j(){e.width=Math.round(e.clientWidth*w),e.height=Math.round(e.clientHeight*w),c.viewport(0,0,e.width,e.height),c.uniform2f(p.res,e.width,e.height)}function M(e){let t=Math.min((e-C)/1e3,.1);C=e,E.t+=t,y!==null&&(b=1-(1-Math.min((e-y)/r,1))**3),D.force*=.08**t,c.uniform1f(p.time,E.t),c.uniform1f(p.reveal,b),c.uniform1f(p.force,D.force),c.uniform2f(p.pointer,D.x,D.y),c.drawArrays(c.TRIANGLES,0,3)}function N(e){e-C>28&&++T>12&&w>a&&(w=Math.max(w*.6,a),T=0,j()),M(e),S=x&&!document.hidden?requestAnimationFrame(N):0}function P(){c.isContextLost()||(v.matches?(y!==null&&(y=-1/0),E.t=14,M(performance.now())):!S&&x&&!document.hidden&&(C=performance.now(),S=requestAnimationFrame(N)))}async function F(){let t=getComputedStyle(e);c.uniform3fv(p.bg,o(t.getPropertyValue(`--smoke-bg`))),c.uniform3fv(p.smoke,o(t.getPropertyValue(`--smoke-color`))),c.uniform3fv(p.ink,o(t.getPropertyValue(`--smoke-ink`))),c.uniform1f(p.amount,parseFloat(t.getPropertyValue(`--smoke-amount`))||1);let n=t.getPropertyValue(`--smoke-font`).trim();await document.fonts.load(`${t.getPropertyValue(`--smoke-font-weight`).trim()||`800`} 100px ${n}`),j(),k();let r=t.getPropertyValue(`--smoke-photo`).trim();await A(r.startsWith(`url(`)?r.replace(/^url\(["']?|["']?\)$|\\/g,``):``),v.matches&&P()}return new ResizeObserver(()=>{j(),k(),v.matches&&P()}).observe(e),new IntersectionObserver(([e])=>{x=e.isIntersecting,P()}).observe(e),document.addEventListener(`visibilitychange`,P),e.addEventListener(`webglcontextlost`,()=>{cancelAnimationFrame(S),S=0}),v.addEventListener(`change`,P),e.parentElement.addEventListener(`pointermove`,t=>{let n=e.getBoundingClientRect(),r=(t.clientX-n.left)/n.width,i=1-(t.clientY-n.top)/n.height,a=Math.hypot(r-D.x,i-D.y);D.x=r,D.y=i,D.force=Math.min(D.force+a*6,1.2)}),{start(){y===null&&(y=performance.now()),P()},async refresh(){await F(),P()}}}var c=document.querySelector(`.hero`);(window.requestIdleCallback??(e=>setTimeout(e,1)))(()=>{let t=s(c.querySelector(`canvas`),e.wordmark);t&&(t.refresh().then(()=>{c.dataset.smoke=`on`,`ageConfirmed`in document.documentElement.dataset?t.start():window.addEventListener(`ttb:age-confirmed`,()=>t.start(),{once:!0})}),window.addEventListener(`ttb:theme`,()=>t.refresh()),c.querySelector(`canvas`).addEventListener(`webglcontextlost`,()=>c.dataset.smoke=`off`))});