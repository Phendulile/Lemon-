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
  uniform float uMouseActive;
  uniform vec3 uRipple0; // xy = uv (0..1), z = age
  uniform vec3 uRipple1;
  uniform vec3 uRipple2;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  // Smooth C-infinity radial traveling pulse with zero center singularity
  float rippleWave(vec2 uv, vec3 rip, float aspect) {
    if (rip.z >= 3.4) return 0.0;
    vec2 d = (uv - rip.xy) * vec2(aspect, 1.0);
    float dist = length(d);
    float front = rip.z * 0.46;
    float centerSmooth = smoothstep(0.0, 0.09, dist);
    float envelope = exp(-pow((dist - front) * 5.6, 2.0));
    float decay = exp(-rip.z * 1.12) * exp(-dist * 1.25);
    return sin((dist - front) * 20.0) * envelope * centerSmooth * decay;
  }

  // Smooth analytical curve profile for a single sculptural obsidian ribbon layer
  void evaluateRibbon(
    float x,
    float fi,
    float t,
    float isMobile,
    float mouseX,
    float mouseY,
    out float y,
    out float dy
  ) {
    // Back-to-front depth factor (0 = farthest, 1 = nearest foreground sheet)
    float depth = fi / 9.0;
    float phase = fi * 0.56;

    // Gentle grand diagonal S-curve ascending from lower-center toward upper-right
    float slope = mix(0.32, 0.24, isMobile);
    float sAmp = mix(0.115, 0.068, isMobile);
    float sweep = slope * x + sAmp * sin(x * 1.55 - 0.65 + depth * 0.36);
    float dSweep = slope + sAmp * 1.55 * cos(x * 1.55 - 0.65 + depth * 0.36);

    // Wide, graceful fanning separation (prevents pinching/blowout at the right edge)
    float baseSpread = mix(0.56, 0.28, isMobile);
    float fanMod = 0.09 * sin(x * 1.10 - 0.25 + t * 0.16);
    float dFanMod = 0.09 * 1.10 * cos(x * 1.10 - 0.25 + t * 0.16);
    float fan = (depth - 0.5) * (baseSpread + fanMod);
    float dFan = (depth - 0.5) * dFanMod;

    // Two calm, harmonic flowing undulations (slow, confident studio motion)
    float k1 = 2.25 + depth * 0.42;
    float a1 = mix(0.082, 0.042, isMobile) * (0.85 + 0.18 * sin(fi * 1.15));
    float w1 = a1 * sin(x * k1 - t * (0.30 + depth * 0.08) + phase);
    float dw1 = a1 * k1 * cos(x * k1 - t * (0.30 + depth * 0.08) + phase);

    float k2 = 4.15 - depth * 0.32;
    float a2 = mix(0.019, 0.010, isMobile) * (0.72 + 0.28 * cos(fi * 1.7));
    float w2 = a2 * sin(x * k2 + t * (0.20 - depth * 0.05) - phase * 1.25);
    float dw2 = a2 * k2 * cos(x * k2 + t * (0.20 - depth * 0.05) - phase * 1.25);

    // True depth-based pointer parallax + gentle curve lift
    float px = mouseX * (0.035 + depth * 0.095);
    float py = mouseY * (0.022 + depth * 0.065);
    float tilt = mouseX * 0.030 * (depth - 0.35) * x;
    float dTilt = mouseX * 0.030 * (depth - 0.35);

    y = sweep - fan + w1 + w2 + py + tilt + 0.012 * sin(px * 2.8 + fi);
    dy = dSweep - dFan + dw1 + dw2 + dTilt;
  }

  // Static subtle micro-dither to eliminate 8-bit gradient banding on deep obsidian
  float ditherNoise(vec2 fragCoord) {
    vec3 p3 = fract(vec3(fragCoord.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return (fract((p3.x + p3.y) * p3.z) - 0.5) / 225.0;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float isMobile = 1.0 - smoothstep(0.68, 1.18, aspect);

    // Screen-space pixel scale in rotated coordinate units for crisp anti-aliased rims
    float px = 1.35 / max(min(uResolution.x, uResolution.y), 320.0);

    // Calm offset so frame 0 lands on an iconic, balanced architectural silhouette
    float t = uTime * 0.52 + 2.25;

    // Combine 3 overlapping interactive ripple pulses
    float rip = 0.0;
    rip += rippleWave(uv, uRipple0, aspect);
    rip += rippleWave(uv, uRipple1, aspect);
    rip += rippleWave(uv, uRipple2, aspect);

    // Coordinate space for the sweeping sculpted wave field
    // Desktop: arches gracefully across the right half (x ~ 0.69, y ~ 0.52) to balance left-aligned headline
    // Mobile: arcs cleanly across the lower third (below the buttons) rising toward the right edge
    vec2 center = mix(vec2(0.69, 0.52), vec2(0.50, 0.21), isMobile);
    float sx = mix(min(aspect, 1.85), aspect * 1.45, isMobile);
    float sy = mix(1.0, 0.96, isMobile);
    vec2 p = (uv - center) * vec2(sx, sy);

    float angle = mix(0.22, 0.20, isMobile);
    vec2 q = rot2(-angle) * p;

    // Subtle localized silk deflection right under active pointer & click ripple
    vec2 mouseUv = uMouse * 0.5 + 0.5;
    vec2 mDelta = (uv - mouseUv) * vec2(aspect, 1.0);
    float mDistSq = dot(mDelta, mDelta);
    float mField = exp(-mDistSq * 7.2) * uMouseActive;
    q.y += rip * 0.015 + mField * 0.014 * (uMouse.y >= 0.0 ? 1.0 : -1.0);

    // Brand studio palette (strictly clean neutral obsidian/graphite + vivid #DFFF00 on crisp energy)
    vec3 obsidian   = vec3(0.0392, 0.0392, 0.0392); // #0A0A0A
    vec3 graphite   = vec3(0.088, 0.095, 0.092);    // neutral cool-charcoal (never olive)
    vec3 slateSheen = vec3(0.175, 0.190, 0.184);
    vec3 platinum   = vec3(0.84, 0.88, 0.85);
    vec3 lemon      = vec3(0.875, 1.0, 0.0);        // #DFFF00
    vec3 lemonHot   = vec3(0.95, 1.0, 0.62);

    // Restrained studio backdrop gradient (deep obsidian with quiet cool-slate atmospheric depth behind waves)
    vec2 bgFocus = (uv - mix(vec2(0.76, 0.54), vec2(0.56, 0.22), isMobile)) * vec2(aspect * 0.82, 1.0);
    float bgLift = exp(-dot(bgFocus, bgFocus) * 2.25);
    vec2 bgUpper = (uv - mix(vec2(0.88, 0.82), vec2(0.84, 0.86), isMobile)) * vec2(aspect, 1.0);
    float bgRim = exp(-dot(bgUpper, bgUpper) * 3.1);

    vec3 col = obsidian;
    col = mix(col, vec3(0.064, 0.070, 0.068), bgLift * 0.78);
    col += vec3(0.075, 0.095, 0.025) * bgRim * mix(0.28, 0.42, isMobile);

    // Subtle secondary studio light shaft sweeping diagonally behind the focal ribbon fan
    float shaft = exp(-pow(q.y - 0.04 + q.x * 0.08, 2.0) * 12.0) * exp(-pow(q.x - 0.08, 2.0) * 1.9);
    col += mix(vec3(0.10, 0.115, 0.11), vec3(0.32, 0.38, 0.04), shaft * 0.65) * shaft * mix(0.32, 0.22, isMobile);

    // Moving key-light longitude anchored cleanly inside the frame so the right edge breathes without blowout
    float keyX = mix(0.08, 0.06, isMobile) + uMouse.x * 0.28 + sin(t * 0.30) * 0.12;
    float rightBreath = 1.0 - mix(0.22, 0.10, isMobile) * smoothstep(0.86, 1.0, uv.x);
    float mobileIntensity = mix(1.0, 0.78, isMobile);

    // Render 10 back-to-front overlapping sculpted dark-obsidian glass/silk sheets
    for (int i = 0; i < 10; i++) {
      float fi = float(i);
      float depth = fi / 9.0;

      float ry;
      float rdy;
      evaluateRibbon(q.x, fi, t, isMobile, uMouse.x, uMouse.y, ry, rdy);

      // True perpendicular signed distance to the curved ribbon crest
      float invNorm = inversesqrt(1.0 + rdy * rdy);
      float sd = (q.y - ry) * invNorm;
      float absSd = abs(sd);

      // Soft physical mask of the curved sheet body (below the crest: sd < 0)
      float sheetAlpha = smoothstep(px * 1.4, -px * 1.8, sd);

      // Directional falloff along x so ribbons enter quietly from left and ignite smoothly across the right
      float alongEnv = smoothstep(-mix(0.88, 0.42, isMobile), mix(0.06, -0.02, isMobile), q.x)
                     * (0.62 + 0.38 * exp(-pow(q.x - keyX * 0.75, 2.0) * 1.25));

      // Per-layer studio highlight focus shifting smoothly across the fan
      float layerKeyX = keyX + (depth - 0.50) * 0.32 + sin(fi * 0.9 + t * 0.20) * 0.055;
      float glint = exp(-pow(q.x - layerKeyX, 2.0) * 3.4);
      float glintWide = exp(-pow(q.x - layerKeyX + 0.06, 2.0) * 1.15);

      // Add subtle highlight bloom where interactive cursor or click ripple passes
      float rippleBoost = clamp(abs(rip) * 1.5, 0.0, 1.0) * 0.42;
      float hoverBoost = mField * (0.38 + 0.52 * depth);
      float energy = clamp((glint * 0.84 + glintWide * 0.24 + rippleBoost + hoverBoost * 0.45) * alongEnv, 0.0, 1.18);

      // Body shading of the obsidian-glass sheet: velvety dark core with sculpted satin-graphite sheen right under the crest
      float bodyFalloff = exp(min(sd, 0.0) * mix(16.5, 12.0, depth));
      float bodyDeep = exp(min(sd, 0.0) * 5.4);
      // Soft cast ambient-occlusion shadow onto the sheet right behind this one
      float belowShadow = exp(-max(-sd, 0.0) * 19.0) * 0.56;
      col *= (1.0 - belowShadow * sheetAlpha * alongEnv * 0.68);

      vec3 sheetColor = mix(obsidian, graphite, bodyDeep * (0.32 + 0.36 * glintWide) * alongEnv);
      sheetColor = mix(sheetColor, slateSheen, bodyFalloff * (0.26 + 0.40 * glint) * alongEnv);

      // Delicate internal satin caustics band tucked cleanly beneath the crest (no muddy olive)
      float underBand = exp(-pow((sd + 0.022 + 0.008 * depth) * 48.0, 2.0)) * sheetAlpha;
      vec3 bandTint = mix(vec3(0.22, 0.25, 0.24), vec3(0.56, 0.66, 0.08), smoothstep(0.30, 0.92, energy));
      sheetColor += bandTint * underBand * (0.11 + 0.16 * depth) * alongEnv;

      // Blend translucent smoked-obsidian body over deeper layers for crisp layered 3D depth
      float bodyOpacity = sheetAlpha * mix(0.60, 0.88, bodyFalloff) * (0.42 + 0.58 * alongEnv);
      col = mix(col, sheetColor, bodyOpacity);

      // Classify which layers catch electric lemon vs. cool architectural platinum
      float lemonWeight = smoothstep(0.18, 0.68, depth) * (1.0 - 0.50 * smoothstep(0.84, 1.0, depth));
      float heroLayer = exp(-pow((depth - 0.54) * 3.0, 2.0));
      float isLemon = clamp(lemonWeight * 0.58 + heroLayer * 0.88, 0.0, 1.0);

      // Multi-scale anti-aliased specular crest rim: razor core + crisp inner halo + restrained silky aura
      float rimCore = 1.0 - smoothstep(px * 0.32, px * mix(1.25, 1.85, heroLayer), absSd);
      float rimGlow = exp(-pow(absSd / (px * mix(6.5, 11.5, heroLayer)), 2.0));
      float rimAura = exp(-pow(absSd / (px * mix(22.0, 34.0, heroLayer)), 2.0));

      // Color-science transition: keep low-energy shadows cool neutral slate/platinum, ramp into crisp vivid #DFFF00
      vec3 neutralRim = mix(vec3(0.26, 0.29, 0.28), platinum, smoothstep(0.18, 0.88, glintWide));
      vec3 activeLemon = mix(lemon, lemonHot, smoothstep(0.68, 1.25, energy) * 0.42);
      vec3 rimColor = mix(neutralRim, activeLemon, isLemon * smoothstep(0.12, 0.66, energy + heroLayer * 0.28));

      float layerStrength = mix(0.38, 0.94, depth) * (0.64 + 0.46 * heroLayer) * rightBreath * mobileIntensity;
      col += rimColor * rimCore * (0.16 + 0.78 * energy) * layerStrength * alongEnv;
      col += rimColor * rimGlow * (0.04 + 0.21 * energy) * layerStrength * alongEnv;
      vec3 auraColor = mix(vec3(0.15, 0.17, 0.16), vec3(0.48, 0.58, 0.05), isLemon * smoothstep(0.34, 0.92, energy));
      col += auraColor * rimAura * (0.02 + 0.075 * energy * energy) * layerStrength * alongEnv;
    }

    // Subtle airy upper-right harmonic accent filaments on portrait mobile so the top third feels composed
    if (isMobile > 0.02) {
      vec2 mq = rot2(0.18) * ((uv - vec2(0.76, 0.85)) * vec2(aspect * 1.4, 1.0));
      for (int j = 0; j < 3; j++) {
        float fj = float(j);
        float my = -0.18 * mq.x + 0.032 * sin(mq.x * 2.8 - t * 0.26 + fj * 0.9) + (fj - 1.0) * 0.046;
        float mdy = -0.18 + 0.032 * 2.8 * cos(mq.x * 2.8 - t * 0.26 + fj * 0.9);
        float msd = abs((mq.y - my) * inversesqrt(1.0 + mdy * mdy));
        float mEnv = smoothstep(-0.34, 0.16, mq.x) * exp(-pow(mq.x - 0.10, 2.0) * 3.8);
        float mCore = 1.0 - smoothstep(px * 0.3, px * 1.35, msd);
        float mGlow = exp(-pow(msd / (px * 7.5), 2.0));
        vec3 mCol = mix(platinum, lemon, fj == 1.0 ? 0.68 : 0.22);
        col += mCol * (mCore * 0.32 + mGlow * 0.07) * mEnv * isMobile;
      }
    }

    // Whisper-fine architectural hairline grid echoing precision web craft (right focal zone only)
    vec2 gridUv = (uv - mix(vec2(0.74, 0.52), vec2(0.68, 0.80), isMobile)) * vec2(aspect, 1.0);
    float gridMask = exp(-dot(gridUv, gridUv) * mix(3.6, 5.2, isMobile)) * smoothstep(mix(0.36, 0.18, isMobile), mix(0.66, 0.55, isMobile), uv.x);
    float gStep = 0.068;
    vec2 gFrac = abs(fract(uv * vec2(aspect, 1.0) / gStep + 0.5) - 0.5) * gStep;
    float gLine = 1.0 - smoothstep(0.0, px * 0.85, min(gFrac.x, gFrac.y));
    col += platinum * gLine * gridMask * 0.026;

    // Gentle cursor-reactive studio shimmer right around the pointer on the right side
    col += mix(platinum, lemon, 0.55) * mField * (0.016 + 0.024 * bgLift) * smoothstep(0.28, 0.62, uv.x);

    // Whisper-soft shimmer along the traveling click ripple (no hard circular coin halo)
    col += mix(platinum, lemon, 0.72) * smoothstep(0.25, 0.92, abs(rip)) * 0.028;

    // Dedicated calm readability pocket behind the left-aligned headline, subtitle, and buttons
    vec2 textCenter = mix(vec2(0.23, 0.49), vec2(0.46, 0.52), isMobile);
    vec2 textRadii  = mix(vec2(0.34, 0.52), vec2(0.78, 0.25), isMobile);
    vec2 td = (uv - textCenter) / textRadii;
    float textCalm = 1.0 - exp(-dot(td, td) * 2.1);
    float calmFloor = mix(0.10, 0.08, isMobile);
    col = mix(obsidian, col, mix(calmFloor, 1.0, smoothstep(0.04, 0.88, textCalm)));

    // Gentle filmic highlight roll-off so brightest #DFFF00 hairlines stay vivid without clipping to flat white
    col = col / (1.0 + col * 0.28);

    // Seamless blend into #0A0A0A sticky header above and Services section below
    float topFade = 1.0 - smoothstep(mix(0.86, 0.92, isMobile), 1.0, uv.y);
    float bottomFade = smoothstep(0.0, mix(0.14, 0.11, isMobile), uv.y);
    col = mix(obsidian, col, topFade * bottomFade);

    // Micro-dither eliminates 8-bit dark-gradient staircase banding
    col += ditherNoise(gl_FragCoord.xy);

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
    canvas.className = 'block w-full h-full';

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
    const uMouseActiveLoc = gl.getUniformLocation(program, 'uMouseActive');
    const uRippleLocs = [
      gl.getUniformLocation(program, 'uRipple0'),
      gl.getUniformLocation(program, 'uRipple1'),
      gl.getUniformLocation(program, 'uRipple2'),
    ];

    const dprCap = window.innerWidth < 768 ? 1.75 : 2;
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap);
    let cssWidth = container.clientWidth || window.innerWidth;
    let cssHeight = container.clientHeight || window.innerHeight;

    const applySize = (w: number, h: number) => {
      cssWidth = w;
      cssHeight = h;
      const bw = Math.max(1, Math.round(w * pixelRatio));
      const bh = Math.max(1, Math.round(h * pixelRatio));
      const changed = canvas.width !== bw || canvas.height !== bh;
      if (changed) {
        canvas.width = bw;
        canvas.height = bh;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      return changed;
    };

    applySize(cssWidth, cssHeight);
    container.appendChild(canvas);

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTimeMs = performance.now();
    let elapsed = 0;
    let lastRippleSeq = rippleTriggerRef.current.seq;
    let nextRippleIdx = 0;
    const ripples = [
      { x: 0.72, y: 0.5, age: 10 },
      { x: 0.72, y: 0.5, age: 10 },
      { x: 0.72, y: 0.5, age: 10 },
    ];
    let smoothMouseX = 0;
    let smoothMouseY = 0;
    let smoothMouseActive = 0;

    const drawQuad = () => {
      gl.uniform1f(uTimeLoc, elapsed);
      gl.uniform2f(uResolutionLoc, cssWidth, cssHeight);
      gl.uniform2f(uMouseLoc, smoothMouseX, smoothMouseY);
      gl.uniform1f(uMouseActiveLoc, smoothMouseActive);
      for (let i = 0; i < 3; i += 1) {
        const loc = uRippleLocs[i];
        if (loc) {
          gl.uniform3f(loc, ripples[i].x, ripples[i].y, ripples[i].age);
        }
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    function afterDraw(cb: () => void) {
      if (!gl2 || typeof gl2.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 650);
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
          frameId = window.setTimeout(cb, 650);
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
        for (let i = 0; i < 3; i += 1) {
          ripples[i].age = Math.min(10, ripples[i].age + dt);
        }
      }

      if (rippleTriggerRef.current.seq !== lastRippleSeq) {
        lastRippleSeq = rippleTriggerRef.current.seq;
        const slot = ripples[nextRippleIdx];
        slot.x = rippleTriggerRef.current.x * 0.5 + 0.5;
        slot.y = rippleTriggerRef.current.y * 0.5 + 0.5;
        slot.age = 0;
        nextRippleIdx = (nextRippleIdx + 1) % 3;
      }

      const target = pointerTargetRef.current;
      const targetX = target.active ? target.x : Math.sin(elapsed * 0.22) * 0.08;
      const targetY = target.active ? target.y : Math.cos(elapsed * 0.16) * 0.05;

      smoothMouseX = damp(smoothMouseX, targetX, 3.6, dt);
      smoothMouseY = damp(smoothMouseY, targetY, 3.6, dt);
      smoothMouseActive = damp(smoothMouseActive, target.active ? 1 : 0, 4.0, dt);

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
      const changed = applySize(
        mountRef.current.clientWidth || window.innerWidth,
        mountRef.current.clientHeight || window.innerHeight
      );
      if (changed || prefersReducedMotion || !isVisible) {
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
      className="absolute inset-0 w-full h-full pointer-events-none select-none bg-[#0A0A0A] [background-image:radial-gradient(ellipse_52%_48%_at_76%_48%,rgba(223,255,0,0.12)_0%,rgba(34,38,36,0.32)_36%,transparent_72%),radial-gradient(ellipse_38%_36%_at_86%_22%,rgba(218,228,221,0.07)_0%,transparent_68%)]"
    />
  );
};
