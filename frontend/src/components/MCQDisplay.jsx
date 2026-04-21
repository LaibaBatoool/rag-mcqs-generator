import { useState, useEffect, useRef } from "react"
import { exportMCQsToPDF } from "../utils/exportPDF"
import { saveToHistory } from "../utils/history"

export default function MCQDisplay({ mcqs, setStep, topic, difficulty }) {
  const [selected, setSelected] = useState({})
  const [revealed, setRevealed] = useState({})
  const [finished, setFinished] = useState(false)

  // ── Timer ────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState(30)
  const [currentQ, setCurrentQ] = useState(0)
  const [timerActive, setTimerActive] = useState(true)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!timerActive || finished) return

    if (timeLeft === 0) {
      // Auto-reveal when time runs out
      setRevealed((prev) => ({ ...prev, [currentQ]: true }))
      moveToNext()
      return
    }

    timerRef.current = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(timerRef.current)
  }, [timeLeft, timerActive, currentQ, finished])

  const moveToNext = () => {
    if (currentQ < mcqs.length - 1) {
      setCurrentQ((q) => q + 1)
      setTimeLeft(30)
    } else {
      setTimerActive(false)
    }
  }

  // ── Handlers ─────────────────────────────────────────
  const handleSelect = (qIndex, option) => {
    if (revealed[qIndex] || qIndex !== currentQ) return
    setSelected((prev) => ({ ...prev, [qIndex]: option }))
  }

  const handleReveal = (qIndex) => {
    if (!selected[qIndex]) return
    clearTimeout(timerRef.current)
    setRevealed((prev) => ({ ...prev, [qIndex]: true }))
    setTimeout(() => {
      moveToNext()
      setTimerActive(true)
    }, 1000)
  }

  const handleFinish = () => {
    setFinished(true)
    setTimerActive(false)
    saveToHistory(topic, difficulty, mcqs, score)
  }

  const handleExportPDF = () => exportMCQsToPDF(mcqs, topic)

  // ── Score ─────────────────────────────────────────────
  const score = mcqs.filter(
    (q, i) => selected[i] === q.correct_answer
  ).length

  // ── Option Colors ─────────────────────────────────────
  const optionColors = (qIndex, optionKey, correctAnswer) => {
    const isCurrentQ = qIndex === currentQ
    if (!revealed[qIndex]) {
      if (selected[qIndex] === optionKey)
        return "border-purple-500 bg-purple-900 text-white"
      if (isCurrentQ)
        return "border-gray-700 bg-gray-800 text-gray-300 hover:border-purple-400 cursor-pointer"
      return "border-gray-700 bg-gray-800 text-gray-500 cursor-not-allowed opacity-50"
    }
    if (optionKey === correctAnswer)
      return "border-green-500 bg-green-900 text-white"
    if (selected[qIndex] === optionKey)
      return "border-red-500 bg-red-900 text-white"
    return "border-gray-700 bg-gray-800 text-gray-500"
  }

  // ── Timer Color ───────────────────────────────────────
  const timerColor =
    timeLeft > 15 ? "text-green-400" :
    timeLeft > 7  ? "text-yellow-400" :
                    "text-red-400"

  const timerBg =
    timeLeft > 15 ? "bg-green-900 border-green-700" :
    timeLeft > 7  ? "bg-yellow-900 border-yellow-700" :
                    "bg-red-900 border-red-700"

  return (
    <div className="min-h-screen px-4 py-12 flex flex-col items-center">

      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-purple-400">📝 Your MCQs</h2>
          <p className="text-gray-400 mt-1">{mcqs.length} questions • {difficulty}</p>
        </div>

        {/* Timer */}
        {!finished && timerActive && (
          <div className={`flex flex-col items-center border rounded-xl px-5 py-2 
                           ${timerBg}`}>
            <span className="text-gray-400 text-xs mb-1">Time Left</span>
            <span className={`text-3xl font-bold ${timerColor}`}>
              {timeLeft}s
            </span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      {!finished && (
        <div className="w-full max-w-2xl mb-6">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Question {currentQ + 1} of {mcqs.length}</span>
            <span>{Math.round(((currentQ) / mcqs.length) * 100)}% complete</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-purple-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${((currentQ) / mcqs.length) * 100}%` }}
            />
          </div>
        </div>
      )}

      <div className="w-full max-w-2xl flex flex-col gap-6">

        {/* MCQ Cards */}
        {mcqs.map((mcq, qIndex) => (
          <div
            key={qIndex}
            className={`bg-gray-900 border rounded-2xl p-6 shadow-lg flex flex-col gap-4
              transition-all duration-300
              ${qIndex === currentQ && !finished
                ? "border-purple-600 shadow-purple-900"
                : qIndex < currentQ || finished
                ? "border-gray-700 opacity-90"
                : "border-gray-800 opacity-40 pointer-events-none"
              }`}
          >
            {/* Question */}
            <p className="text-white font-semibold text-base leading-relaxed">
              <span className="text-purple-400 mr-2">Q{qIndex + 1}.</span>
              {mcq.question}
            </p>

            {/* Options */}
            <div className="flex flex-col gap-2">
              {Object.entries(mcq.options).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => handleSelect(qIndex, key)}
                  className={`w-full text-left px-4 py-3 rounded-xl border 
                              text-sm transition-all 
                              ${optionColors(qIndex, key, mcq.correct_answer)}`}
                >
                  <span className="font-bold mr-2">{key}.</span> {value}
                </button>
              ))}
            </div>

            {/* Check Answer */}
            {!revealed[qIndex] && qIndex === currentQ && (
              <button
                onClick={() => handleReveal(qIndex)}
                disabled={!selected[qIndex]}
                className={`mt-1 px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${selected[qIndex]
                    ? "bg-purple-600 hover:bg-purple-700 text-white"
                    : "bg-gray-800 text-gray-600 cursor-not-allowed"
                  }`}
              >
                Check Answer
              </button>
            )}

            {/* Explanation */}
            {revealed[qIndex] && (
              <div className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-3">
                <p className="text-green-400 text-xs font-semibold mb-1">
                  ✅ Correct Answer: {mcq.correct_answer}
                </p>
                <p className="text-gray-300 text-sm">{mcq.explanation}</p>
              </div>
            )}
          </div>
        ))}

        {/* Finish Button */}
        {!finished ? (
          <button
            onClick={handleFinish}
            className="w-full bg-green-600 hover:bg-green-700 text-white 
                       font-semibold py-4 rounded-xl text-lg transition-all"
          >
            🏁 Finish & See Score
          </button>
        ) : (
          /* Score Card */
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 
                          text-center shadow-lg flex flex-col items-center gap-4">
            <p className="text-5xl font-bold text-purple-400">
              {score} / {mcqs.length}
            </p>
            <p className="text-gray-400 text-lg">
              {score === mcqs.length ? "🎉 Perfect Score!" :
               score >= mcqs.length / 2 ? "👍 Good Job!" : "📚 Keep Studying!"}
            </p>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap justify-center mt-2">
              <button
                onClick={handleExportPDF}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium 
                           px-6 py-3 rounded-xl transition-all"
              >
                📥 Download PDF
              </button>
              <button
                onClick={() => setStep("history")}
                className="bg-gray-700 hover:bg-gray-600 text-white font-medium 
                           px-6 py-3 rounded-xl transition-all"
              >
                📜 View History
              </button>
              <button
                onClick={() => setStep("upload")}
                className="bg-purple-600 hover:bg-purple-700 text-white font-medium 
                           px-6 py-3 rounded-xl transition-all"
              >
                🔄 New Quiz
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}