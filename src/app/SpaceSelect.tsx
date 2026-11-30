import { useEffect } from 'react'
import type { SpaceDefinition } from '../spaces/types'

type SpaceSelectProps = {
  spaces: SpaceDefinition[]
  currentId: string
  touch: boolean
  onSelect: (id: string) => void
  onClose: () => void
}

/**
 * 공간 전환 페이지. registry의 모든 공간을 한 화면에 나열한다 —
 * 새 공간은 SPACES에 추가하기만 하면 여기 나온다.
 */
export function SpaceSelect({ spaces, currentId, touch, onSelect, onClose }: SpaceSelectProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        onClose()
        return
      }
      const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code)
      const picked = digit ? spaces[Number(digit[1]) - 1] : undefined
      if (picked) onSelect(picked.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [spaces, onSelect, onClose])

  return (
    <div
      className="space-select"
      role="dialog"
      aria-modal="true"
      aria-label="공간 선택"
      onClick={onClose}
    >
      <div className="space-select-panel" onClick={(e) => e.stopPropagation()}>
        <header className="space-select-header">
          <h2>공간 선택</h2>
          <button type="button" className="hud-button" onClick={onClose}>
            닫기
          </button>
        </header>
        <ol className="space-select-list">
          {spaces.map((s, i) => {
            const current = s.id === currentId
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className="space-card"
                  aria-current={current ? 'true' : undefined}
                  onClick={() => onSelect(s.id)}
                >
                  <span className="space-card-index">{String(i + 1).padStart(2, '0')}</span>
                  <span className="space-card-body">
                    <span className="space-card-name">{s.name}</span>
                    <span className="space-card-intro">{s.intro[0]}</span>
                  </span>
                  {current && <span className="space-card-current">지금 여기</span>}
                </button>
              </li>
            )
          })}
        </ol>
        <p className="space-select-hint">
          {touch ? '탭해서 이동' : '숫자 키로 바로 이동 · Esc 닫기'}
        </p>
      </div>
    </div>
  )
}
