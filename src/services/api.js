const API_URL = 'https://opentdb.com/api.php'
const TOKEN_URL = 'https://opentdb.com/api_token.php'

const TOKEN_KEY = 'opentdb_session_token'
const CACHE_KEY = 'opentdb_cached_questions'

function decodeQuestion(q) {
  return {
    ...q,
    category: decodeURIComponent(q.category),
    question: decodeURIComponent(q.question),
    correct_answer: decodeURIComponent(q.correct_answer),
    incorrect_answers: q.incorrect_answers.map((a) => decodeURIComponent(a)),
  }
}

const FALLBACK_QUESTIONS = [
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'General Knowledge',
    question: 'What is the capital of Australia?',
    correct_answer: 'Canberra',
    incorrect_answers: ['Sydney', 'Melbourne', 'Perth'],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Science & Nature',
    question: 'What planet is known as the Red Planet?',
    correct_answer: 'Mars',
    incorrect_answers: ['Jupiter', 'Venus', 'Saturn'],
  },
  {
    type: 'multiple',
    difficulty: 'medium',
    category: 'Geography',
    question: 'Which country has the largest population in the world?',
    correct_answer: 'India',
    incorrect_answers: ['China', 'United States', 'Indonesia'],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Science: Computers',
    question: 'What does "HTML" stand for?',
    correct_answer: 'HyperText Markup Language',
    incorrect_answers: ['Hyperlinks and Text Markup Language', 'Home Tool Markup Language', 'Hyper Transfer Markup Language'],
  },
  {
    type: 'multiple',
    difficulty: 'medium',
    category: 'Science & Nature',
    question: 'What is the chemical symbol for gold?',
    correct_answer: 'Au',
    incorrect_answers: ['Ag', 'Go', 'Gd'],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'General Knowledge',
    question: 'How many continents are there on Earth?',
    correct_answer: '7',
    incorrect_answers: ['5', '6', '8'],
  },
  {
    type: 'multiple',
    difficulty: 'medium',
    category: 'History',
    question: 'In which year did World War II end?',
    correct_answer: '1945',
    incorrect_answers: ['1943', '1944', '1946'],
  },
  {
    type: 'multiple',
    difficulty: 'hard',
    category: 'Science & Nature',
    question: 'What is the speed of light in a vacuum (approximately)?',
    correct_answer: '300,000 km/s',
    incorrect_answers: ['150,000 km/s', '500,000 km/s', '1,000,000 km/s'],
  },
  {
    type: 'multiple',
    difficulty: 'easy',
    category: 'Entertainment: Film',
    question: 'Who directed the movie "Jurassic Park"?',
    correct_answer: 'Steven Spielberg',
    incorrect_answers: ['James Cameron', 'Ridley Scott', 'George Lucas'],
  },
  {
    type: 'multiple',
    difficulty: 'medium',
    category: 'Science: Mathematics',
    question: 'What is the value of Pi rounded to two decimal places?',
    correct_answer: '3.14',
    incorrect_answers: ['3.15', '3.13', '3.12'],
  },
]

// --- Session Token Management ---

async function getSessionToken() {
  // Check localStorage first
  const saved = localStorage.getItem(TOKEN_KEY)
  if (saved) return saved

  // Request new token from OpenTDB
  try {
    const res = await fetch(`${TOKEN_URL}?command=request`)
    const data = await res.json()
    if (data.response_code === 0 && data.token) {
      localStorage.setItem(TOKEN_KEY, data.token)
      return data.token
    }
  } catch {
    // Token request failed, proceed without token
  }
  return null
}

async function resetSessionToken(token) {
  try {
    await fetch(`${TOKEN_URL}?command=reset&token=${token}`)
  } catch {
    // Reset failed, remove token so a new one is fetched next time
    localStorage.removeItem(TOKEN_KEY)
  }
}

// --- Question Cache ---

function getCachedQuestions() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // Ignore parse errors
  }
  return []
}

function cacheQuestions(questions) {
  try {
    // Keep up to 50 cached questions, newest first
    const existing = getCachedQuestions()
    const merged = [...questions, ...existing].slice(0, 50)
    localStorage.setItem(CACHE_KEY, JSON.stringify(merged))
  } catch {
    // localStorage full or unavailable
  }
}

// --- Helper: delay ---

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// --- Main fetch with retry & token ---

export async function fetchQuestions(amount = 10) {
  const token = await getSessionToken()
  const maxRetries = 2

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000)

      let url = `${API_URL}?amount=${amount}&type=multiple&encode=url3986`
      if (token) url += `&token=${token}`

      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timeoutId)

      // Handle HTTP 429 — wait and retry
      if (res.status === 429) {
        if (attempt < maxRetries) {
          await delay(5000 * (attempt + 1)) // 5s, 10s
          continue
        }
        throw new Error('Rate limited')
      }

      const data = await res.json()

      // response_code 4 = token exhausted (all questions served), reset token
      if (data.response_code === 4 && token) {
        await resetSessionToken(token)
        localStorage.removeItem(TOKEN_KEY)
        // Retry once without token after reset
        if (attempt < maxRetries) continue
      }

      // response_code 3 = token not found, clear and retry
      if (data.response_code === 3) {
        localStorage.removeItem(TOKEN_KEY)
        if (attempt < maxRetries) continue
      }

      if (data.response_code !== 0) {
        throw new Error(`API error (code: ${data.response_code})`)
      }

      const questions = data.results.map(decodeQuestion)

      // Cache successfully fetched questions for future fallback
      cacheQuestions(questions)

      return questions
    } catch (err) {
      if (attempt < maxRetries && err.name !== 'AbortError') {
        await delay(3000)
        continue
      }

      // All retries exhausted — use cached or fallback questions
      const cached = getCachedQuestions()
      if (cached.length >= amount) {
        // Shuffle cached questions and return a random set
        const shuffled = cached.sort(() => Math.random() - 0.5)
        return shuffled.slice(0, amount)
      }

      return FALLBACK_QUESTIONS.slice(0, amount)
    }
  }

  // Should not reach here, but just in case
  return FALLBACK_QUESTIONS.slice(0, amount)
}
