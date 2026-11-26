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
/* Saturn and friends */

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

/** A field of tiny rocks on a flat disc. Used for ring dust and the outer belt. */
function RockField({ count, inner, outer, thickness, size, speed, gap = null, hsl = [0.09, 0.25, 0.3] }) {
  const ref = useRef()

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D()
    const col = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      let r = inner + Math.random() * (outer - inner)
      if (gap) {
        const t = (r - inner) / (outer - inner)
        if (t > gap[0] && t < gap[1]) r += (gap[1] - gap[0]) * (outer - inner)
      }
      dummy.position.set(Math.cos(a) * r, (Math.random() - 0.5) * thickness, Math.sin(a) * r)
      dummy.scale.setScalar(size[0] + Math.random() * (size[1] - size[0]))
      dummy.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
      col.setHSL(hsl[0], hsl[1], hsl[2] + Math.random() * 0.3)
      ref.current.setColorAt(i, col)
    }
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.instanceColor.needsUpdate = true
  }, [count, inner, outer, thickness, size, gap, hsl])

  useFrame((_, d) => {
    if (ref.current) ref.current.rotation.y += d * speed
  })

  return (
    <instancedMesh ref={ref} args={[null, null, count]}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  )
}

function Moon({ distance, speed, size, color, tilt = 0, offset = 0, emissive = '#000' }) {
  const pivot = useRef()
  const mesh = useRef()
  useFrame((_, d) => {
    pivot.current.rotation.y += d * speed
    mesh.current.rotation.y += d * 0.3
  })
  return (
    <group rotation={[tilt, 0, 0]}>
      <group ref={pivot} rotation={[0, offset, 0]}>
        <mesh position={[distance, 0, 0]} ref={mesh}>
          <sphereGeometry args={[size, 32, 32]} />
          <meshStandardMaterial color={color} roughness={0.9} emissive={emissive} emissiveIntensity={0.15} />
        </mesh>
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[distance - 0.003, distance + 0.003, 128]} />
        <meshBasicMaterial color="#6e91ff" transparent opacity={0.12} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

function Saturn({ input }) {
  const planet = useRef()
  const system = useRef()

  const planetTex = useMemo(makePlanetTexture, [])
  const ringTex = useMemo(makeRingTexture, [])

  // remap ring UVs from planar to radial so the texture runs inner → outer
  const ringGeo = useMemo(() => {
    const g = new THREE.RingGeometry(RING_INNER, RING_OUTER, 256, 1)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      uv.setXY(i, (v.length() - RING_INNER) / (RING_OUTER - RING_INNER), 0.5)
    }
    return g
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const sp = input.current.sp
    // the planet turns on its own and also spins as you scroll
    planet.current.rotation.y = t * 0.05 + sp * 2.4
    // slow tilt change while scrolling + gentle float
    system.current.rotation.x = 0.35 + sp * 0.25
    system.current.position.y = Math.sin(t * 0.4) * 0.05
  })

  return (
    <group ref={system} rotation={[0.35, 0, -0.38]}>
      <mesh ref={planet} castShadow receiveShadow>
        <sphereGeometry args={[1.15, 96, 96]} />
        <meshStandardMaterial map={planetTex} roughness={0.9} metalness={0.02} />
      </mesh>
      <Atmosphere />

      {/* rings: they cast a striped shadow on the planet and receive the planet's shadow */}
      <mesh geometry={ringGeo} rotation={[-Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <meshStandardMaterial
          map={ringTex}
          side={THREE.DoubleSide}
          transparent
          depthWrite={false}
          roughness={0.95}
        />
        <meshDepthMaterial
          attach="customDepthMaterial"
          depthPacking={THREE.RGBADepthPacking}
          map={ringTex}
          alphaTest={0.35}
        />
      </mesh>

      <RockField
        count={1800}
        inner={RING_INNER + 0.05}
        outer={RING_OUTER - 0.05}
        thickness={0.03}
        size={[0.006, 0.024]}
        speed={0.03}
        gap={[0.6, 0.66]}
        hsl={[0.1, 0.25, 0.45]}
      />

      {/* faint outer asteroid belt — adds depth when the camera swings past */}
      <RockField
        count={2600}
        inner={5.4}
        outer={7.8}
        thickness={0.35}
        size={[0.01, 0.04]}
        speed={0.012}
        hsl={[0.07, 0.18, 0.18]}
      />

      <Moon distance={3.3} speed={0.35} size={0.12} color="#d9a15a" emissive="#ff9a3c" offset={1} tilt={0.05} />
      <Moon distance={3.9} speed={0.22} size={0.07} color="#e8f0ff" emissive="#9ec3ff" offset={3.4} tilt={-0.08} />
      <Moon distance={4.6} speed={0.14} size={0.09} color="#9a8f84" offset={5.1} tilt={0.12} />
    </group>
  )
}

/* Deep space */
function Nebula() {
  const blue = useMemo(() => makeGlowTexture('90,120,255'), [])
  const violet = useMemo(() => makeGlowTexture('170,90,255'), [])
  const teal = useMemo(() => makeGlowTexture('60,200,220'), [])
  const rose = useMemo(() => makeGlowTexture('255,110,160'), [])
  const props = (map, opacity = 1) => ({
    map, opacity, transparent: true, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending,
  })
  return (
    <group>
      <sprite position={[-24, 8, -40]} scale={[50, 50, 1]}><spriteMaterial {...props(violet)} /></sprite>
      <sprite position={[26, -12, -45]} scale={[58, 58, 1]}><spriteMaterial {...props(blue)} /></sprite>
      <sprite position={[6, 18, -55]} scale={[44, 44, 1]}><spriteMaterial {...props(teal, 0.6)} /></sprite>
      <sprite position={[-30, -20, -35]} scale={[40, 40, 1]}><spriteMaterial {...props(rose, 0.35)} /></sprite>
      <sprite position={[34, 14, -30]} scale={[36, 36, 1]}><spriteMaterial {...props(violet, 0.4)} /></sprite>
    </group>
  )
}

function ShootingStar({ delay = 0 }) {
  const ref = useRef()
  const state = useRef({ t: -delay, from: new THREE.Vector3(), dir: new THREE.Vector3() })

  const reset = () => {
    const s = state.current
    s.from.set((Math.random() - 0.3) * 24, 4 + Math.random() * 7, -8 - Math.random() * 8)
    s.dir.set(-1 - Math.random(), -0.5 - Math.random() * 0.5, 0).normalize()
    s.t = -(2 + Math.random() * 6)
  }

  useFrame((_, d) => {
    const s = state.current
    s.t += d
    if (s.t < 0) {
      ref.current.visible = false
      return
    }
    if (s.t > 1.2) return reset()
    ref.current.visible = true
    ref.current.position.copy(s.from).addScaledVector(s.dir, s.t * 16)
    ref.current.rotation.z = Math.atan2(s.dir.y, s.dir.x)
    ref.current.material.opacity = Math.sin((s.t / 1.2) * Math.PI)
  })

  return (
    <mesh ref={ref} visible={false}>
      <planeGeometry args={[2.6, 0.03]} />
      <meshBasicMaterial color="#cfe0ff" transparent blending={THREE.AdditiveBlending} toneMapped={false} fog={false} />
    </mesh>
  )
}

/**Everything far away drifts and turns as you scroll */

function Cosmos({ input }) {
  const group = useRef()
  useFrame((state, d) => {
    const sp = input.current.sp
    group.current.rotation.y = sp * 0.7 + state.clock.elapsedTime * 0.004
    group.current.rotation.x = sp * 0.18
  })
  return (
    <group ref={group}>
      <Stars radius={90} depth={60} count={4000} factor={4} saturation={0.5} fade speed={0.6} />
      <Nebula />
      <Sparkles count={240} scale={[18, 12, 18]} size={2} speed={0.25} opacity={0.8} color="#a9c8ff" />
      <Sparkles count={110} scale={[12, 9, 12]} size={5} speed={0.15} opacity={0.5} color="#6e91ff" />
      <Sparkles count={40} scale={[12, 7, 12]} size={6} speed={0.1} opacity={0.5} color="#ffcf8a" />
    </group>
  )
}

/* code for the camera */
/*  Camera: scroll-driven fly-through                                 */
/*                                                                    */
/*  Saturn stays at the origin. The camera orbits it and aims at a    */
/*  point beside it, which slides the planet around the screen:       */
/*    x  → where the planet sits horizontally (fraction of view width)*/
/*    y  → vertical offset (fraction of view height)                  */
/*    d  → distance, az/el → orbit angles                             */

const KEYS = [
  { p: 0.0,  x: -0.24, y: 0.0,   d: 8.4, az: -0.18, el: 0.14 }, // hero: planet on the right
  { p: 0.33, x: -0.27, y: -0.04, d: 5.4, az: 0.55,  el: 0.28 }, // swoop in, rings sweep past
  { p: 0.66, x: 0.0,   y: 0.14,  d: 7.6, az: -0.45, el: -0.06 }, // pull back, centered
  { p: 1.0,  x: 0.0,   y: 0.3,   d: 3.5, az: 0.1,   el: 0.62 },  // finale: huge, looking over the rings
]

const smooth = (t) => t * t * (3 - 2 * t)

function sampleKeys(p) {
  let i = 0
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++
  const a = KEYS[i]
  const b = KEYS[i + 1]
  const t = smooth(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p), 0, 1))
  const L = (k) => a[k] + (b[k] - a[k]) * t
  return { x: L('x'), y: L('y'), d: L('d'), az: L('az'), el: L('el') }
}

