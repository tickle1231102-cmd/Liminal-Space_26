import { useCallback, useEffect, useState } from 'react'
import { GameCanvas } from './GameCanvas'
import { TouchControls } from './TouchControls'
import {
  loadComfortSettings,
  saveComfortSettings,
  type ComfortSettings,
} from './comfort'
import { detectPlatform, isTouchPrimary } from './platform'
import { SPACES, getSpace, loadSpaceId, saveSpaceId } from '../spaces/registry'
import { SpaceSelect } from './SpaceSelect'
import {
  bindDesktopInput,
  exitPointerLock,
  pressReseed,
  requestPointerLock,
  setLookSensitivity,
} from '../core/input/controls'

export function App() {
  const [started, setStarted] = useState(false)
  const [audioEnabled, setAudioEnabled] = useState(false)
  const [comfort, setComfort] = useState<ComfortSettings>(() => loadComfortSettings())
  const [spaceId, setSpaceId] = useState(() => loadSpaceId())
  const space = getSpace(spaceId)
  // 공간 전환 페이지. 주소 끝에 #spaces 를 붙이면 바로 열린다.
  const [selecting, setSelecting] = useState(() => window.location.hash === '#spaces')
  const [pointerLocked, setPointerLocked] = useState(false)
  const platform = detectPlatform()
  const touch = isTouchPrimary()

  useEffect(() => {
    setLookSensitivity(comfort.lookSensitivity)
    saveComfortSettings(comfort)
  }, [comfort])

  useEffect(() => {
    if (!started || touch) return
    return bindDesktopInput(document.body)
  }, [started, touch])

  // Esc로 풀린 포인터 락을 화면 클릭으로 다시 잡는다 (버튼 클릭은 제외).
  useEffect(() => {
    if (!started || touch || selecting) return

    const onLockChange = () => setPointerLocked(document.pointerLockElement != null)
    const onClick = (e: MouseEvent) => {
      if (document.pointerLockElement) return
      if ((e.target as HTMLElement | null)?.closest('button')) return
      requestPointerLock(document.body)
    }

    onLockChange()
    document.addEventListener('pointerlockchange', onLockChange)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange)
      document.removeEventListener('click', onClick)
    }
  }, [started, touch, selecting])

  const openSelect = useCallback(() => {
    exitPointerLock()
    setSelecting(true)
  }, [])

  const closeSelect = useCallback(() => {
    setSelecting(false)
    if (window.location.hash === '#spaces') {
      try {
        window.history.replaceState(null, '', window.location.pathname + window.location.search)
      } catch {
        // 주소를 바꿀 수 없는 셸에서는 그대로 둔다
      }
    }
    if (started && !touch) requestPointerLock(document.body)
  }, [started, touch])

  const selectSpace = useCallback(
    (id: string) => {
      if (id !== spaceId) {
        setSpaceId(id)
        saveSpaceId(id)
      }
      closeSelect()
    },
    [spaceId, closeSelect],
  )

  // Tab으로 공간 전환 페이지를 연다 (열린 동안의 Tab은 카드 사이 포커스 이동).
  useEffect(() => {
    if (selecting) return
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Tab') return
      e.preventDefault()
      openSelect()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selecting, openSelect])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'F3') {
        setComfort((c) => ({ ...c, showFps: !c.showFps }))
      }
      if (e.code === 'BracketLeft') {
        setComfort((c) => ({
          ...c,
          fov: Math.max(55, c.fov - 2),
        }))
      }
      if (e.code === 'BracketRight') {
        setComfort((c) => ({
          ...c,
          fov: Math.min(90, c.fov + 2),
        }))
      }
      if (e.code === 'KeyM') {
        setComfort((c) => ({ ...c, reduceMotion: !c.reduceMotion }))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const begin = () => {
    setStarted(true)
    setAudioEnabled(true)
    if (!touch) requestPointerLock(document.body)
  }

  return (
    <div className="app-shell">
      <GameCanvas
        key={space.id}
        comfort={comfort}
        audioEnabled={audioEnabled}
        started={started && !selecting}
        space={space}
      />
      <TouchControls enabled={started && !selecting} />

      {selecting && (
        <SpaceSelect
          spaces={SPACES}
          currentId={space.id}
          touch={touch}
          onSelect={selectSpace}
          onClose={closeSelect}
        />
      )}

      {!started && !selecting && (
        <div
          className="hud-overlay"
          role="button"
          tabIndex={0}
          onClick={begin}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') begin()
          }}
        >
          <div className="hud-overlay-card">
            <h1>{space.title}</h1>
            {space.intro.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>
              {touch
                ? '탭해서 입장 — 스틱 이동 · 드래그 시점 · JUMP / E'
                : `WASD 이동 · Space 점프 · 마우스 시점 · E ${space.interactVerb} · R 재시드`}
            </p>
            <button
              type="button"
              className="hud-button"
              style={{ marginTop: '0.4rem' }}
              onClick={(e) => {
                e.stopPropagation()
                openSelect()
              }}
            >
              다른 공간 ({SPACES.length}){touch ? '' : ' · Tab'}
            </button>
            <p style={{ opacity: 0.45, fontSize: '0.8rem' }}>
              platform: {platform} · [ ] FOV · M reduce motion · F3 FPS
            </p>
          </div>
        </div>
      )}

      {started && !touch && !pointerLocked && !selecting && (
        <div className="hud-resume">드래그로 둘러보기 · 클릭하면 마우스 잠금 · Esc로 해제</div>
      )}

      {started && !selecting && (
        <div className="hud-topbar">
          <button type="button" className="hud-button" onClick={openSelect}>
            공간
          </button>
          <button type="button" className="hud-button" onClick={() => pressReseed()}>
            RESEED
          </button>
        </div>
      )}
    </div>
  )
}
