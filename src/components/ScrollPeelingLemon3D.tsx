/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SPIRAL_TURNS = 4.25;
const RIBBON_ROWS = 7;

/**
 * Authentic botanical lemon radial profile:
 * - Rounded upper collar shoulder (v = 0..0.32)
 * - Full oval citrus belly (r ≈ 0.86 near v = 0.48)
 * - Gentle lower taper & concave neck pinch (v = 0.80..0.85)
 * - Distinct rounded lemon umbo / nipple (v = 0.88..1.0)
 */
function citrusRadius(v: number): number {
  const c = Math.max(0.0, Math.min(1.0, v));
  if (c <= 0.0005 || c >= 0.9995) return 0.0;

  const sinV = Math.sin(Math.PI * c);
  const oval = 0.86 * Math.pow(sinV, 0.77);
  const lowerTaper = 1 - 0.25 * Math.pow(Math.max(0, (c - 0.6) / 0.4), 1.55);
  const pinch = -0.072 * Math.exp(-Math.pow((c - 0.825) / 0.068, 2));
  const nipple =
    0.058 *
    Math.exp(-Math.pow((c - 0.915) / 0.048, 2)) *
    Math.sin(Math.PI * Math.min(1, (1 - c) / 0.14));

  return Math.max(0.0, oval * lowerTaper + pinch + nipple);
}

function citrusY(v: number): number {
  const c = Math.max(0.0, Math.min(1.0, v));
  const base = 1.1 * Math.cos(Math.PI * c);
  const nippleExtend = -0.115 * Math.pow(Math.max(0, (c - 0.78) / 0.22), 1.55);
  // Subtle natural collar dimple at the stem socket
  const stemDimple = -0.028 * Math.exp(-Math.pow(c / 0.075, 2));
  return base + nippleExtend + stemDimple;
}

/**
 * Organic 3D lemon surface point with subtle 5-lobe botanical ribs, natural curvature,
 * and gentle citrus skin undulation.
 */
function citrusSurfacePoint(
  v: number,
  phi: number,
  radialOffset: number,
  scale: number,
  target: THREE.Vector3
): THREE.Vector3 {
  const c = Math.max(0.0, Math.min(1.0, v));
  const rBase = citrusRadius(c) * scale;
  const yBase = citrusY(c) * scale;
  const midMask = Math.sin(Math.PI * c);

  const lobeMod = 1 + 0.016 * Math.sin(5 * phi + 0.35) * Math.pow(midMask, 1.3);
  const organicMod = 1 + 0.011 * Math.cos(3 * phi - c * 4.0) * Math.pow(midMask, 1.1);
  const skinWave = 1 + 0.0055 * Math.sin(9 * phi + c * 11.0) * Math.cos(6 * phi - c * 7.0) * midMask;
  const r = Math.max(0, rBase * lobeMod * organicMod * skinWave + radialOffset);

  const bendX = 0.042 * Math.sin(Math.PI * c) * Math.pow(c, 0.85) * scale;
  const bendZ = 0.018 * Math.sin(Math.PI * c * 1.35) * scale;

  target.set(r * Math.cos(phi) + bendX, yBase, r * Math.sin(phi) + bendZ);
  return target;
}

function citrusSurfaceNormal(
  v: number,
  phi: number,
  scale: number,
  target: THREE.Vector3
): THREE.Vector3 {
  const epsV = 0.004;
  const epsP = 0.008;
  const v1 = Math.max(0.001, v - epsV);
  const v2 = Math.min(0.999, v + epsV);

  const pV1 = new THREE.Vector3();
  const pV2 = new THREE.Vector3();
  const pP1 = new THREE.Vector3();
  const pP2 = new THREE.Vector3();
  const dV = new THREE.Vector3();
  const dP = new THREE.Vector3();

  citrusSurfacePoint(v1, phi, 0, scale, pV1);
  citrusSurfacePoint(v2, phi, 0, scale, pV2);
  citrusSurfacePoint(v, phi - epsP, 0, scale, pP1);
  citrusSurfacePoint(v, phi + epsP, 0, scale, pP2);

  dV.subVectors(pV2, pV1);
  dP.subVectors(pP2, pP1);
  target.crossVectors(dV, dP).normalize();
  return target;
}

interface CitrusPbrTextures {
  albedo: THREE.CanvasTexture;
  normal: THREE.DataTexture;
  roughness: THREE.DataTexture;
}

/**
 * Generates synchronized tactile citrus skin maps from a single toroidal heightfield:
 * - Vivid electric lemon-lime (#D4F631) albedo with subtle botanical mottling & pore AO
 * - Crisp tangent-space normal map of thousands of concave citrus oil-gland dimples
 * - Physically calibrated roughness map (glossy oil pores vs satin waxy ridges)
 */
