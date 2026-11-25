/**
 * 궁궐의 밤공기 — 달 없는 여름밤(docs/space-palace-plan.md 6절). 달은 물에만 비친다.
 * 0단계: 마당이 보일 만큼의 하늘빛만 둔다. 초롱·창호 빛은 2단계에서 구역이 맡는다.
 */
export function PalaceAtmosphere() {
  return (
    <>
      <color attach="background" args={['#070a12']} />
      <fog attach="fog" args={['#0b0f1a', 18, 90]} />
      <ambientLight intensity={0.35} color="#9fb0d0" />
      <hemisphereLight args={['#7f93c0', '#1a1712', 0.6]} />
      <directionalLight position={[-18, 30, 12]} intensity={0.5} color="#b8c6e6" />
    </>
  )
}
