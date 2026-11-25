import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const VERT = /* glsl */ `
  uniform float uTime;
  attribute float aSeed;
  varying float vAlpha;
  void main() {
    float life = fract(uTime * (0.16 + 0.08 * fract(aSeed * 7.1)) + aSeed);
    vec3 p = position;
    p.y += life * 0.3;
    p.x += sin(uTime * 0.7 + aSeed * 40.0) * 0.03 * life;
    p.z += cos(uTime * 0.6 + aSeed * 23.0) * 0.03 * life;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = 70.0 * (0.5 + life) / -mvPosition.z;
    vAlpha = smoothstep(0.0, 0.2, life) * (1.0 - smoothstep(0.5, 1.0, life));
  }
`
const FRAG = /* glsl */ `
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(clamp(1.0 - r, 0.0, 1.0), 2.0);
    gl_FragColor = vec4(0.95, 0.93, 0.88, a * vAlpha * 0.22);
  }
`
const COUNT = 7

/**
 * 찻잔 하나에서 오르는 가는 김. core/world/Steam은 탕을 덮는 큰 김이라 잔 크기에는 맞지 않는다.
 * 부모(찻잔 바디)를 따라다닌다. reduceMotion이면 멈춘 채 옅게 남는다.
 */
export function Wisp({ position, reduceMotion }: { position: [number, number, number]; reduceMotion: boolean }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(Float32Array.from({ length: COUNT }, (_, i) => (i + 0.37) / COUNT), 1))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.15, 0), 0.4)
    return g
  }, [])
  const mat = useRef(
    new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uTime: { value: 0 } }, transparent: true, depthWrite: false }),
  )
  useFrame((_, dt) => {
    if (!reduceMotion) mat.current.uniforms.uTime.value += dt
  })
  return <points position={position} geometry={geo} material={mat.current} renderOrder={3} />
}
