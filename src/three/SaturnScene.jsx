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