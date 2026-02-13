const KEYS = {
  QUIZ_STATE: 'quiz_state',
  USERNAME: 'username',
}

export const storage = {
  get(key) {
    try {
      const raw = localStorage.getItem(key)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // localStorage full or unavailable
    }
  },

  remove(key) {
    localStorage.removeItem(key)
  },

  clearQuiz() {
    localStorage.removeItem(KEYS.QUIZ_STATE)
  },
}

export { KEYS }