function createCitrusPbrTextures(size = 512): CitrusPbrTextures {
  const height = new Float32Array(size * size);
  height.fill(0.76);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Gentle organic rind undulations (toroidal wrap)
  for (let i = 0; i < 42; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = (size / 512) * (24 + rand() * 42);
    const amp = (rand() - 0.45) * 0.14;
    const rCeil = Math.ceil(rad);

    for (let dy = -rCeil; dy <= rCeil; dy++) {
      const py = (((Math.floor(cy) + dy) % size) + size) % size;
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const px = (((Math.floor(cx) + dx) % size) + size) % size;
        const d2 = (dx * dx + dy * dy) / (rad * rad);
        if (d2 < 1) {
          const falloff = 1 - d2;
          height[py * size + px] += amp * falloff * falloff;
        }
      }
    }
  }

  // O(N) cellular peau d'orange citrus peel pebble grain
  const k1 = (Math.PI * 2 * 24) / size;
  const k2 = (Math.PI * 2 * 38) / size;
  for (let y = 0; y < size; y++) {
    const sy1 = Math.sin(y * k1);
    const cy2 = Math.cos(y * k2);
    for (let x = 0; x < size; x++) {
      const pebble =
        Math.sin(x * k1 + cy2 * 0.7) * Math.cos(y * k1 + Math.sin(x * k2) * 0.6) * 0.065 +
        Math.sin(x * k2 + y * k2) * sy1 * 0.035;
      height[y * size + x] += pebble;
    }
  }

  // Multi-scale concave citrus oil-gland dimples (pores with subtle glossy raised rims)
  const poreCount = size >= 1024 ? 5800 : size >= 512 ? 3600 : 1500;
  const scaleFactor = size / 512;
  for (let i = 0; i < poreCount; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rad = scaleFactor * (1.2 + rand() * 2.2);
    const depth = 0.3 + rand() * 0.32;
    const rCeil = Math.ceil(rad * 1.38);

    for (let dy = -rCeil; dy <= rCeil; dy++) {
      const py = (((Math.floor(cy) + dy) % size) + size) % size;
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const px = (((Math.floor(cx) + dx) % size) + size) % size;
        const distNorm = Math.sqrt(dx * dx + dy * dy) / rad;
        if (distNorm < 1.0) {
          const well = 1 - distNorm * distNorm;
          height[py * size + px] -= depth * well * well;
        } else if (distNorm < 1.38) {
          const rim = Math.sin(((distNorm - 1.0) / 0.38) * Math.PI);
          height[py * size + px] += depth * 0.22 * rim;
        }
      }
    }
  }

  // 1. Vibrant Saturated Lime-Lemon Albedo with natural botanical crown/umbo gradients & pore AO
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0.0, '#4c8f06');
    grad.addColorStop(0.09, '#7ac60a');
    grad.addColorStop(0.24, '#a6e112');
    grad.addColorStop(0.46, '#c2f01d');
    grad.addColorStop(0.68, '#b5e815');
    grad.addColorStop(0.87, '#82cc0b');
    grad.addColorStop(1.0, '#559c07');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle organic botanical lime mottling across skin
    for (let i = 0; i < 60; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = (size / 512) * (20 + rand() * 52);
      const patch = ctx.createRadialGradient(x, y, 0, x, y, r);
      const warmLime = rand() > 0.42;
      patch.addColorStop(0, warmLime ? 'rgba(212, 246, 49, 0.24)' : 'rgba(78, 152, 8, 0.22)');
      patch.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = patch;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const imgData = ctx.getImageData(0, 0, size, size);
    const pixels = imgData.data;
    for (let i = 0; i < size * size; i++) {
      const h = height[i];
      // Richer pore depth AO & crisp highlight lift on waxy ridges between pores
      const shade = THREE.MathUtils.clamp(0.76 + (h - 0.5) * 0.46, 0.58, 1.12);
      const pIdx = i * 4;
      pixels[pIdx] = Math.min(255, Math.round(pixels[pIdx] * shade * 0.96));
      pixels[pIdx + 1] = Math.min(255, Math.round(pixels[pIdx + 1] * Math.min(1.14, shade * 1.03)));
      pixels[pIdx + 2] = Math.min(255, Math.round(pixels[pIdx + 2] * (shade * 0.85)));
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const albedo = new THREE.CanvasTexture(canvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.needsUpdate = true;

  // 2. Crisp Tangent-Space Normal Map + 3. Roughness Map (Linear NoColorSpace)
  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const normalStrength = 6.8;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dhdx = (height[y * size + xp] - height[y * size + xm]) * normalStrength;
      const dhdy = (height[yp * size + x] - height[ym * size + x]) * normalStrength;

      const invLen = 1 / Math.sqrt(dhdx * dhdx + dhdy * dhdy + 1);
      const nx = -dhdx * invLen;
      const ny = -dhdy * invLen;
      const nz = invLen;

      const idx = (y * size + x) * 4;
      normalData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normalData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normalData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normalData[idx + 3] = 255;

      // Rough matte natural citrus zest texture (0.68 inside oil dimples, 0.94 on dry textured ridges)
      const hVal = THREE.MathUtils.clamp(height[y * size + x], 0.22, 0.96);
      const roughVal = Math.round(THREE.MathUtils.lerp(0.68, 0.94, (hVal - 0.22) / 0.74) * 255);
      roughData[idx] = roughVal;
      roughData[idx + 1] = roughVal;
      roughData[idx + 2] = roughVal;
      roughData[idx + 3] = 255;
    }
  }

  const normal = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  normal.wrapS = THREE.RepeatWrapping;
  normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(3.2, 2.4);
  normal.needsUpdate = true;

  const roughness = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughness.wrapS = THREE.RepeatWrapping;
  roughness.wrapT = THREE.RepeatWrapping;
  roughness.repeat.set(3.2, 2.4);
  roughness.needsUpdate = true;

  return { albedo, normal, roughness };
}

