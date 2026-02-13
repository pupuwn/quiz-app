function ProgressBar({ current, total }) {
  const percentage = (current / total) * 100

  return (
    <div className="progress">
      <div className="progress__text">
        Soal <strong>{current}</strong> dari <strong>{total}</strong>
      </div>
      <div className="progress__bar">
        <div
          className="progress__fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

export default ProgressBar
