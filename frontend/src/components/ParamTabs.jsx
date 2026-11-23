import { useEffect, useRef, useState } from 'react'

const NAV_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End']

/**
 * Compact, width-flexible tab strip used inside the parameter panels.
 * It is a horizontal segmented strip by default and becomes a vertical
 * side rail when the panel is wide enough (the 430px container query in
 * styles.css). The ARIA orientation is read back from the computed layout
 * so it always matches what is on screen.
 */
export function ParamTabs({ id, tabs, active, onChange, label = 'Parameter groups' }) {
  const listRef = useRef(null)
  const [orientation, setOrientation] = useState('horizontal')

  useEffect(() => {
    const list = listRef.current
    if (!list) return undefined

    const sync = () => {
      const flow = getComputedStyle(list).gridAutoFlow || ''
      setOrientation(flow.includes('column') ? 'horizontal' : 'vertical')
    }

    sync()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', sync)
      return () => window.removeEventListener('resize', sync)
    }

    const observer = new ResizeObserver(sync)
    observer.observe(list)
    return () => observer.disconnect()
  }, [])

  const onKeyDown = (event) => {
    if (!NAV_KEYS.includes(event.key)) return
    event.preventDefault()
    const index = Math.max(
      0,
      tabs.findIndex((tab) => tab.key === active),
    )
    let next = index
    if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      next = (index - 1 + tabs.length) % tabs.length
    } else {
      next = (index + 1) % tabs.length
    }
    onChange(tabs[next].key)
    listRef.current?.querySelectorAll('[role="tab"]').item(next)?.focus()
  }

  return (
    <div
      ref={listRef}
      className="param-tablist"
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
      onKeyDown={onKeyDown}
    >
      {tabs.map((tab) => {
        const selected = tab.key === active
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`${id}-tab-${tab.key}`}
            className={`param-tab ${selected ? 'is-active' : ''}`.trim()}
            aria-selected={selected}
            aria-controls={`${id}-panel-${tab.key}`}
            tabIndex={selected ? 0 : -1}
            title={tab.title || tab.label}
            onClick={() => onChange(tab.key)}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
