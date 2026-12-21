// WebGL smoke for the home page intro. The wordmark condenses out of the smoke
// once `start()` is called (after the age gate), then the smoke keeps drifting
// and curls around the pointer. Colors, font and photo come from CSS custom
// properties on the canvas, so the Techno and Nature themes share this file.

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAGMENT = `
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
`;

const REVEAL_MS = 2600;
const RESOLUTION = 1.25; // max device pixels per CSS pixel; the shader is the cost
const MIN_RESOLUTION = 0.4;

type RGB = [number, number, number];

function hexToRgb(value: string): RGB {
  const hex = value.trim().replace("#", "");
  const n = parseInt(hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export interface Smoke {
  start(): void;
  refresh(): Promise<void>;
}

export function mountSmoke(canvas: HTMLCanvasElement, wordmark: string): Smoke | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    res: u("uRes"),
    time: u("uTime"),
    reveal: u("uReveal"),
    force: u("uForce"),
    pointer: u("uPointer"),
    hasPhoto: u("uHasPhoto"),
    photoAspect: u("uPhotoAspect"),
    bg: u("uBg"),
    smoke: u("uSmoke"),
    ink: u("uInk"),
    amount: u("uSmokeAmount"),
  };
  gl.uniform1i(u("uText"), 0);
  gl.uniform1i(u("uPhoto"), 1);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const makeTexture = (unit: number) => {
    const texture = gl.createTexture()!;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return texture;
  };
  const textTexture = makeTexture(0);
  const photoTexture = makeTexture(1);
  const textCanvas = document.createElement("canvas");

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let startedAt: number | null = null;
  let reveal = 0;
  let visible = true;
  let frame = 0;
  let lastTime = performance.now();
  let resolution = Math.min(devicePixelRatio, RESOLUTION);
  let slowFrames = 0;
  const clock = { t: 0 };
  const pointer = { x: 0.5, y: 0.5, force: 0 };
  let photoSrc = "";

  function drawText() {
    const style = getComputedStyle(canvas);
    const width = canvas.clientWidth * Math.min(devicePixelRatio, 2);
    const height = canvas.clientHeight * Math.min(devicePixelRatio, 2);
    textCanvas.width = width;
    textCanvas.height = height;
    const ctx = textCanvas.getContext("2d")!;
    const family = style.getPropertyValue("--smoke-font").trim();
    const weight = style.getPropertyValue("--smoke-font-weight").trim() || "800";
    const stretch = style.getPropertyValue("--smoke-font-stretch").trim();
    const upper = style.getPropertyValue("--smoke-uppercase").trim() === "1";
    const text = upper ? wordmark.toUpperCase() : wordmark;
    // Portrait screens get one line per capitalized word: Tri / Trinity.
    const parts = width / height < 1.1 ? wordmark.split(/(?=[A-Z])/) : [wordmark];
    const lines = upper ? parts.map((l) => l.toUpperCase()) : parts;
    if (lines.join("") !== text.replace(/\s/g, "")) lines.splice(0, lines.length, text);

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    if (stretch && "fontStretch" in ctx) ctx.fontStretch = stretch as CanvasFontStretch;
    ctx.font = `${weight} 100px ${family}`;
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const size = Math.min((width * 0.88 * 100) / widest, height * (0.55 / lines.length));
    ctx.font = `${weight} ${size}px ${family}`;
    const lineHeight = size * 0.92;
    const top = height * 0.47 - (lineHeight * (lines.length - 1)) / 2;
    lines.forEach((line, i) => ctx.fillText(line, width / 2, top + i * lineHeight + size * 0.35));

    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, textTexture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, textCanvas);
  }

  async function loadPhoto(src: string) {
    photoSrc = src;
    if (!src) {
      gl!.uniform1f(uniforms.hasPhoto, 0);
      return;
    }
    const img = new Image();
    img.src = src;
    await img.decode();
    if (photoSrc !== src) return;
    gl!.activeTexture(gl!.TEXTURE1);
    gl!.bindTexture(gl!.TEXTURE_2D, photoTexture);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, img);
    gl!.uniform1f(uniforms.photoAspect, img.naturalWidth / img.naturalHeight);
    gl!.uniform1f(uniforms.hasPhoto, 1);
  }

  function resize() {
    canvas.width = Math.round(canvas.clientWidth * resolution);
    canvas.height = Math.round(canvas.clientHeight * resolution);
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.uniform2f(uniforms.res, canvas.width, canvas.height);
  }

  function render(now: number) {
    const dt = Math.min((now - lastTime) / 1000, 0.1);
    lastTime = now;
    clock.t += dt;
    if (startedAt !== null) {
      const x = Math.min((now - startedAt) / REVEAL_MS, 1);
      reveal = 1 - Math.pow(1 - x, 3);
    }
    pointer.force *= Math.pow(0.08, dt);
    gl!.uniform1f(uniforms.time, clock.t);
    gl!.uniform1f(uniforms.reveal, reveal);
    gl!.uniform1f(uniforms.force, pointer.force);
    gl!.uniform2f(uniforms.pointer, pointer.x, pointer.y);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function loop(now: number) {
    // Slow GPU (or none): render fewer pixels instead of dropping frames.
    if (now - lastTime > 28 && ++slowFrames > 12 && resolution > MIN_RESOLUTION) {
      resolution = Math.max(resolution * 0.6, MIN_RESOLUTION);
      slowFrames = 0;
      resize();
    }
    render(now);
    frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  }

  function play() {
    if (gl!.isContextLost()) return;
    if (reduceMotion.matches) {
      // One settled frame, no movement: a started reveal counts as finished.
      if (startedAt !== null) startedAt = -Infinity;
      clock.t = 14;
      render(performance.now());
      return;
    }
    if (!frame && visible && !document.hidden) {
      lastTime = performance.now();
      frame = requestAnimationFrame(loop);
    }
  }

  async function refresh() {
    const style = getComputedStyle(canvas);
    gl!.uniform3fv(uniforms.bg, hexToRgb(style.getPropertyValue("--smoke-bg")));
    gl!.uniform3fv(uniforms.smoke, hexToRgb(style.getPropertyValue("--smoke-color")));
    gl!.uniform3fv(uniforms.ink, hexToRgb(style.getPropertyValue("--smoke-ink")));
    gl!.uniform1f(uniforms.amount, parseFloat(style.getPropertyValue("--smoke-amount")) || 1);
    const family = style.getPropertyValue("--smoke-font").trim();
    await document.fonts.load(`${style.getPropertyValue("--smoke-font-weight").trim() || "800"} 100px ${family}`);
    resize();
    drawText();
    // Browsers serialize url() in custom properties with escapes: url(\/images\/x\.jpg).
    const photo = style.getPropertyValue("--smoke-photo").trim();
    await loadPhoto(photo.startsWith("url(") ? photo.replace(/^url\(["']?|["']?\)$|\\/g, "") : "");
    if (reduceMotion.matches) play();
  }

  new ResizeObserver(() => {
    resize();
    drawText();
    if (reduceMotion.matches) play();
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    play();
  }).observe(canvas);

  document.addEventListener("visibilitychange", play);
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(frame);
    frame = 0;
  });
  reduceMotion.addEventListener("change", play);

  canvas.parentElement!.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = 1 - (event.clientY - rect.top) / rect.height;
    const speed = Math.hypot(x - pointer.x, y - pointer.y);
    pointer.x = x;
    pointer.y = y;
    pointer.force = Math.min(pointer.force + speed * 6, 1.2);
  });

  return {
    start() {
      if (startedAt === null) startedAt = performance.now();
      play();
    },
    async refresh() {
      await refresh();
      play();
    },
  };
}