function CameraRig({ input, reduced }) {
  useFrame((state, delta) => {
    const s = input.current
    const t = state.clock.elapsedTime

 // smooth the raw scroll value so motion feels cinematic, not jittery
    s.sp = THREE.MathUtils.damp(s.sp, s.scroll, reduced ? 20 : 3, delta)
    const k = sampleKeys(s.sp)

    // intro: start far away and ease in
    const intro = reduced ? 1 : Math.min(t / 3.2, 1)
    const ie = 1 - Math.pow(1 - intro, 4)

    const aspect = state.size.width / state.size.height
    const narrow = aspect < 1
    const dist = k.d * (narrow ? 1 + (1 - aspect) * 1.5 : 1) * (1 + (1 - ie) * 1.2)
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(state.camera.fov / 2)) * dist
    const visW = visH * aspect

    const tx = k.x * (narrow ? 0.35 : 1) * visW + s.mx * 0.25
    const ty = k.y * visH + s.my * 0.15
    const az = k.az + s.mx * 0.12 + Math.sin(t * 0.1) * 0.03
    const el = k.el + s.my * 0.06

    state.camera.position.set(
      tx + Math.sin(az) * Math.cos(el) * dist,
      ty + Math.sin(el) * dist,
      Math.cos(az) * Math.cos(el) * dist
    )
    state.camera.lookAt(tx, ty, 0)
  })
  return null
}

