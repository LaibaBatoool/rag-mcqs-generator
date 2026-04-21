const HISTORY_KEY = "mcq_history"

export function saveToHistory(topic, difficulty, mcqs, score) {
  const existing = getHistory()
  const newEntry = {
    id: Date.now(),
    topic,
    difficulty,
    score,
    total: mcqs.length,
    mcqs,
    date: new Date().toLocaleDateString(),
  }
  const updated = [newEntry, ...existing].slice(0, 10) // keep last 10
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated))
}

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []
  } catch {
    return []
  }
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_KEY)
}