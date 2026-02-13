import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { storage, KEYS } from '../utils/storage'

function LoginPage() {
  const [username, setUsername] = useState(() => storage.get(KEYS.USERNAME) || '')
  const navigate = useNavigate()
  const savedQuiz = storage.get(KEYS.QUIZ_STATE)
  const canResume = savedQuiz?.status === 'active' && savedQuiz?.questions?.length > 0

  function handleStart(e) {
    e.preventDefault()
    if (!username.trim()) return
    storage.set(KEYS.USERNAME, username.trim())
    storage.clearQuiz()
    navigate('/quiz')
  }

  function handleResume() {
    if (!username.trim()) return
    storage.set(KEYS.USERNAME, username.trim())
    navigate('/quiz')
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="login-card__icon">?</span>
        <h1 className="login-card__title">Quiz App</h1>
        <p className="login-card__subtitle">Jawab 10 pertanyaan trivia sebelum waktu habis</p>

        <form onSubmit={handleStart} className="login-card__form">
          <label htmlFor="username" className="login-card__label">Nama</label>
          <input
            id="username"
            type="text"
            className="login-card__input"
            placeholder="Masukkan nama kamu"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn--primary" disabled={!username.trim()}>
            Mulai Kuis
          </button>
        </form>

        {canResume && (
          <button
            className="btn btn--secondary"
            onClick={handleResume}
            disabled={!username.trim()}
          >
            Lanjutkan Kuis Sebelumnya
          </button>
        )}
      </div>
    </div>
  )
}

export default LoginPage
