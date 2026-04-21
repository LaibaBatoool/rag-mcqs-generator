import { getHistory, clearHistory } from "../utils/history"
import { useState } from "react"
import { exportMCQsToPDF } from "../utils/exportPDF"

export default function History({ setStep }) {
  const [history, setHistory] = useState(getHistory())

  const handleClear = () => {
    clearHistory()
    setHistory([])
  }

  const scoreColor = (score, total) => {
    const pct = score / total
    if (pct === 1) return "text-green-400"
    if (pct >= 0.5) return "text-yellow-400"
    return "text-red-400"
  }

  return (
    <div className="min-h-screen px-4 py-12 flex flex-col items-center">

      {/* Header */}
      <div className="w-full max-w-2xl flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold text-purple-400">📜 Quiz History</h2>
          <p className="text-gray-400 mt-1">Your last {history.length} quizzes</p>
        </div>
        <div className="flex gap-2">
          {history.length > 0 && (
            <button
              onClick={handleClear}
              className="bg-red-900 hover:bg-red-800 text-red-300 text-sm 
                         px-4 py-2 rounded-xl transition-all border border-red-800"
            >
              🗑 Clear All
            </button>
          )}
          <button
            onClick={() => setStep("upload")}
            className="bg-purple-600 hover:bg-purple-700 text-white text-sm 
                       px-4 py-2 rounded-xl transition-all"
          >
            ＋ New Quiz
          </button>
        </div>
      </div>

      <div className="w-full max-w-2xl flex flex-col gap-4">

        {history.length === 0 ? (
          <div className="text-center py-20 text-gray-600">
            <p className="text-5xl mb-4">📭</p>
            <p className="text-lg">No quiz history yet.</p>
            <p className="text-sm mt-1">Complete a quiz to see it here.</p>
          </div>
        ) : (
          history.map((entry) => (
            <div
              key={entry.id}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-6 
                         flex items-center justify-between shadow-md"
            >
              <div className="flex flex-col gap-1">
                <p className="text-white font-semibold text-base">{entry.topic}</p>
                <div className="flex gap-3 text-xs text-gray-500">
                  <span>📅 {entry.date}</span>
                  <span>🎯 {entry.difficulty}</span>
                  <span>❓ {entry.total} questions</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <p className={`text-2xl font-bold ${scoreColor(entry.score, entry.total)}`}>
                  {entry.score}/{entry.total}
                </p>
                <button
                  onClick={() => exportMCQsToPDF(entry.mcqs, entry.topic)}
                  className="bg-blue-900 hover:bg-blue-800 text-blue-300 text-xs 
                             px-3 py-2 rounded-lg border border-blue-800 transition-all"
                >
                  📥 PDF
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}