/**
 * Juicy radial carpel segments + glistening juice vesicle normal/albedo textures for inner core.
 */
function createPulpTexture(size = 512): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    ctx.fillStyle = '#9fe312';
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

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
      grad.addColorStop(0.0, '#eef7d4');
      grad.addColorStop(0.09, '#76c408');
      grad.addColorStop(0.32, '#a7e612');
      grad.addColorStop(0.55, '#d4f631');
      grad.addColorStop(0.91, '#76c408');
      grad.addColorStop(1.0, '#eef7d4');
      ctx.fillStyle = grad;
      ctx.fillRect(xStart, 0, segW, size);

      const bGrad = bCtx.createLinearGradient(xStart, 0, xStart + segW, 0);
      bGrad.addColorStop(0.0, '#303030');
      bGrad.addColorStop(0.18, '#a8a8a8');
      bGrad.addColorStop(0.5, '#d4d4d4');
      bGrad.addColorStop(0.82, '#a8a8a8');
      bGrad.addColorStop(1.0, '#303030');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(xStart, 0, segW, size);
    }

    // Translucent juice sacs / vesicles
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const rx = 1.6 + rand() * 3.4;
      const ry = 0.9 + rand() * 1.6;
      const ang = (rand() - 0.5) * 0.4;

      ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 224, 0.25)' : 'rgba(155, 206, 18, 0.24)';
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
      ctx.fill();

      bCtx.fillStyle = rand() > 0.4 ? 'rgba(235, 235, 235, 0.35)' : 'rgba(90, 90, 90, 0.3)';
      bCtx.beginPath();
      bCtx.ellipse(x, y, rx, ry, ang, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.needsUpdate = true;

  return { map, bump };
}

/**
 * Rich botanical citrus leaf albedo + bump texture with midrib & branching lateral veins.
 */
function createLeafTextures(size = 256): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (ctx && bCtx) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0.0, '#2d6d12');
    grad.addColorStop(0.35, '#4fa31a');
    grad.addColorStop(0.75, '#72c922');
    grad.addColorStop(1.0, '#458e18');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#7e7e7e';
    bCtx.fillRect(0, 0, size, size);

    // Central raised midrib vein
    ctx.strokeStyle = '#74ae28';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, 0);
    ctx.lineTo(size * 0.5, size);
    ctx.stroke();

    bCtx.strokeStyle = '#e6e6e6';
    bCtx.lineWidth = 5.5;
    bCtx.beginPath();
    bCtx.moveTo(size * 0.5, 0);
    bCtx.lineTo(size * 0.5, size);
    bCtx.stroke();

    // Fine branching citrus lateral veins
    ctx.strokeStyle = 'rgba(130, 184, 50, 0.38)';
    ctx.lineWidth = 1.6;
    bCtx.strokeStyle = 'rgba(215, 215, 215, 0.55)';
    bCtx.lineWidth = 2.0;

    for (let i = 1; i < 10; i++) {
      const y = (i / 10) * size;
      const drawVein = (targetCtx: CanvasRenderingContext2D) => {
        targetCtx.beginPath();
        targetCtx.moveTo(size * 0.5, y);
        targetCtx.quadraticCurveTo(size * 0.26, y + 8, size * 0.07, y + 22);
        targetCtx.moveTo(size * 0.5, y);
        targetCtx.quadraticCurveTo(size * 0.74, y + 8, size * 0.93, y + 22);
        targetCtx.stroke();
      };
      drawVein(ctx);
      drawVein(bCtx);
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.needsUpdate = true;

  return { map, bump };
}

/**
 * Custom seamless organic lemon mesh with explicit spiral UV coordinates and tangents.
 */
