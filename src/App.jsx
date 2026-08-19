import React, { useState, useRef, useMemo, useEffect } from 'react'
import './App.css'

/* ---------- Status bar ikonkalari (iOS) ---------- */
function SignalIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
      <rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor" />
      <rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor" />
      <rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor" />
      <rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor" />
    </svg>
  )
}

function WifiIcon() {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" fill="none" aria-hidden="true">
      <path
        d="M8.5 11.2 6.2 8.6a3.6 3.6 0 0 1 4.6 0L8.5 11.2Z"
        fill="currentColor"
      />
      <path
        d="M3.7 6.1a7.2 7.2 0 0 1 9.6 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M1.1 3.3a11 11 0 0 1 14.8 0"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function BatteryIcon() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" fill="none" aria-hidden="true">
      <rect
        x="0.6"
        y="0.6"
        width="22"
        height="11.8"
        rx="3.6"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.1"
      />
      <rect x="2.2" y="2.2" width="16" height="8.6" rx="2.2" fill="currentColor" />
      <path
        d="M24.4 4.6c1.1.35 1.1 3.45 0 3.8V4.6Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </svg>
  )
}

/* ---------- Tema ikonkalari ---------- */
function AutoIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" stroke="currentColor" strokeWidth="1.4" />
      <path d="M8 1.8a6.2 6.2 0 0 1 0 12.4V1.8Z" fill="currentColor" />
    </svg>
  )
}

function SunIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3.1" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        <path d="M8 .9v1.7M8 13.4v1.7M15.1 8h-1.7M2.6 8H.9" />
        <path d="M13 3 11.8 4.2M4.2 11.8 3 13M13 13l-1.2-1.2M4.2 4.2 3 3" />
      </g>
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.6 10.3A6 6 0 0 1 5.7 2.4a6.1 6.1 0 1 0 7.9 7.9Z"
        fill="currentColor"
      />
    </svg>
  )
}

const THEMES = [
  { id: 'auto', label: 'Avtomatik', Icon: AutoIcon },
  { id: 'light', label: 'Yorug‘', Icon: SunIcon },
  { id: 'dark', label: 'Qorong‘i', Icon: MoonIcon },
]

