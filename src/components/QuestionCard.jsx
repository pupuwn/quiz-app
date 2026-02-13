import { useState, useEffect } from 'react'

const LABELS = ['A', 'B', 'C', 'D']

function shuffleArray(arr) {
  const shuffled = [...arr]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

function QuestionCard({ question, onAnswer }) {
  const [shuffledOptions, setShuffledOptions] = useState([])
  const [picked, setPicked] = useState(null)

  useEffect(() => {
    const all = [...question.incorrect_answers, question.correct_answer]
    setShuffledOptions(shuffleArray(all))
    setPicked(null)
  }, [question])

  function handlePick(option) {
    if (picked) return
    setPicked(option)
    setTimeout(() => onAnswer(option), 800)
  }

  function getOptionClass(option) {
    if (!picked) return 'question-card__option'
    if (option === question.correct_answer) return 'question-card__option question-card__option--correct'
    if (option === picked) return 'question-card__option question-card__option--wrong'
    return 'question-card__option question-card__option--disabled'
  }

  return (
    <div className="question-card">
      <div className="question-card__meta">
        <span className="question-card__category">{question.category}</span>
        <span className={`question-card__difficulty question-card__difficulty--${question.difficulty}`}>
          {question.difficulty}
        </span>
      </div>
      <h2 className="question-card__question">{question.question}</h2>
      <div className="question-card__options">
        {shuffledOptions.map((option, i) => (
          <button
            key={option}
            className={getOptionClass(option)}
            onClick={() => handlePick(option)}
            disabled={!!picked}
          >
            <span className="question-card__option-label">{LABELS[i]}</span>
            {option}
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuestionCard
