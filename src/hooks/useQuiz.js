import { useState, useEffect, useCallback } from 'react'
import { storage, KEYS } from '../utils/storage'
import { fetchQuestions } from '../services/api'

const TIME_LIMIT = 300 // 5 minutes

export function useQuiz() {
  const [state, setState] = useState(() => {
    const saved = storage.get(KEYS.QUIZ_STATE)
    if (saved && saved.status === 'active' && saved.questions?.length > 0) {
      return saved
    }
    return {
      questions: [],
      currentIndex: 0,
      answers: [],
      status: 'loading',
      startedAt: null,
      timeLimit: TIME_LIMIT,
    }
  })

  const [error, setError] = useState(null)

  // Fetch questions if none loaded
  useEffect(() => {
    if (state.questions.length > 0) return

    let cancelled = false
    fetchQuestions(10)
      .then((questions) => {
        if (cancelled) return
        const newState = {
          questions,
          currentIndex: 0,
          answers: new Array(questions.length).fill(null),
          status: 'active',
          startedAt: Date.now(),
          timeLimit: TIME_LIMIT,
        }
        setState(newState)
        storage.set(KEYS.QUIZ_STATE, newState)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })

    return () => { cancelled = true }
  }, [state.questions.length])

  // Persist to localStorage on state change
  useEffect(() => {
    if (state.status !== 'loading') {
      storage.set(KEYS.QUIZ_STATE, state)
    }
  }, [state])

  const selectAnswer = useCallback((answer) => {
    setState((prev) => {
      const newAnswers = [...prev.answers]
      newAnswers[prev.currentIndex] = answer
      const nextIndex = prev.currentIndex + 1
      const isComplete = nextIndex >= prev.questions.length
      return {
        ...prev,
        answers: newAnswers,
        currentIndex: isComplete ? prev.currentIndex : nextIndex,
        status: isComplete ? 'complete' : 'active',
      }
    })
  }, [])

  const forceComplete = useCallback(() => {
    setState((prev) => ({ ...prev, status: 'complete' }))
  }, [])

  return {
    questions: state.questions,
    currentIndex: state.currentIndex,
    answers: state.answers,
    status: state.status,
    startedAt: state.startedAt,
    timeLimit: state.timeLimit,
    error,
    selectAnswer,
    forceComplete,
    isComplete: state.status === 'complete',
    isLoading: state.status === 'loading',
  }
}
