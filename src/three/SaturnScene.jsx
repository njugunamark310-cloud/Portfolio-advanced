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