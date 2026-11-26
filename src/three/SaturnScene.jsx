import { Canvas, useFrame } from '@react-three/fiber'
import { Stars, Sparkles, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { useRef, useMemo, useLayoutEffect, useEffect, useState } from 'react'

const BG = '#03050b'
const RING_INNER = 1.5
const RING_OUTER = 2.7

function makePlanetTexture() {
  const w = 1024
  const h = 512
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')

   const grad = ctx.createLinearGradient(0, 0, 0, h)
  const stops = [
    '#8d7350', '#c9a875', '#e2c896', '#b99263', '#d8b985',
    '#a8845a', '#e6cf9f', '#c4a06e', '#ddc08c', '#9c7a52', '#7d6445',
  ]
  stops.forEach((s, i) => grad.addColorStop(i / (stops.length - 1), s))
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  for (let i = 0; i < 110; i++) {
    const y = Math.random() * h
    const th = 1 + Math.random() * 7
    ctx.fillStyle = `rgba(${Math.random() > 0.5 ? '255,240,210' : '70,45,20'},${0.04 + Math.random() * 0.09})`
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + i) * 2.5)
    for (let x = w; x >= 0; x -= 32) ctx.lineTo(x, y + th + Math.sin(x * 0.02 + i) * 2.5)
    ctx.closePath()
    ctx.fill()
  }

  // a few soft storm swirls
  for (let i = 0; i < 6; i++) {
    const x = Math.random() * w
    const y = h * (0.3 + Math.random() * 0.4)
    const g = ctx.createRadialGradient(x, y, 0, x, y, 30 + Math.random() * 30)
    g.addColorStop(0, 'rgba(255,235,200,0.18)')
    g.addColorStop(1, 'rgba(255,235,200,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - 80, y - 80, 160, 160)
  }

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function makeRingTexture() {
  const w = 1024
  const h = 4
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(w, h)

  for (let x = 0; x < w; x++) {
    const t = x / (w - 1)
    let a =
      t < 0.12 ? 0.18 :
      t < 0.6 ? 0.55 + 0.4 * Math.sin(t * 9) :
      t < 0.66 ? 0.04 :                       // Cassini division
      t < 0.92 ? 0.62 : 0.2
    a += Math.sin(t * 180) * 0.07 + Math.sin(t * 520) * 0.05 + (Math.random() - 0.5) * 0.08
    a = Math.max(0, Math.min(1, a))
    if (Math.abs(t - 0.88) < 0.006) a *= 0.15  // Encke gap

    const shade = 0.78 + Math.sin(t * 60) * 0.1
    for (let y = 0; y < h; y++) {
      const i = (y * w + x) * 4
      img.data[i] = 225 * shade
      img.data[i + 1] = 200 * shade
      img.data[i + 2] = 160 * shade
      img.data[i + 3] = a * 255
    }
  }
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeGlowTexture(color = '120,150,255') {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, `rgba(${color},0.55)`)
  g.addColorStop(0.4, `rgba(${color},0.15)`)
  g.addColorStop(1, `rgba(${color},0)`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function Atmosphere() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            float i = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.5);
            gl_FragColor = vec4(1.0, 0.82, 0.55, 1.0) * clamp(i, 0.0, 1.0) * 1.6;
          }
        `,
      }),
    []
  )
  return (
    <mesh scale={1.18} material={material}>
      <sphereGeometry args={[1.15, 64, 64]} />
    </mesh>
  )
}