/* ---------- Vaqt formatlash ---------- */
const format = (ms) => {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function App() {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [inputValue, setInputValue] = useState('')
  const [laps, setLaps] = useState([])
  const [clock, setClock] = useState(() => new Date())

  // Tema: 'auto' | 'light' | 'dark'
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('timer-theme') || 'auto'
    } catch {
      return 'auto'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('timer-theme', theme)
    } catch {
      /* localStorage mavjud emas — e'tibor bermaymiz */
    }
  }, [theme])

  const themeIndex = THEMES.findIndex((t) => t.id === theme)

  // setInterval ID (Stop bosilganda clearInterval ishlashi uchun)
  const intervalRef = useRef(null)
  const startTimeRef = useRef(null)
  const lastLapRef = useRef(0)

  // Input auto-focus uchun
  const inputRef = useRef(null)

  // Komponent mount bo'lganda inputga fokus
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  // Status bar soati
  useEffect(() => {
    const id = setInterval(() => setClock(new Date()), 10000)
    return () => clearInterval(id)
  }, [])

  // Unmount bo'lganda intervalni tozalash
  useEffect(() => () => clearInterval(intervalRef.current), [])

  const formattedTime = useMemo(() => format(elapsedTime), [elapsedTime])

  const statusTime = useMemo(
    () =>
      clock.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: false,
      }),
    [clock]
  )

  const currentLap = elapsedTime - lastLapRef.current

  const { bestIndex, worstIndex } = useMemo(() => {
    if (laps.length < 2) return { bestIndex: -1, worstIndex: -1 }
    let best = 0
    let worst = 0
    laps.forEach((lap, i) => {
      if (lap.duration < laps[best].duration) best = i
      if (lap.duration > laps[worst].duration) worst = i
    })
    return { bestIndex: best, worstIndex: worst }
  }, [laps])

  const handleStart = () => {
    if (!isRunning) {
      startTimeRef.current = Date.now() - elapsedTime
      setIsRunning(true)

      // setInterval ID ni useRef ichida saqlaymiz
      intervalRef.current = setInterval(() => {
        setElapsedTime(Date.now() - startTimeRef.current)
      }, 50)
    }
  }

  const handleStop = () => {
    if (isRunning) {
      // useRef'dagi ID orqali clearInterval
      clearInterval(intervalRef.current)
      setIsRunning(false)
    }
  }

  const handleReset = () => {
    clearInterval(intervalRef.current)
    setElapsedTime(0)
    setIsRunning(false)
    setLaps([])
    lastLapRef.current = 0
  }

  const handleLap = () => {
    if (!isRunning) return
    const duration = elapsedTime - lastLapRef.current
    lastLapRef.current = elapsedTime
    setLaps((prev) => [{ duration, total: elapsedTime }, ...prev])
  }

  const hasStarted = isRunning || elapsedTime > 0

  return (
    <div className="stage" data-theme={theme}>
      <div className="phone">
        <div className="phone__screen">
          {/* Status bar */}
          <div className="statusbar">
            <span className="statusbar__time">{statusTime}</span>
            <div className="statusbar__icons">
              <SignalIcon />
              <WifiIcon />
              <BatteryIcon />
            </div>
          </div>

          {/* Dynamic Island */}
          <div className="island" />

          <main className="screen">
            <header className="topbar">
              <h1 className="large-title">Stopwatch</h1>

              {/* iOS segmented control — tema tanlash */}
              <div
                className="seg"
                role="radiogroup"
                aria-label="Tema"
                style={{ '--i': themeIndex }}
              >
                <span className="seg__thumb" aria-hidden="true" />
                {THEMES.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={theme === id}
                    aria-label={label}
                    title={label}
                    className={`seg__item ${theme === id ? 'is-active' : ''}`}
                    onClick={() => setTheme(id)}
                  >
                    <Icon />
                  </button>
                ))}
              </div>
            </header>

            {/* Auto-focus qiluvchi input */}
            <div className="field">
              <svg
                className="field__icon"
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 1.4A6.6 6.6 0 1 1 8 14.6 6.6 6.6 0 0 1 8 1.4Zm0 2.9v4.1l2.9 1.7"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <input
                ref={inputRef}
                type="text"
                placeholder="Vazifa nomi"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="field__input"
              />
              {inputValue && (
                <button
                  type="button"
                  className="field__clear"
                  onClick={() => setInputValue('')}
                  aria-label="Tozalash"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="8" fill="currentColor" />
                    <path
                      d="m5.4 5.4 5.2 5.2M10.6 5.4l-5.2 5.2"
                      stroke="var(--screen-bg)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </div>

            {/* Katta vaqt displeyi */}
            <div className="dial">
              <span className="dial__time">{formattedTime}</span>
              {inputValue && <span className="dial__task">{inputValue}</span>}
            </div>

            {/* Dumaloq tugmalar */}
            <div className="controls">
              <button
                type="button"
                className={`circle circle--gray ${!hasStarted ? 'is-off' : ''}`}
                onClick={isRunning ? handleLap : handleReset}
                disabled={!hasStarted}
              >
                {isRunning ? 'Lap' : 'Reset'}
              </button>

              <button
                type="button"
                className={`circle ${isRunning ? 'circle--red' : 'circle--green'}`}
                onClick={isRunning ? handleStop : handleStart}
              >
                {isRunning ? 'Stop' : 'Start'}
              </button>
            </div>

            {/* Lap ro'yxati */}
            <div className="laps">
              {hasStarted && (
                <div className="lap lap--live">
                  <span className="lap__name">Lap {laps.length + 1}</span>
                  <span className="lap__time">{format(currentLap)}</span>
                </div>
              )}

              {laps.map((lap, i) => {
                const index = laps.length - i
                const tone =
                  bestIndex === i ? 'is-best' : worstIndex === i ? 'is-worst' : ''
                return (
                  <div className={`lap ${tone}`} key={index}>
                    <span className="lap__name">Lap {index}</span>
                    <span className="lap__time">{format(lap.duration)}</span>
                  </div>
                )
              })}

              {!hasStarted && (
                <p className="laps__empty">
                  Boshlash uchun <strong>Start</strong> tugmasini bosing
                </p>
              )}
            </div>
          </main>

          {/* Home indicator */}
          <div className="home-indicator" />
        </div>
      </div>
    </div>
  )
}

export default App
