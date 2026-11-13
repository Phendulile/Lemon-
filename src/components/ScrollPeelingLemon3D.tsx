/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SPIRAL_TURNS = 4.5;
const RIBBON_ROWS = 5; // 5 curved vertices across strip width -> completely smooth rounded fruit silhouette

/**
 * Smooth botanical lemon/lime ellipsoid profile with gentle polar citrus tips (umbos).
 */
function citrusRadius(v: number): number {
  const c = Math.max(0.0, Math.min(1.0, v));
  if (c <= 0.0005 || c >= 0.9995) return 0.0;
  const sinV = Math.sin(Math.PI * c);
  const body = 0.8 * Math.pow(sinV, 0.85);
  const topUmbo = 0.055 * Math.exp(-Math.pow((c - 0.065) / 0.065, 2)) * sinV;
  const botUmbo = 0.05 * Math.exp(-Math.pow((c - 0.935) / 0.065, 2)) * sinV;
  return body + topUmbo + botUmbo;
}

function citrusY(v: number): number {
  const c = Math.max(0, Math.min(1, v));
  return 1.22 * Math.cos(Math.PI * c);
}

function citrusNormal(v: number, phi: number, target: THREE.Vector3): THREE.Vector3 {
  const eps = 0.004;
  const v1 = Math.max(0.001, v - eps);
  const v2 = Math.min(0.999, v + eps);
  const dr = citrusRadius(v2) - citrusRadius(v1);
  const dy = citrusY(v2) - citrusY(v1);
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);
  target.set(-dy * cosP, dr, -dy * sinP).normalize();
  return target;
}

/**
 * Vivid Electric Lemon-Lime (#D4F631) peel albedo texture with natural oil-gland pores.
 */
function createCitrusAlbedoTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#a6cb14');
    grad.addColorStop(0.16, '#c5ea22');
    grad.addColorStop(0.38, '#d4f631');
    grad.addColorStop(0.68, '#d4f631');
    grad.addColorStop(0.88, '#c2e820');
    grad.addColorStop(1.0, '#a2c612');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    let seed = 137;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 65; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 18 + rand() * 44;
      const patchGrad = ctx.createRadialGradient(x, y, 0, x, y, r);
      const isBright = rand() > 0.45;
      patchGrad.addColorStop(0, isBright ? 'rgba(220, 255, 64, 0.14)' : 'rgba(155, 198, 16, 0.16)');
      patchGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = patchGrad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < 3800; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 0.7 + rand() * 1.3;
      ctx.fillStyle = rand() > 0.35 ? 'rgba(125, 162, 10, 0.28)' : 'rgba(235, 255, 110, 0.22)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dense botanical citrus oil-dimple bump map for waxy peel relief.
 */