function createOrganicLemonShellGeometry(
  radialSegs: number,
  heightSegs: number,
  radialOffset: number,
  scale = 1
): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const vertCount = (heightSegs + 1) * (radialSegs + 1);
  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const spiralUVs = new Float32Array(vertCount * 2);
  const indices: number[] = [];
  const pt = new THREE.Vector3();

  for (let j = 0; j <= heightSegs; j++) {
    const v = j / heightSegs;
    for (let i = 0; i <= radialSegs; i++) {
      const u = i / radialSegs;
      const phi = u * Math.PI * 2;
      citrusSurfacePoint(v, phi, radialOffset, scale, pt);

      const idx = j * (radialSegs + 1) + i;
      positions[idx * 3] = pt.x;
      positions[idx * 3 + 1] = pt.y;
      positions[idx * 3 + 2] = pt.z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = 1 - v;
      spiralUVs[idx * 2] = u;
      spiralUVs[idx * 2 + 1] = v;

      if (j < heightSegs && i < radialSegs) {
        const a = j * (radialSegs + 1) + i;
        const b = a + 1;
        const c = (j + 1) * (radialSegs + 1) + i;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('aSpiralUV', new THREE.BufferAttribute(spiralUVs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  // Weld seam normals cleanly across phi = 0 / 2*PI so shading is 100% seamless
  const normals = geo.attributes.normal as THREE.BufferAttribute;
  const n0 = new THREE.Vector3();
  const n1 = new THREE.Vector3();
  for (let j = 0; j <= heightSegs; j++) {
    const idxStart = j * (radialSegs + 1);
    const idxEnd = idxStart + radialSegs;
    n0.fromBufferAttribute(normals, idxStart);
    n1.fromBufferAttribute(normals, idxEnd);
    n0.add(n1).normalize();
    normals.setXYZ(idxStart, n0.x, n0.y, n0.z);
    normals.setXYZ(idxEnd, n0.x, n0.y, n0.z);
  }
  normals.needsUpdate = true;

  geo.computeTangents();
  return geo;
}

/**
 * Curved botanical citrus leaf mesh with natural V-crease fold and gentle undulation,
 * arching outward outside the rind shoulder with zero clipping.
 */
function createBotanicalLeafGeometry(scaleLength = 1, scaleWidth = 1): THREE.BufferGeometry {
  const segsU = 18;
  const segsV = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segsU; i++) {
    const t = i / segsU;
    // Sleek lanceolate citrus leaf width tapering sharply to petiole base & pointed tip
    const width = Math.sin(Math.pow(t, 0.72) * Math.PI) * 0.22 * scaleWidth;

    // Buoyant upward-and-right arch perched cleanly above the crown shoulder (matching reference)
    const curveX = (0.01 + 0.68 * Math.pow(t, 0.88)) * scaleLength;
    const curveY = (0.04 + Math.sin(t * Math.PI * 0.9) * 0.18 - t * 0.01) * scaleLength;
    const curveZ = Math.sin(t * Math.PI) * 0.03 * scaleLength;

    for (let j = 0; j <= segsV; j++) {
      const wFrac = (j / segsV) * 2 - 1;
      const crease = Math.abs(wFrac) * 0.028 * scaleWidth;
      // Tilt blade gently toward the camera (+Z/-Y roll) so upper leaf face catches highlight cleanly
      const bladeX = -wFrac * width * 0.06;
      const bladeY = wFrac * width * 0.42 + crease * 0.75;
      const bladeZ = wFrac * width * 0.86;

      positions.push(curveX + bladeX, curveY + bladeY, curveZ + bladeZ);
      uvs.push(j / segsV, t);

      if (i < segsU && j < segsV) {
        const a = i * (segsV + 1) + j;
        const b = a + 1;
        const c = (i + 1) * (segsV + 1) + j;
        const d = c + 1;
        indices.push(a, b, c);
        indices.push(b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Closed 3D cross-section ribbon mesh (with rounded beveled edges joining outer peel to spongy pith).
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
      uvs[idx * 2] = u * 5;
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
    const stations = isMobileViewport ? 72 : 112;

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
    renderer.toneMappingExposure = 0.94;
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

    // Calibrated botanical studio rig preserving deep lime saturation & crisp dimple speculars
    const hemiLight = new THREE.HemisphereLight(0xdfff9a, 0x0d1a02, 0.56);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6d6, 1.48);
    keyLight.position.set(4.5, 5.2, 4.6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xb8ff1a, 1.85);
    rimLight.position.set(-4.6, 1.8, -3.2);
    scene.add(rimLight);

    const bounceLight = new THREE.DirectionalLight(0x8be014, 0.52);
    bounceLight.position.set(1.5, -4.5, 2.5);
    scene.add(bounceLight);

    const lemonGroup = new THREE.Group();
    scene.add(lemonGroup);

    const texRes = isMobileViewport ? 256 : 1024;
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const citrusPbr = createCitrusPbrTextures(texRes);
    citrusPbr.albedo.anisotropy = maxAniso;
    citrusPbr.normal.anisotropy = maxAniso;
    citrusPbr.roughness.anisotropy = maxAniso;

    const pulpMaps = createPulpTexture(isMobileViewport ? 256 : 512);
    pulpMaps.map.anisotropy = maxAniso;
    pulpMaps.bump.anisotropy = maxAniso;

    const leafMaps = createLeafTextures(isMobileViewport ? 256 : 512);
    leafMaps.map.anisotropy = maxAniso;
    leafMaps.bump.anisotropy = maxAniso;

    // 1. Sculpted 10-Segment Juicy Citrus Core (exposed underneath as the peel unravels)
    const corePoints: THREE.Vector2[] = [];
    const latheSteps = isMobileViewport ? 28 : 48;
    const radialSegments = isMobileViewport ? 44 : 72;
    for (let i = 0; i <= latheSteps; i++) {
      const v = i / latheSteps;
      corePoints.push(new THREE.Vector2(citrusRadius(v) * 0.86, citrusY(v) * 0.87));
    }
    const coreGeometry = new THREE.LatheGeometry(corePoints, radialSegments);
    const corePos = coreGeometry.attributes.position;
    for (let i = 0; i < corePos.count; i++) {
      const x = corePos.getX(i);
      const z = corePos.getZ(i);
      const r = Math.hypot(x, z);
      if (r > 0.02) {
        const theta = Math.atan2(z, x);
        // Sculpted 10 plump carpel segments with crisp septum grooves
        const segmentLobe = 1 - 0.036 * Math.pow(Math.abs(Math.sin(5 * theta)), 2.2);
        corePos.setX(i, x * segmentLobe);
        corePos.setZ(i, z * segmentLobe);
      }
    }
    coreGeometry.computeVertexNormals();

    const coreMaterial = new THREE.MeshPhysicalMaterial({
      map: pulpMaps.map,
      bumpMap: pulpMaps.bump,
      bumpScale: 0.032,
      color: 0xffffff,
      roughness: 0.16,
      metalness: 0.0,
      clearcoat: 0.94,
      clearcoatRoughness: 0.09,
      envMapIntensity: 0.72,
      emissive: 0x263102,
      emissiveIntensity: 0.14,
    });
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial);
    lemonGroup.add(coreMesh);

    // 2. Seamless Organic Outer Rind Shell + Sub-Rind Spongy White Pith Layer (trimmed smoothly via shader)
    const peelUniforms = {
      uPeelFront: { value: 0 },
      uSpiralTurns: { value: SPIRAL_TURNS },
    };

    const shellRadialSegs = isMobileViewport ? 48 : 84;
    const shellHeightSegs = isMobileViewport ? 56 : 88;

    const outerShellGeo = createOrganicLemonShellGeometry(shellRadialSegs, shellHeightSegs, 0.018, 1.0);
    const outerShellMat = new THREE.MeshPhysicalMaterial({
      map: citrusPbr.albedo,
      normalMap: citrusPbr.normal,
      normalScale: new THREE.Vector2(2.15, 2.15),
      roughnessMap: citrusPbr.roughness,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.2,
      clearcoat: 0.0,
      sheen: 0.26,
      sheenColor: new THREE.Color(0xd4f631),
      sheenRoughness: 0.85,
      envMapIntensity: 0.16,
      emissive: 0x355002,
      emissiveIntensity: 0.16,
      side: THREE.DoubleSide,
    });

    outerShellMat.onBeforeCompile = (shader) => {
      shader.uniforms.uPeelFront = peelUniforms.uPeelFront;
      shader.uniforms.uSpiralTurns = peelUniforms.uSpiralTurns;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec2 aSpiralUV;
          varying vec2 vSpiralUV;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vSpiralUV = aSpiralUV;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uPeelFront;
          uniform float uSpiralTurns;
          varying vec2 vSpiralUV;`
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          if (uPeelFront > 0.001) {
            float turnIdx = floor(uSpiralTurns * vSpiralUV.y - vSpiralUV.x + 0.5);
            float sVal = (turnIdx + vSpiralUV.x) / uSpiralTurns;
            if (sVal < uPeelFront) discard;
          }`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          if (uPeelFront > 0.001) {
            float turnIdx2 = floor(uSpiralTurns * vSpiralUV.y - vSpiralUV.x + 0.5);
            float sVal2 = (turnIdx2 + vSpiralUV.x) / uSpiralTurns;
            float edgeDist = sVal2 - uPeelFront;
            if (edgeDist >= 0.0 && edgeDist < 0.015) {
              diffuseColor.rgb = mix(vec3(0.95, 0.96, 0.87), diffuseColor.rgb, smoothstep(0.0, 0.015, edgeDist));
            }
          }`
        )
        .replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
          float sssRim = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.1);
          totalEmissiveRadiance += vec3(0.45, 0.78, 0.04) * sssRim * 0.44;`
        );
    };

    const outerShellMesh = new THREE.Mesh(outerShellGeo, outerShellMat);
    lemonGroup.add(outerShellMesh);

    const pithShellGeo = createOrganicLemonShellGeometry(shellRadialSegs, shellHeightSegs, 0.002, 0.992);
    const pithShellMat = new THREE.MeshStandardMaterial({
      color: 0xf4f5e0,
      bumpMap: citrusPbr.normal,
      bumpScale: 0.015,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    pithShellMat.onBeforeCompile = (shader) => {
      shader.uniforms.uPeelFront = peelUniforms.uPeelFront;
      shader.uniforms.uSpiralTurns = peelUniforms.uSpiralTurns;

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec2 aSpiralUV;
          varying vec2 vSpiralUV;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vSpiralUV = aSpiralUV;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float uPeelFront;
          uniform float uSpiralTurns;
          varying vec2 vSpiralUV;`
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          float turnIdx = floor(uSpiralTurns * vSpiralUV.y - vSpiralUV.x + 0.5);
          float sVal = (turnIdx + vSpiralUV.x) / uSpiralTurns;
          if (sVal < uPeelFront - 0.024) discard;`
        );
    };
    const pithShellMesh = new THREE.Mesh(pithShellGeo, pithShellMat);
    pithShellMesh.visible = false;
    lemonGroup.add(pithShellMesh);

    // 3. Detached 3D Curling Spiral Peel Ribbon (only rendered once scrolling starts peeling)
    const ribbonGroup = new THREE.Group();
    ribbonGroup.visible = false;
    lemonGroup.add(ribbonGroup);

    const outerRibbonGeo = createCurvedRibbonGeometry(stations, RIBBON_ROWS);
    const innerRibbonPithGeo = createCurvedRibbonGeometry(stations, RIBBON_ROWS);

    const ribbonOuterMat = new THREE.MeshPhysicalMaterial({
      map: citrusPbr.albedo,
      normalMap: citrusPbr.normal,
      normalScale: new THREE.Vector2(2.0, 2.0),
      roughnessMap: citrusPbr.roughness,
      roughness: 1.0,
      metalness: 0.0,
      specularIntensity: 0.2,
      clearcoat: 0.0,
      sheen: 0.24,
      sheenColor: new THREE.Color(0xd4f631),
      sheenRoughness: 0.85,
      envMapIntensity: 0.16,
      emissive: 0x355002,
      emissiveIntensity: 0.15,
      side: THREE.DoubleSide,
    });

    const ribbonPithMat = new THREE.MeshStandardMaterial({
      color: 0xf4f5e0,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });

    const outerRibbonMesh = new THREE.Mesh(outerRibbonGeo, ribbonOuterMat);
    const innerRibbonPithMesh = new THREE.Mesh(innerRibbonPithGeo, ribbonPithMat);
    outerRibbonMesh.frustumCulled = false;
    innerRibbonPithMesh.frustumCulled = false;
    ribbonGroup.add(outerRibbonMesh);
    ribbonGroup.add(innerRibbonPithMesh);

    // 4. Multi-Part Botanical Crown: 5-Sepal Star Calyx, Cut Woody-Green Stem, Primary & Bud Leaves + Dew Drop
    const crownAnchor = new THREE.Vector3();
    citrusSurfacePoint(0.0, 0, 0, 1.0, crownAnchor);
    const crownGroup = new THREE.Group();
    crownGroup.position.copy(crownAnchor);
    lemonGroup.add(crownGroup);

    const calyxDiscGeo = new THREE.CylinderGeometry(0.11, 0.08, 0.04, 10);
    const calyxMat = new THREE.MeshStandardMaterial({
      color: 0x5f9619,
      roughness: 0.62,
      metalness: 0.0,
    });
    const calyxDiscMesh = new THREE.Mesh(calyxDiscGeo, calyxMat);
    calyxDiscMesh.position.y = -0.005;
    crownGroup.add(calyxDiscMesh);

    // 5 star calyx sepals hugging top rind dimple
    const sepalShape = new THREE.Shape();
    sepalShape.moveTo(0, 0);
    sepalShape.quadraticCurveTo(0.045, 0.03, 0.015, 0.12);
    sepalShape.lineTo(0, 0.145);
    sepalShape.lineTo(-0.015, 0.12);
    sepalShape.quadraticCurveTo(-0.045, 0.03, 0, 0);
    const sepalGeo = new THREE.ExtrudeGeometry(sepalShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
    });
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + 0.2;
      const sepalHolder = new THREE.Group();
      sepalHolder.rotation.y = ang;
      const sepal = new THREE.Mesh(sepalGeo, calyxMat);
      sepal.rotation.x = Math.PI * 0.56;
      sepal.position.set(0, 0.01, 0.025);
      sepalHolder.add(sepal);
      crownGroup.add(sepalHolder);
    }

    // Fresh cut green stem with inner cut-wood tip disk
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.01, 0),
      new THREE.Vector3(0.012, 0.09, 0.004),
      new THREE.Vector3(0.036, 0.19, 0.008),
    ]);
    const stemGeo = new THREE.TubeGeometry(stemCurve, 10, 0.04, 10, false);
    const stemMat = new THREE.MeshStandardMaterial({
      color: 0x76ad24,
      roughness: 0.56,
      metalness: 0.0,
    });
    const stemMesh = new THREE.Mesh(stemGeo, stemMat);
    crownGroup.add(stemMesh);

    const stemCutGeo = new THREE.CircleGeometry(0.038, 12);
    const stemCutMat = new THREE.MeshStandardMaterial({
      color: 0xd0e68c,
      roughness: 0.72,
      metalness: 0.0,
    });
    const stemCutMesh = new THREE.Mesh(stemCutGeo, stemCutMat);
    stemCutMesh.position.set(0.037, 0.192, 0.008);
    stemCutMesh.rotation.set(-Math.PI * 0.44, 0, -0.26);
    crownGroup.add(stemCutMesh);

    // Slim petiole stalk attaching the single leaf cleanly to the stem
    const petioleGeo = new THREE.CylinderGeometry(0.013, 0.018, 0.1, 8);
    const petioleMesh = new THREE.Mesh(petioleGeo, calyxMat);
    petioleMesh.position.set(0.048, 0.105, 0.006);
    petioleMesh.rotation.z = -1.15;
    crownGroup.add(petioleMesh);

    // Single crisp botanical leaf perched cleanly above the upper-right shoulder
    const leafGeo = createBotanicalLeafGeometry(1.0, 1.0);
    const leafMat = new THREE.MeshPhysicalMaterial({
      map: leafMaps.map,
      bumpMap: leafMaps.bump,
      bumpScale: 0.022,
      color: 0xffffff,
      roughness: 0.56,
      metalness: 0.0,
      clearcoat: 0.18,
      clearcoatRoughness: 0.42,
      envMapIntensity: 0.32,
      side: THREE.DoubleSide,
    });
    const leafMesh = new THREE.Mesh(leafGeo, leafMat);
    leafMesh.position.set(0.025, 0.075, 0.005);
    leafMesh.rotation.set(0.18, -0.14, 0.05);
    crownGroup.add(leafMesh);

    // Subtle glistening water dewdrop resting on the upper leaf arch
    const dewGeo = new THREE.SphereGeometry(0.028, 16, 12);
    dewGeo.scale(1.1, 0.65, 0.9);
    const dewMat = new THREE.MeshPhysicalMaterial({
      color: 0xeaffd4,
      roughness: 0.04,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.88,
    });
    const dewMesh = new THREE.Mesh(dewGeo, dewMat);
    dewMesh.position.set(0.35, 0.225, 0.035);
    leafMesh.add(dewMesh);

    // Pre-allocated math helpers for zero GC inside render loop
    const _normal = new THREE.Vector3();
    const _seamNormal = new THREE.Vector3();
    const _anchor = new THREE.Vector3();
    const _center = new THREE.Vector3();
    const _pt = new THREE.Vector3();
    const _tangent = new THREE.Vector3();
    const _binormal = new THREE.Vector3();

    const updatePeelRibbon = (peelProgress: number, time: number, scrollVel: number) => {
      const front = THREE.MathUtils.clamp(peelProgress * 0.85, 0, 0.85);
      peelUniforms.uPeelFront.value = front;

      const isPeeling = front > 0.002;
      ribbonGroup.visible = isPeeling;
      pithShellMesh.visible = isPeeling;
      if (!isPeeling) return;

      const outerAttr = outerRibbonGeo.attributes.position as THREE.BufferAttribute;
      const innerAttr = innerRibbonPithGeo.attributes.position as THREE.BufferAttribute;
      const outerUV = outerRibbonGeo.attributes.uv as THREE.BufferAttribute;

      const phiFront = Math.PI * 2 * SPIRAL_TURNS * front;
      citrusSurfacePoint(front, phiFront, 0.018, 1.0, _anchor);
      citrusSurfaceNormal(front, phiFront, 1.0, _seamNormal);
      const rAnchor = Math.hypot(_anchor.x, _anchor.z);

      for (let i = 0; i <= stations; i++) {
        const fracI = i / stations;
        const s = fracI * front; // 0 (free curling tip) -> front (attached seam on fruit)
        const u = front - s; // Distance peeled away from the cut point

        // Smooth lift-off curve that tangentially connects to the cut seam when u -> 0
        const easeOut = 1 - Math.exp(-10 * u);
        const curlRadius = rAnchor + 0.34 * easeOut + 0.13 * Math.sin(u * 7.2) * Math.min(1, u * 4);
        const peelPhi = phiFront - u * Math.PI * 2 * SPIRAL_TURNS * 0.72;

        const swayX = Math.sin(time * 2.0 - u * 6.5) * 0.034 * u + scrollVel * u * 0.2;
        const swayZ = Math.cos(time * 1.7 - u * 5.8) * 0.034 * u;
        const dropY = _anchor.y - 0.68 * Math.pow(u, 0.85) - 0.06 * Math.sin(u * 8.0);

        const cosP = Math.cos(peelPhi);
        const sinP = Math.sin(peelPhi);

        // Lock center precisely to _anchor as u -> 0 so seam is watertight
        _center.set(
          THREE.MathUtils.lerp(_anchor.x, curlRadius * cosP + swayX, Math.min(1, easeOut * 1.4)),
          dropY,
          THREE.MathUtils.lerp(_anchor.z, curlRadius * sinP + swayZ, Math.min(1, easeOut * 1.4))
        );

        const ribbonHalfW = 0.165 * (0.85 + 0.22 * easeOut);
        _normal.set(cosP, 0.26 * easeOut, sinP).normalize();
        _normal.lerp(_seamNormal, Math.max(0, 1 - easeOut * 2.2)).normalize();
        _tangent.set(-sinP, -0.34, cosP).normalize();
        _binormal.crossVectors(_tangent, _normal).normalize();

        for (let rIdx = 0; rIdx < RIBBON_ROWS; rIdx++) {
          const frac = rIdx / (RIBBON_ROWS - 1);
          const offset = (1 - 2 * frac) * ribbonHalfW;
          const camber = Math.sin(frac * Math.PI) * 0.018;
          // Taper thickness smoothly at edges so outer skin wraps cleanly into spongy white pith
          const edgePinch = Math.sin(frac * Math.PI);
          const vIdx = i * RIBBON_ROWS + rIdx;

          _pt.copy(_center).addScaledVector(_binormal, offset);

          outerAttr.setXYZ(
            vIdx,
            _pt.x + _normal.x * (0.016 * edgePinch + camber),
            _pt.y + _normal.y * (0.016 * edgePinch + camber),
            _pt.z + _normal.z * (0.016 * edgePinch + camber)
          );
          innerAttr.setXYZ(
            vIdx,
            _pt.x + _normal.x * (-0.015 * edgePinch + camber * 0.55),
            _pt.y + _normal.y * (-0.015 * edgePinch + camber * 0.55),
            _pt.z + _normal.z * (-0.015 * edgePinch + camber * 0.55)
          );
          outerUV.setXY(vIdx, s * 5.2, frac);
        }
      }

      outerAttr.needsUpdate = true;
      innerAttr.needsUpdate = true;
      outerUV.needsUpdate = true;
      outerRibbonGeo.computeVertexNormals();
      innerRibbonPithGeo.computeVertexNormals();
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

      // Big, high-impact desktop centerpiece at scroll=0; shrinks smoothly on scroll into bottom-right safe margin
      const desktopHeroScale = THREE.MathUtils.clamp((w / 1440) * 0.86, 0.72, 0.92);
      const heroScale = isPhone ? 0.21 : isTablet ? 0.48 : desktopHeroScale;
      const floatScale = isPhone ? 0.14 : isTablet ? 0.16 : 0.17;

      const heroPosX = isPhone ? halfW * 0.65 : isTablet ? halfW * 0.56 : halfW * 0.54;
      const heroPosY = isPhone
        ? headlineNdcY * halfH
        : isTablet
          ? headlineNdcY * halfH * 0.7
          : THREE.MathUtils.clamp(headlineNdcY * halfH * 0.45, -halfH * 0.14, halfH * 0.12);

      const floatPosX = isPhone ? halfW * 0.8 : isTablet ? halfW * 0.86 : halfW * 0.89;
      const floatPosY = isPhone ? -halfH * 0.7 : isTablet ? -halfH * 0.72 : -halfH * 0.74;

      const transitionT = THREE.MathUtils.smoothstep(currentScrollProgress, 0.01, 0.16);

      const bobY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.45) * 0.038;
      lemonGroup.position.x = THREE.MathUtils.lerp(heroPosX, floatPosX, transitionT);
      lemonGroup.position.y = THREE.MathUtils.lerp(heroPosY, floatPosY, transitionT) + bobY;
      lemonGroup.scale.setScalar(THREE.MathUtils.lerp(heroScale, floatScale, transitionT));

      // Diagonal lemon orientation matching real fruit reference + smooth scroll rotation
      const baseSpin = prefersReducedMotion ? 0 : elapsed * 0.18;
      lemonGroup.rotation.y =
        baseSpin + currentScrollProgress * Math.PI * 3.1 + smoothPointerX * 0.34;
      lemonGroup.rotation.x = 0.2 + smoothPointerY * 0.16 + Math.sin(elapsed * 0.9) * 0.035;
      lemonGroup.rotation.z = -0.44 + Math.sin(currentScrollProgress * Math.PI) * 0.14;

      crownGroup.rotation.z = -currentScrollProgress * 0.22;

      if (
        Math.abs(currentScrollProgress - lastDrawnPeel) > 0.0005 ||
        currentScrollProgress > 0.015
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
      outerShellGeo.dispose();
      outerShellMat.dispose();
      pithShellGeo.dispose();
      pithShellMat.dispose();
      outerRibbonGeo.dispose();
      ribbonOuterMat.dispose();
      innerRibbonPithGeo.dispose();
      ribbonPithMat.dispose();
      calyxDiscGeo.dispose();
      sepalGeo.dispose();
      calyxMat.dispose();
      stemGeo.dispose();
      stemMat.dispose();
      stemCutGeo.dispose();
      stemCutMat.dispose();
      petioleGeo.dispose();
      leafGeo.dispose();
      leafMat.dispose();
      dewGeo.dispose();
      dewMat.dispose();
      pulpMaps.map.dispose();
      pulpMaps.bump.dispose();
      citrusPbr.albedo.dispose();
      citrusPbr.normal.dispose();
      citrusPbr.roughness.dispose();
      leafMaps.map.dispose();
      leafMaps.bump.dispose();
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
