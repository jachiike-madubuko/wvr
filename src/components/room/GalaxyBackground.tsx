"use client";

import { useEffect, useRef } from "react";

const VERTEX = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
uniform float uTime;
uniform vec2 uResolution;
uniform float uGloss;
uniform float uDepth;
uniform float uAngle;
out vec4 outColor;

#define MAT45 mat2(0.7071, -0.7071, 0.7071, 0.7071)
#define DENSITY 1.6
#define SPEED 0.1
#define STAR_GLOW 0.025
#define FLARE_GAIN 0.5
#define TWINKLE 0.4
#define LAYERS 3

float Hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float tri(float x) {
  return abs(fract(x) * 2.0 - 1.0);
}

float tris(float x) {
  float t = fract(x);
  return 1.0 - smoothstep(0.0, 1.0, abs(2.0 * t - 1.0));
}

float trisn(float x) {
  return 2.0 * tris(x) - 1.0;
}

vec3 paletteColor(float pick) {
  if (pick < 1.0) return vec3(1.0, 0.9647, 0.8784); // #fff6e0
  if (pick < 2.0) return vec3(1.0, 0.8235, 0.4784); // #ffd27a
  return vec3(1.0, 0.7020, 0.3608);                 // #ffb35c
}

float Star(vec2 uv, float flare) {
  float d = length(uv);
  float m = STAR_GLOW / d;
  float rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * flare * FLARE_GAIN;
  uv *= MAT45;
  rays = smoothstep(0.0, 1.0, 1.0 - abs(uv.x * uv.y * 1000.0));
  m += rays * 0.3 * flare * FLARE_GAIN;
  return m * smoothstep(1.0, 0.2, d);
}

vec3 StarLayer(vec2 uv) {
  vec3 col = vec3(0.0);
  vec2 gv = fract(uv) - 0.5;
  vec2 id = floor(uv);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 offset = vec2(float(x), float(y));
      vec2 si = id + offset;
      float seed = Hash21(si);
      float size = fract(seed * 345.32);
      float glossLocal = tri(uGloss / (3.0 * seed + 1.0));
      float flareSize = smoothstep(0.9, 1.0, size) * glossLocal;
      vec3 base = paletteColor(Hash21(si + 7.0) * 3.0);
      vec2 pad = vec2(
        tris(seed * 34.0 + uTime * SPEED / 10.0),
        tris(seed * 38.0 + uTime * SPEED / 30.0)
      ) - 0.5;
      float star = Star(gv - offset - pad, flareSize);
      float twinkle = mix(1.0, trisn(uTime * SPEED + seed * 6.2831) * 0.5 + 1.0, TWINKLE);
      col += star * twinkle * size * base;
    }
  }
  return col;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float c = cos(uAngle);
  float s = sin(uAngle);
  uv = mat2(c, -s, s, c) * uv;

  vec3 col = vec3(0.0);
  for (int k = 0; k < LAYERS; k++) {
    float i = float(k) / float(LAYERS);
    float depth = fract(i + uDepth);
    float scale = mix(20.0 * DENSITY, 0.5 * DENSITY, depth);
    float fade = depth * smoothstep(1.0, 0.9, depth);
    col += StarLayer(uv * scale + vec2(i * 453.32)) * fade;
  }

  float alpha = min(smoothstep(0.0, 0.3, length(col)), 1.0);
  outColor = vec4(col * alpha, alpha);
}`;

function compileProgram(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  if (!program || !vertex || !fragment) return null;
  gl.shaderSource(vertex, VERTEX);
  gl.shaderSource(fragment, FRAGMENT);
  gl.compileShader(vertex);
  gl.compileShader(fragment);
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

export default function GalaxyBackground({
  disableAnimation = false,
}: {
  disableAnimation?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(disableAnimation);
  pausedRef.current = disableAnimation;
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      failIfMajorPerformanceCaveat: true,
    });
    if (!container || !canvas || !gl) return undefined;

    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = debugInfo
      ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) ?? "")
      : String(gl.getParameter(gl.RENDERER) ?? "");
    if (/swiftshader|llvmpipe|softpipe|software/i.test(renderer)) {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return undefined;
    }

    const program = compileProgram(gl);
    if (!program) return undefined;

    const buffer = gl.createBuffer();
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "uTime");
    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uGloss = gl.getUniformLocation(program, "uGloss");
    const uDepth = gl.getUniformLocation(program, "uDepth");
    const uAngle = gl.getUniformLocation(program, "uAngle");

    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const state = { time: 0, gloss: 0, depth: 0, angle: 0 };
    let raf = 0;
    let last = 0;
    let visible = true;

    const render = () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(uTime, state.time);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform1f(uGloss, state.gloss);
      gl.uniform1f(uDepth, state.depth);
      gl.uniform1f(uAngle, state.angle);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(0.05, Math.max(0.0005, (now - last) / 1000)) : 1 / 60;
      last = now;
      const motion = pausedRef.current || reduce ? 0 : 1;
      if (motion > 0) {
        state.time += dt;
        state.gloss += dt * -0.025;
        state.depth += dt * -0.0025;
        state.angle += dt * 0.02;
      }
      render();
      if (motion > 0) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(Math.max(1, container.clientWidth) * ratio));
      canvas.height = Math.max(1, Math.round(Math.max(1, container.clientHeight) * ratio));
      render();
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    document.addEventListener("visibilitychange", onVisibility);
    resize();

    wakeRef.current = () => {
      if (!raf) render();
      wake();
    };

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      if (!canvas.isConnected) gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  }, [disableAnimation]);

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden">
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
    </div>
  );
}
