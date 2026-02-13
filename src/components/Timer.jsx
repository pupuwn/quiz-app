function Timer({ timeLeft }) {
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
  const isWarning = timeLeft <= 30

  return (
    <div className={`timer ${isWarning ? 'timer--warning' : ''}`}>
      <span className="timer__icon">⏱</span>
      <span className="timer__display">{display}</span>
    </div>
  )
}

export default Timer