/* Root */
export default function SaturnScene() {
  // scroll / mouse live in a ref so nothing re-renders
  const input = useRef({ scroll: 0, sp: 0, mx: 0, my: 0 })
  const [dpr, setDpr] = useState(1.5)

  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    []
  )

  useEffect(() => {
    const s = input.current
    const root = document.documentElement

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      s.scroll = max > 0 ? THREE.MathUtils.clamp(window.scrollY / max, 0, 1) : 0
      root.style.setProperty('--scroll', s.scroll.toFixed(4))
    }
    const move = (e) => {
      s.mx = (e.clientX / window.innerWidth) * 2 - 1
      s.my = -((e.clientY / window.innerHeight) * 2 - 1)
      root.style.setProperty('--mx', `${e.clientX}px`)
      root.style.setProperty('--my', `${e.clientY}px`)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('pointermove', move, { passive: true })
    const ro = new ResizeObserver(update)
    ro.observe(document.body)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('pointermove', move)
      ro.disconnect()
    }
  }, [])

  return (
    <div className="saturn-bg" aria-hidden="true">
      <Canvas
        shadows
        camera={{ position: [0, 1, 16], fov: 45, near: 0.1, far: 200 }}
        dpr={[1, dpr]}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />

        <color attach="background" args={[BG]} />
        <fog attach="fog" args={[BG, 30, 90]} />

        <ambientLight intensity={0.22} />
        <directionalLight
          position={[6, 3, 5]}
          intensity={3.4}
          color="#fff1dc"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-3.4}
          shadow-camera-right={3.4}
          shadow-camera-top={3.4}
          shadow-camera-bottom={-3.4}
          shadow-camera-near={1}
          shadow-camera-far={20}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />
        <pointLight position={[-5, -2, -3]} intensity={5} color="#527bff" />

        <Cosmos input={input} />
        <ShootingStar delay={1} />
        <ShootingStar delay={4} />
        <ShootingStar delay={7} />

        <Saturn input={input} />
        <CameraRig input={input} reduced={reduced} />
      </Canvas>
    </div>
  )
}