function createCitrusBumpTexture(size = 256): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#848484';
    ctx.fillRect(0, 0, size, size);
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 3200; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 1.0 + rand() * 1.6;
      const shade = Math.floor(42 + rand() * 44);
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, `rgb(${shade},${shade},${shade})`);
      grad.addColorStop(0.7, 'rgba(135,135,135,0.4)');
      grad.addColorStop(1, 'rgba(132,132,132,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Juicy radial carpel segments texture in electric lemon-lime (#D4F631).
 */
function createPulpTexture(size = 512): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d4f631';
    ctx.fillRect(0, 0, size, size);
    const segments = 10;
    let seed = 88;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let s = 0; s < segments; s++) {
      const xStart = (s / segments) * size;
      const segW = size / segments;
      const grad = ctx.createLinearGradient(xStart, 0, xStart + segW, 0);
      grad.addColorStop(0.0, '#f4f7e2');
      grad.addColorStop(0.08, '#c0e520');
      grad.addColorStop(0.35, '#d4f631');
      grad.addColorStop(0.55, '#e2ff54');
      grad.addColorStop(0.92, '#c0e520');
      grad.addColorStop(1.0, '#f4f7e2');
      ctx.fillStyle = grad;
      ctx.fillRect(xStart, 0, segW, size);
    }

    for (let i = 0; i < 1400; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 1.5 + rand() * 3.0;
      const ry = 0.8 + rand() * 1.4;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 210, 0.22)' : 'rgba(155, 200, 18, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Multi-row smooth curved ribbon mesh (RIBBON_ROWS across strip width)
 * so wrapped turns curve faithfully with zero flat conical facets.
 */
function createCurvedRibbonGeometry(stations: number, rows: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertCount = (stations + 1) * rows;
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const indices: number[] = [];

  for (let i = 0; i <= stations; i++) {
    const u = i / stations;
    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const idx = i * rows + r;
      uvs[idx * 2] = u * 6;
      uvs[idx * 2 + 1] = v;

      if (i < stations && r < rows - 1) {
        const a = i * rows + r;
        const b = a + 1;
        const c = (i + 1) * rows + r;
        const d = c + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

export const ScrollPeelingLemon3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileViewport = window.innerWidth < 768;
    const stations = isMobileViewport ? 96 : 144;
    const halfBandV = (1.0 / (2 * SPIRAL_TURNS)) * 1.05;

    const isSoftwareGl = (() => {
      try {
        const testCanvas = document.createElement('canvas');
        const gl = testCanvas.getContext('webgl2');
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
        antialias: !isSoftwareGl && !isMobileViewport,
        alpha: true,
        powerPreference: isMobileViewport ? 'default' : 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobileViewport ? 1.5 : 2)
    );
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const fovDeg = 32;
    const camera = new THREE.PerspectiveCamera(
      fovDeg,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      40
    );
    camera.position.set(0, 0, 8.2);

    // Balanced Studio Lighting preserving rich #D4F631 saturation without pale wash
    const hemiLight = new THREE.HemisphereLight(0xf3ffe0, 0x161b04, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbe6, 1.4);
    keyLight.position.set(5.2, 4.8, 3.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4f631, 1.55);
    rimLight.position.set(-4.2, 1.8, -3.5);
    scene.add(rimLight);

    const lemonGroup = new THREE.Group();
    scene.add(lemonGroup);

    // 1. Inner Juicy Citrus Core (Composite Lathe + 10 natural fluted segments)
    const corePoints: THREE.Vector2[] = [];
    const latheSteps = isMobileViewport ? 28 : 42;
    const radialSegments = isMobileViewport ? 40 : 56;
    for (let i = 0; i <= latheSteps; i++) {
      const v = i / latheSteps;
      corePoints.push(new THREE.Vector2(citrusRadius(v) * 0.89, citrusY(v) * 0.9));
    }
    const coreGeometry = new THREE.LatheGeometry(corePoints, radialSegments);
    const corePos = coreGeometry.attributes.position;
    for (let i = 0; i < corePos.count; i++) {
      const x = corePos.getX(i);
      const z = corePos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.02) {
        const theta = Math.atan2(z, x);
        const flute = 1 - 0.03 * Math.pow(Math.abs(Math.sin(5 * theta)), 2.5);
        corePos.setX(i, x * flute);
        corePos.setZ(i, z * flute);
      }
    }
    coreGeometry.computeVertexNormals();

    const texRes = isMobileViewport ? 256 : 512;
    const pulpTexture = createPulpTexture(texRes);
    const citrusAlbedo = createCitrusAlbedoTexture(texRes);
    const citrusBump = createCitrusBumpTexture(isMobileViewport ? 128 : 256);

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    pulpTexture.anisotropy = maxAniso;
    citrusAlbedo.anisotropy = maxAniso;
    citrusBump.anisotropy = maxAniso;

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      map: pulpTexture,
      color: 0xffffff,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      emissive: 0x262f02,
      emissiveIntensity: 0.12,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    lemonGroup.add(coreMesh);

    // 2. Smooth Curved Spiral Peel Ribbon + Inner White Pith
    const outerPeelGeo = createCurvedRibbonGeometry(stations, RIBBON_ROWS);
    const innerPithGeo = createCurvedRibbonGeometry(stations, RIBBON_ROWS);

    const outerPeelMat = new THREE.MeshPhysicalMaterial({
      map: citrusAlbedo,
      bumpMap: citrusBump,
      bumpScale: 0.045,
      roughness: 0.38,
      metalness: 0.01,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.45,
      emissive: 0x2f3b02,
      emissiveIntensity: 0.18,
      side: THREE.DoubleSide,
    });

    const innerPithMat = new THREE.MeshStandardMaterial({
      color: 0xf4f5df,
      bumpMap: citrusBump,
      bumpScale: 0.016,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const outerPeelMesh = new THREE.Mesh(outerPeelGeo, outerPeelMat);
    const innerPithMesh = new THREE.Mesh(innerPithGeo, innerPithMat);
    outerPeelMesh.frustumCulled = false;
    innerPithMesh.frustumCulled = false;
    lemonGroup.add(outerPeelMesh);
    lemonGroup.add(innerPithMesh);

    // 3. Natural Calyx Star, Woody Stem & Botanical Leaf anchored tightly at top umbo
    const crownGroup = new THREE.Group();
    crownGroup.position.set(0, 1.2, 0);
    lemonGroup.add(crownGroup);

    const calyxGeo = new THREE.CylinderGeometry(0.095, 0.055, 0.045, 5);
    const calyxMat = new THREE.MeshStandardMaterial({
      color: 0x86a814,
      roughness: 0.65,
      metalness: 0.0,
    });
    const calyxMesh = new THREE.Mesh(calyxGeo, calyxMat);
    calyxMesh.position.y = 0.0;
    crownGroup.add(calyxMesh);

    const stemGeo = new THREE.CylinderGeometry(0.026, 0.044, 0.16, 10);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x584d32,
      roughness: 0.85,
      metalness: 0.0,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    stemMesh.position.y = 0.075;
    stemMesh.rotation.z = -0.14;
    crownGroup.add(stemMesh);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.bezierCurveTo(0.22, 0.15, 0.52, 0.24, 0.66, 0.42);
    leafShape.bezierCurveTo(0.44, 0.48, 0.16, 0.36, 0, 0);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, {
      steps: 1,
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    const leafMat = new THREE.MeshPhysicalMaterial({
      color: 0x9ec816,
      emissive: 0x1d2602,
      emissiveIntensity: 0.15,
      roughness: 0.34,
      metalness: 0.0,
      clearcoat: 0.48,
      clearcoatRoughness: 0.24,
    });
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leafMesh.position.set(0.02, 0.09, -0.008);
    leafMesh.rotation.set(0.25, -0.35, -0.18);
    crownGroup.add(leafMesh);

    // Pre-allocated math helpers
    const _normal = new THREE.Vector3();
    const _center = new THREE.Vector3();
    const _pt = new THREE.Vector3();
    const _tangent = new THREE.Vector3();
    const _binormal = new THREE.Vector3();

    const updatePeelRibbon = (peelProgress: number, time: number, scrollVel: number) => {
      const front = THREE.MathUtils.clamp(peelProgress * 0.88, 0, 0.88);
      const outerAttr = outerPeelGeo.attributes.position as THREE.BufferAttribute;
      const innerAttr = innerPithGeo.attributes.position as THREE.BufferAttribute;

      const vFront = front;
      const phiFront = Math.PI * 2 * SPIRAL_TURNS * front;
      const rFront = citrusRadius(vFront);
      const yFront = citrusY(vFront);

      for (let i = 0; i <= stations; i++) {
        const s = i / stations;
        const vCenter = s;
        const phi = Math.PI * 2 * SPIRAL_TURNS * s;

        if (s >= front) {
          // Smoothly sample 5 cross-section points across the exact ellipsoid curvature
          const cosP = Math.cos(phi);
          const sinP = Math.sin(phi);
          const vStart = Math.max(0.0, vCenter - halfBandV);
          const vEnd = Math.min(1.0, vCenter + halfBandV);

          for (let rIdx = 0; rIdx < RIBBON_ROWS; rIdx++) {
            const frac = rIdx / (RIBBON_ROWS - 1);
            const vRow = THREE.MathUtils.lerp(vStart, vEnd, frac);
            const rRow = citrusRadius(vRow);
            const yRow = citrusY(vRow);

            citrusNormal(vRow, phi, _normal);
            const vIdx = i * RIBBON_ROWS + rIdx;

            outerAttr.setXYZ(
              vIdx,
              rRow * cosP + _normal.x * 0.022,
              yRow + _normal.y * 0.022,
              rRow * sinP + _normal.z * 0.022
            );
            innerAttr.setXYZ(
              vIdx,
              rRow * cosP + _normal.x * 0.004,
              yRow + _normal.y * 0.004,
              rRow * sinP + _normal.z * 0.004
            );
          }
        } else {
          // Unpeeled segment curling continuously outward & downward with rounded cross-section
          const u = front - s;
          const easeOut = 1 - Math.exp(-9 * u);
          const curlRadius = rFront + 0.36 * easeOut + 0.14 * u * Math.sin(u * 6.5);
          const peelPhi = phiFront - u * Math.PI * 2 * SPIRAL_TURNS * 0.72;
          const swayX = Math.sin(time * 2.0 - u * 6.5) * 0.042 * u + scrollVel * u * 0.25;
          const swayZ = Math.cos(time * 1.7 - u * 5.8) * 0.042 * u;
          const dropY = yFront - 1.62 * Math.pow(u, 0.96) - 0.11 * Math.sin(u * 7.5);

          const cosP = Math.cos(peelPhi);
          const sinP = Math.sin(peelPhi);

          _center.set(curlRadius * cosP + swayX, dropY, curlRadius * sinP + swayZ);

          const ribbonHalfW = 0.138 * (1 + 0.18 * easeOut);
          _normal.set(cosP, 0.24 * easeOut, sinP).normalize();
          _tangent.set(-sinP, -0.35, cosP).normalize();
          _binormal.crossVectors(_tangent, _normal).normalize();

          for (let rIdx = 0; rIdx < RIBBON_ROWS; rIdx++) {
            const frac = rIdx / (RIBBON_ROWS - 1); // 0..1 top to bottom
            const offset = (1 - 2 * frac) * ribbonHalfW; // +halfW at top, -halfW at bottom
            const camber = Math.sin(frac * Math.PI) * 0.018; // Subtle convex peel curvature
            const vIdx = i * RIBBON_ROWS + rIdx;

            _pt.copy(_center).addScaledVector(_binormal, offset);

            outerAttr.setXYZ(
              vIdx,
              _pt.x + _normal.x * (0.02 + camber),
              _pt.y + _normal.y * (0.02 + camber),
              _pt.z + _normal.z * (0.02 + camber)
            );
            innerAttr.setXYZ(
              vIdx,
              _pt.x + _normal.x * (-0.008 + camber),
              _pt.y + _normal.y * (-0.008 + camber),
              _pt.z + _normal.z * (-0.008 + camber)
            );
          }
        }
      }

      outerAttr.needsUpdate = true;
      innerAttr.needsUpdate = true;
      outerPeelGeo.computeVertexNormals();
      innerPithGeo.computeVertexNormals();
    };

    let targetScrollProgress = 0;
    let currentScrollProgress = 0;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let lastDrawnPeel = -1;
    let isTabHidden = document.hidden;
    let headlineNdcY = 0.08;

    const measureHeadlineAlignment = () => {
      const h1 = document.querySelector('#home h1');
      if (!h1) return;
      const rect = h1.getBoundingClientRect();
      const scrollTop = window.scrollY;
      // Absolute document vertical center of the headline lines ("Digital / growth.")
      const isPhone = window.innerWidth < 640;
      const docY = rect.top + scrollTop + rect.height * (isPhone ? 0.36 : 0.48);
      const vh = Math.max(1, window.innerHeight);
      headlineNdcY = THREE.MathUtils.clamp(1 - (docY / vh) * 2, -0.35, 0.45);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const curY = window.scrollY;
      scrollVelocity = THREE.MathUtils.clamp((curY - lastScrollY) * 0.014, -1.0, 1.0);
      lastScrollY = curY;
      targetScrollProgress = THREE.MathUtils.clamp(curY / maxScroll, 0, 1);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (isMobileViewport) return;
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      measureHeadlineAlignment();
    };

    const handleVisibilityChange = () => {
      isTabHidden = document.hidden;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    if (!isMobileViewport) {
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
    }
    window.addEventListener('resize', handleResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    measureHeadlineAlignment();
    handleScroll();
    updatePeelRibbon(targetScrollProgress, 0, 0);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const handleContextRestored = () => {
      lastDrawnPeel = -1;
      updatePeelRibbon(currentScrollProgress, 0, 0);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const updateFrame = (delta: number, elapsed: number) => {
      if (isTabHidden) return;

      currentScrollProgress = THREE.MathUtils.damp(
        currentScrollProgress,
        targetScrollProgress,
        8.0,
        delta
      );
      scrollVelocity = THREE.MathUtils.damp(scrollVelocity, 0, 6.5, delta);
      smoothPointerX = THREE.MathUtils.damp(smoothPointerX, pointerX, 5, delta);
      smoothPointerY = THREE.MathUtils.damp(smoothPointerY, pointerY, 5, delta);

      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      const aspect = w / h;
      const halfH = camera.position.z * Math.tan(THREE.MathUtils.degToRad(fovDeg / 2));
      const halfW = halfH * aspect;

      const isPhone = w < 640;
      const isTablet = w >= 640 && w < 1024;

      const heroScale = isPhone ? 0.21 : isTablet ? 0.36 : 0.45;
      const floatScale = isPhone ? 0.19 : isTablet ? 0.26 : 0.32;

      const heroPosX = isPhone ? halfW * 0.65 : halfW * 0.56;
      const heroPosY = headlineNdcY * halfH;

      const floatPosX = isPhone ? halfW * 0.72 : halfW * 0.78;
      const floatPosY = isPhone ? -halfH * 0.66 : -halfH * 0.54;

      const transitionT = THREE.MathUtils.smoothstep(currentScrollProgress, 0.0, 0.2);

      const bobY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.5) * 0.04;
      lemonGroup.position.x = THREE.MathUtils.lerp(heroPosX, floatPosX, transitionT);
      lemonGroup.position.y = THREE.MathUtils.lerp(heroPosY, floatPosY, transitionT) + bobY;
      lemonGroup.scale.setScalar(THREE.MathUtils.lerp(heroScale, floatScale, transitionT));

      const baseSpin = prefersReducedMotion ? 0 : elapsed * 0.22;
      lemonGroup.rotation.y =
        baseSpin + currentScrollProgress * Math.PI * 3.2 + smoothPointerX * 0.32;
      lemonGroup.rotation.x = 0.18 + smoothPointerY * 0.16 + Math.sin(elapsed * 0.9) * 0.04;
      lemonGroup.rotation.z = -0.18 + Math.sin(currentScrollProgress * Math.PI) * 0.12;

      crownGroup.rotation.z = -currentScrollProgress * 0.25;

      if (
        Math.abs(currentScrollProgress - lastDrawnPeel) > 0.0005 ||
        currentScrollProgress > 0.02
      ) {
        lastDrawnPeel = currentScrollProgress;
        updatePeelRibbon(currentScrollProgress, elapsed, scrollVelocity);
      }

      renderer.render(scene, camera);
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      updateFrame(delta, elapsed);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      coreGeometry.dispose();
      coreMaterial.dispose();
      outerPeelGeo.dispose();
      outerPeelMat.dispose();
      innerPithGeo.dispose();
      innerPithMat.dispose();
      calyxGeo.dispose();
      calyxMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      pulpTexture.dispose();
      citrusAlbedo.dispose();
      citrusBump.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!webglReady) return null;

  return (
    <div
      className="fixed inset-0 z-20 pointer-events-none select-none overflow-hidden"
      aria-hidden="true"
    >
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
};
