/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface HeroWaterCanvasProps {
  pointerTargetRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  rippleTriggerRef: React.MutableRefObject<{ x: number; y: number; seq: number }>;
}

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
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

    gl_FragColor = vec4(col, 1.0);
  }
`;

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

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 0.6 : Math.min(window.devicePixelRatio || 1, 2));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const uniforms = {
      uTime: { value: prefersReducedMotion ? 3.2 : 0 },
      uResolution: { value: new THREE.Vector2(width, height) },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uRippleCenter: { value: new THREE.Vector2(1.4, -3.5) },
      uRippleAge: { value: 10.0 },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthWrite: false,
      depthTest: false,
    });

    const quad = new THREE.Mesh(geometry, material);
    scene.add(quad);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let isVisible = true;
    let lastTimeMs = performance.now();
    let elapsed = prefersReducedMotion ? 3.2 : 0;
    let lastRippleSeq = rippleTriggerRef.current.seq;
    let rippleAge = 10.0;
    let smoothMouseX = 0;
    let smoothMouseY = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext | null;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 110);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      let tries = 0;
      const poll = () => {
        if (disposed || !isVisible) return;
        tries += 1;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED && tries < 25) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 110);
        }
      };
      frameId = window.setTimeout(poll, 8);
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
        uniforms.uRippleCenter.value.set(rx * 4.0, -3.8 - ry * 3.2);
        rippleAge = 0.0;
      }

      const target = pointerTargetRef.current;
      const targetX = target.active ? target.x : Math.sin(elapsed * 0.25) * 0.12;
      const targetY = target.active ? target.y : 0;

      smoothMouseX = THREE.MathUtils.damp(smoothMouseX, targetX, 4.5, dt);
      smoothMouseY = THREE.MathUtils.damp(smoothMouseY, targetY, 4.5, dt);

      uniforms.uTime.value = elapsed;
      uniforms.uMouse.value.set(smoothMouseX, smoothMouseY);
      uniforms.uRippleAge.value = rippleAge;

      renderer.render(scene, camera);

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(renderFrame);
      } else {
        frameId = requestAnimationFrame(renderFrame);
      }
    };

    const handleResize = () => {
      if (disposed || !mountRef.current) return;
      const nextW = mountRef.current.clientWidth || window.innerWidth;
      const nextH = mountRef.current.clientHeight || window.innerHeight;
      renderer.setSize(nextW, nextH, false);
      uniforms.uResolution.value.set(nextW, nextH);
      if (prefersReducedMotion || !isVisible) {
        renderer.render(scene, camera);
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
      renderer.render(scene, camera);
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
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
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
