import { useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuiz } from '../hooks/useQuiz'
import { useTimer } from '../hooks/useTimer'
import { storage, KEYS } from '../utils/storage'
import Timer from '../components/Timer'
import ProgressBar from '../components/ProgressBar'
import QuestionCard from '../components/QuestionCard'

function QuizPage() {
  const navigate = useNavigate()
  const {
    questions, currentIndex, answers, startedAt, timeLimit,
    error, isLoading, isComplete, selectAnswer, forceComplete,
  } = useQuiz()

  const handleExpire = useCallback(() => {
    forceComplete()
  }, [forceComplete])

  const { timeLeft } = useTimer(startedAt, timeLimit, handleExpire)

  // Redirect if no username
  useEffect(() => {
    const user = storage.get(KEYS.USERNAME)
    if (!user) navigate('/', { replace: true })
  }, [navigate])

  // Redirect when quiz is complete
  useEffect(() => {
    if (isComplete) {
      navigate('/result', { replace: true })
    }
  }, [isComplete, navigate])

  // Check if timer already expired on mount (resume case)
  useEffect(() => {
    if (startedAt && timeLeft <= 0) {
      forceComplete()
    }
  }, [startedAt, timeLeft, forceComplete])

  if (error) {
    return (
      <div className="quiz-page">
        <div className="error">
          <h2>Gagal memuat soal</h2>
          <p>{error}</p>
          <button className="btn btn--primary" onClick={() => navigate('/')}>
            Kembali
          </button>
        </div>
      </div>
    )
  }

  if (isLoading || !questions.length) {
    return (
      <div className="quiz-page">
        <div className="loading">Memuat soal...</div>
      </div>
    )
  }

  const current = questions[currentIndex]
  const answered = answers.filter(Boolean).length

  return (
    <div className="quiz-page">
      <div className="quiz-header">
        <Timer timeLeft={timeLeft} />
        <div className="quiz-header__stats">
          Dijawab: <strong>{answered}</strong> / {questions.length}
        </div>
      </div>
      <ProgressBar current={currentIndex + 1} total={questions.length} />
      <QuestionCard
        question={current}
        onAnswer={selectAnswer}
      />
    </div>
  )
}

export default QuizPage
