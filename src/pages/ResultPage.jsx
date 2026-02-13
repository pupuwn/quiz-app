import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { storage, KEYS } from '../utils/storage'

function ResultPage() {
  const navigate = useNavigate()
  const [result, setResult] = useState(null)

  useEffect(() => {
    const quiz = storage.get(KEYS.QUIZ_STATE)
    const username = storage.get(KEYS.USERNAME)

    if (!quiz || !quiz.questions?.length) {
      navigate('/', { replace: true })
      return
    }

    const { questions, answers } = quiz
    const answered = answers.filter(Boolean).length
    const correct = answers.filter((a, i) => a === questions[i].correct_answer).length
    const wrong = answered - correct
    const unanswered = questions.length - answered

    setResult({ username, total: questions.length, answered, correct, wrong, unanswered })
  }, [navigate])

  function handlePlayAgain() {
    storage.clearQuiz()
    navigate('/')
  }

  if (!result) return null

  const percentage = Math.round((result.correct / result.total) * 100)
  const emoji = percentage >= 80 ? '🎉' : percentage >= 50 ? '👍' : '💪'

  return (
    <div className="result-page">
      <div className="result-card">
        <div className="result-card__icon">{emoji}</div>
        <h1 className="result-card__title">Hasil Kuis</h1>
        {result.username && (
          <p className="result-card__user">{result.username}</p>
        )}

        <div className="result-card__score">
          <div className="result-card__percentage">{percentage}%</div>
          <p className="result-card__score-text">
            {result.correct} dari {result.total} soal benar
          </p>
        </div>

        <div className="result-card__details">
          <div className="result-card__stat result-card__stat--correct">
            <span className="result-card__stat-value">{result.correct}</span>
            <span className="result-card__stat-label">Benar</span>
          </div>
          <div className="result-card__stat result-card__stat--wrong">
            <span className="result-card__stat-value">{result.wrong}</span>
            <span className="result-card__stat-label">Salah</span>
          </div>
          <div className="result-card__stat result-card__stat--unanswered">
            <span className="result-card__stat-value">{result.unanswered}</span>
            <span className="result-card__stat-label">Dilewati</span>
          </div>
        </div>

        <div className="result-card__summary">
          <span>Total soal: <strong>{result.total}</strong></span>
          <span>Dijawab: <strong>{result.answered}</strong></span>
        </div>

        <button className="btn btn--primary" onClick={handlePlayAgain}>
          Main Lagi
        </button>
      </div>
    </div>
  )
}

export default ResultPage
