/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface HeroWaterCanvasProps {
  pointerTargetRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  rippleTriggerRef: React.MutableRefObject<{ x: number; y: number; seq: number }>;
}

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec2 uRippleCenter;
  uniform float uRippleAge;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  // Smooth layered ocean & capillary wave field
  float waveHeight(vec2 p, float t) {
    float h = 0.0;

    h += sin(dot(p, vec2(0.75, 0.52)) + t * 0.82) * 0.14;
    h += sin(dot(p, vec2(-0.55, 0.82)) + t * 0.64) * 0.11;
    h += sin(dot(p, vec2(1.45, -0.95)) + t * 1.12) * 0.055;
    h += sin(dot(p, vec2(-1.35, -1.15)) + t * 1.32) * 0.042;

    float n1 = noise(p * 1.35 + vec2(t * 0.26, -t * 0.18));
    float n2 = noise(p * 2.85 - vec2(t * 0.38, t * 0.28));
    h += (n1 - 0.5) * 0.085 + (n2 - 0.5) * 0.036;

    // Interactive cursor ripple expanding across surface
    vec2 wakeDelta = p - uRippleCenter;
    float dist = length(wakeDelta);
    if (uRippleAge < 4.5) {
      float ring = sin(dist * 5.5 - uRippleAge * 6.4);
      float env = exp(-dist * 0.38) * exp(-uRippleAge * 0.92);
      h += ring * env * 0.09;
    }

    return h;
  }

  vec3 computeNormal(vec2 p, float t) {
    float eps = 0.035;
    float hC = waveHeight(p, t);
    float hX = waveHeight(p + vec2(eps, 0.0), t);
    float hZ = waveHeight(p + vec2(0.0, eps), t);
    return normalize(vec3(hC - hX, eps * 1.65, hC - hZ));
  }

  void main() {
    vec2 uv = vUv;
    float aspect = max(uResolution.x / max(uResolution.y, 1.0), 0.5);
    vec2 screen = (uv - 0.5) * vec2(aspect, 1.0);

    vec3 ro = vec3(uMouse.x * 0.42, 1.35 + uMouse.y * 0.16, 4.2);
    vec3 rd = normalize(vec3(screen.x * 0.95 + uMouse.x * 0.14, screen.y * 0.72 - 0.24 + uMouse.y * 0.08, -1.0));

    vec3 deepVoid = vec3(0.035, 0.038, 0.040);
    vec3 charcoalMist = vec3(0.068, 0.075, 0.072);
    vec3 lemonGlow = vec3(0.875, 1.0, 0.0); // #DFFF00

    vec3 col = mix(charcoalMist, deepVoid, smoothstep(-0.08, 0.45, rd.y));

    float horizonSweep = exp(-abs(rd.y + 0.02) * 14.0);
    float sweepPhase = 0.5 + 0.5 * sin(rd.x * 2.2 - uTime * 0.35 + uMouse.x * 1.2);
    col += lemonGlow * horizonSweep * (0.045 + 0.065 * sweepPhase);

    if (rd.y < -0.015) {
      float tPlane = -ro.y / rd.y;
      float hitFade = exp(-tPlane * 0.032);
      vec3 hit = ro + rd * tPlane;

      vec3 N = computeNormal(hit.xz * 0.62, uTime);
      vec3 V = -rd;

      float lightDrift = sin(uTime * 0.26) * 0.34 + uMouse.x * 0.38;
      vec3 L = normalize(vec3(0.32 + lightDrift, 0.23 + uMouse.y * 0.06, -0.92));
      vec3 H = normalize(L + V);

      vec3 L2 = normalize(vec3(-0.35 + uMouse.x * 0.2, 0.52, -0.48));
      vec3 H2 = normalize(L2 + V);

      float ndotl = max(dot(N, L), 0.0);
      float ndotl2 = max(dot(N, L2), 0.0);
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 4.2);

      float specCore = pow(max(dot(N, H), 0.0), 170.0);
      float specSheen = pow(max(dot(N, H), 0.0), 22.0);
      float specFill = pow(max(dot(N, H2), 0.0), 18.0);

      float ribbonCoord = hit.x * 0.26 + hit.z * 0.14 - uTime * 0.28 + N.x * 1.4;
      float lightRibbon = smoothstep(0.32, 0.98, 0.5 + 0.5 * sin(ribbonCoord));

      vec3 waterBase = mix(vec3(0.025, 0.029, 0.030), vec3(0.062, 0.072, 0.068), fresnel);
      vec3 skyReflect = mix(charcoalMist, vec3(0.11, 0.13, 0.11), fresnel);
      waterBase = mix(waterBase, skyReflect, fresnel * 0.55);

      float midWaterMask = smoothstep(0.0, 0.18, uv.y);
      waterBase += vec3(0.14, 0.16, 0.14) * (ndotl * 0.24 + ndotl2 * 0.18);
      waterBase += lemonGlow * specSheen * (0.24 + 0.30 * lightRibbon) * (0.55 + 0.45 * midWaterMask);
      waterBase += mix(lemonGlow, vec3(0.97, 1.0, 0.85), 0.65) * specCore * 1.02 * (0.48 + 0.52 * midWaterMask);
      waterBase += lemonGlow * specFill * (0.14 + 0.10 * lightRibbon);
      waterBase += lemonGlow * fresnel * lightRibbon * 0.10;

      float cursorGlow = exp(-length(hit.xz * 0.62 - uRippleCenter) * 0.42);
      waterBase += lemonGlow * cursorGlow * 0.065;

      col = mix(col, waterBase, clamp(hitFade * (1.0 - smoothstep(-0.075, -0.015, rd.y)), 0.0, 1.0));
    }

    float leftReadability = smoothstep(0.05, 0.58, uv.x);
    col *= mix(0.54, 1.0, leftReadability);

    float topFade = 1.0 - smoothstep(0.82, 1.0, uv.y);
    float bottomFade = smoothstep(0.0, 0.08, uv.y);
    col = mix(vec3(0.039, 0.039, 0.039), col, topFade * bottomFade);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export const HeroWaterCanvas: React.FC<HeroWaterCanvasProps> = ({
  pointerTargetRef,
  rippleTriggerRef,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';

    const glOpts: WebGLContextAttributes = {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
    };
    const gl2 = canvas.getContext('webgl2', glOpts) as WebGL2RenderingContext | null;
    const gl: WebGLRenderingContext | null =
      gl2 || (canvas.getContext('webgl', glOpts) as WebGLRenderingContext | null);
    if (!gl) return;

    const isSoftwareGl = (() => {
      try {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) {
      if (vertexShader) gl.deleteShader(vertexShader);
      if (fragmentShader) gl.deleteShader(fragmentShader);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      return;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPositionLoc = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPositionLoc);
    gl.vertexAttribPointer(aPositionLoc, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const uTimeLoc = gl.getUniformLocation(program, 'uTime');
    const uResolutionLoc = gl.getUniformLocation(program, 'uResolution');
    const uMouseLoc = gl.getUniformLocation(program, 'uMouse');
    const uRippleCenterLoc = gl.getUniformLocation(program, 'uRippleCenter');
    const uRippleAgeLoc = gl.getUniformLocation(program, 'uRippleAge');

    const dprCap = window.innerWidth < 768 ? 1.5 : 2;
    const pixelRatio = isSoftwareGl ? 0.55 : Math.min(window.devicePixelRatio || 1, dprCap);
    let cssWidth = container.clientWidth || window.innerWidth;
    let cssHeight = container.clientHeight || window.innerHeight;

    const applySize = (w: number, h: number) => {
      cssWidth = w;
      cssHeight = h;
      const bw = Math.max(1, Math.round(w * pixelRatio));
      const bh = Math.max(1, Math.round(h * pixelRatio));
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    applySize(cssWidth, cssHeight);
    container.appendChild(canvas);

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTimeMs = performance.now();
    let elapsed = prefersReducedMotion ? 3.2 : 0;
    let lastRippleSeq = rippleTriggerRef.current.seq;
    let rippleAge = 10.0;
    let rippleX = 1.4;
    let rippleY = -3.5;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    const drawQuad = () => {
      gl.uniform1f(uTimeLoc, elapsed);
      gl.uniform2f(uResolutionLoc, cssWidth, cssHeight);
      gl.uniform2f(uMouseLoc, smoothMouseX, smoothMouseY);
      gl.uniform2f(uRippleCenterLoc, rippleX, rippleY);
      gl.uniform1f(uRippleAgeLoc, rippleAge);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    function afterDraw(cb: () => void) {
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 750);
        return;
      }
      const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl2.flush();
      let tries = 0;
      const poll = () => {
        if (disposed || !isVisible) return;
        tries += 1;
        const state = sync ? gl2.getSyncParameter(sync, gl2.SYNC_STATUS) : gl2.SIGNALED;
        if (state === gl2.UNSIGNALED && tries < 25) {
          frameId = window.setTimeout(poll, 16);
        } else {
          if (sync) gl2.deleteSync(sync);
          frameId = window.setTimeout(cb, 750);
        }
      };
      frameId = window.setTimeout(poll, 16);
    }

    const renderFrame = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeMs) / 1000));
      lastTimeMs = now;

      if (!prefersReducedMotion) {
        elapsed += dt;
        rippleAge = Math.min(10.0, rippleAge + dt);
      }

      if (rippleTriggerRef.current.seq !== lastRippleSeq) {
        lastRippleSeq = rippleTriggerRef.current.seq;
        const rx = rippleTriggerRef.current.x;
        const ry = rippleTriggerRef.current.y;
        rippleX = rx * 4.0;
        rippleY = -3.8 - ry * 3.2;
        rippleAge = 0.0;
      }

      const target = pointerTargetRef.current;
      const targetX = target.active ? target.x : Math.sin(elapsed * 0.25) * 0.12;
      const targetY = target.active ? target.y : 0;

      smoothMouseX = damp(smoothMouseX, targetX, 4.5, dt);
      smoothMouseY = damp(smoothMouseY, targetY, 4.5, dt);

      drawQuad();

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    const handleResize = () => {
      if (disposed || !mountRef.current) return;
      applySize(
        mountRef.current.clientWidth || window.innerWidth,
        mountRef.current.clientHeight || window.innerHeight
      );
      if (prefersReducedMotion || !isVisible) {
        drawQuad();
      }
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visibleNow = entries[0]?.isIntersecting ?? true;
              if (visibleNow && !isVisible && !prefersReducedMotion && !disposed) {
                isVisible = true;
                lastTimeMs = performance.now();
                renderFrame();
              } else {
                isVisible = visibleNow;
              }
            },
            { threshold: 0.05 }
          )
        : null;
    intersectionObserver?.observe(container);

    if (prefersReducedMotion) {
      drawQuad();
    } else {
      renderFrame();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [pointerTargetRef, rippleTriggerRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
    />
  );
};
