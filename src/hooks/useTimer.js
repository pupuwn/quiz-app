import { useState, useEffect, useRef, useCallback } from 'react'

export function useTimer(startedAt, timeLimit, onExpire) {
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  const calcRemaining = useCallback(() => {
    if (!startedAt) return timeLimit
    const elapsed = Math.floor((Date.now() - startedAt) / 1000)
    return Math.max(0, timeLimit - elapsed)
  }, [startedAt, timeLimit])

  const [timeLeft, setTimeLeft] = useState(calcRemaining)

  useEffect(() => {
    if (!startedAt) return

    setTimeLeft(calcRemaining())

    const id = setInterval(() => {
      const remaining = calcRemaining()
      setTimeLeft(remaining)
      if (remaining <= 0) {
        clearInterval(id)
        onExpireRef.current?.()
      }
    }, 1000)

    return () => clearInterval(id)
  }, [startedAt, calcRemaining])

  return { timeLeft }
}
