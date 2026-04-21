import { useState } from "react"
import axios from "axios"

const API = "http://127.0.0.1:8000"

export default function UploadSection({ setMcqs, setLoading, setStep, setTopic: setGlobalTopic, setDifficulty: setGlobalDifficulty }) {
  const [mode, setMode] = useState("text")
  const [text, setText] = useState("")
  const [url, setUrl] = useState("")
  const [file, setFile] = useState(null)
  const [topic, setTopic] = useState("")
  const [numQuestions, setNumQuestions] = useState(5)
  const [difficulty, setDifficulty] = useState("medium")
  const [error, setError] = useState("")

  const handleGenerate = async () => {
    setError("")

    if (mode === "text" && !text.trim()) return setError("Please enter some text.")
    if (mode === "url" && !url.trim()) return setError("Please enter a URL.")
    if ((mode === "pdf" || mode === "docx") && !file) return setError("Please upload a file.")
    if (!topic.trim()) return setError("Please enter a topic for MCQs.")

    try {
      setLoading(true)

      const formData = new FormData()
      if (mode === "text") formData.append("text", text)
      else if (mode === "url") formData.append("url", url)
      else if (mode === "pdf" || mode === "docx") formData.append("file", file)

      await axios.post(`${API}/upload`, formData)

      const response = await axios.post(`${API}/generate`, {
        topic,
        num_questions: numQuestions,
        difficulty,
      })

      setMcqs(response.data.mcqs)
      setGlobalTopic(topic)        // ← renamed, no conflict
      setGlobalDifficulty(difficulty)  // ← renamed, no conflict
      setStep("mcqs")

    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong. Try again.")
    } finally {
      setLoading(false)
    }
  }

  const inputModes = [
    { id: "text", label: "📝 Paste Text" },
    { id: "pdf",  label: "📄 Upload PDF" },
    { id: "docx", label: "📃 Upload DOCX" },
    { id: "url",  label: "🔗 Enter URL" },
  ]

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12">

      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-purple-400 mb-2">
          🧠 MCQ Generator
        </h1>
        <p className="text-gray-400 text-lg">
          Upload your content and generate smart MCQs instantly
        </p>
      </div>

      <div className="w-full max-w-2xl bg-gray-900 rounded-2xl p-8 shadow-xl 
                      border border-gray-800 flex flex-col gap-6">

        {/* Input Mode Tabs */}
        <div className="flex gap-2 flex-wrap">
          {inputModes.map((m) => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setFile(null); setError("") }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${mode === m.id
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Input Area */}
        {mode === "text" && (
          <textarea
            rows={6}
            placeholder="Paste your study material here..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full bg-gray-800 text-white rounded-xl p-4 text-sm 
                       border border-gray-700 focus:outline-none focus:border-purple-500 
                       resize-none"
          />
        )}

        {mode === "url" && (
          <input
            type="url"
            placeholder="https://example.com/article"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full bg-gray-800 text-white rounded-xl p-4 text-sm 
                       border border-gray-700 focus:outline-none focus:border-purple-500"
          />
        )}

        {(mode === "pdf" || mode === "docx") && (
          <div
            className="w-full border-2 border-dashed border-gray-700 rounded-xl p-8 
                       text-center cursor-pointer hover:border-purple-500 transition-all"
            onClick={() => document.getElementById("fileInput").click()}
          >
            <input
              id="fileInput"
              type="file"
              accept={mode === "pdf" ? ".pdf" : ".docx"}
              className="hidden"
              onChange={(e) => setFile(e.target.files[0])}
            />
            {file ? (
              <p className="text-purple-400 font-medium">✅ {file.name}</p>
            ) : (
              <>
                <p className="text-gray-400 text-lg mb-1">
                  Click to upload {mode.toUpperCase()}
                </p>
                <p className="text-gray-600 text-sm">Only .{mode} files supported</p>
              </>
            )}
          </div>
        )}

        {/* Topic */}
        <input
          type="text"
          placeholder="Topic for MCQs (e.g. Photosynthesis, World War 2...)"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="w-full bg-gray-800 text-white rounded-xl p-4 text-sm 
                     border border-gray-700 focus:outline-none focus:border-purple-500"
        />

        {/* Settings */}
        <div className="flex gap-4 flex-wrap">
          <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
            <label className="text-gray-400 text-xs">Number of Questions</label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="bg-gray-800 text-white rounded-xl p-3 text-sm 
                         border border-gray-700 focus:outline-none focus:border-purple-500"
            >
              {[3, 5, 7, 10].map(n => (
                <option key={n} value={n}>{n} Questions</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 flex-1 min-w-[120px]">
            <label className="text-gray-400 text-xs">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="bg-gray-800 text-white rounded-xl p-3 text-sm 
                         border border-gray-700 focus:outline-none focus:border-purple-500"
            >
              <option value="easy">🟢 Easy</option>
              <option value="medium">🟡 Medium</option>
              <option value="hard">🔴 Hard</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <p className="text-red-400 text-sm bg-red-950 border border-red-800 
                        rounded-lg px-4 py-2">
            ⚠️ {error}
          </p>
        )}

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold 
                     py-4 rounded-xl transition-all text-lg"
        >
          ⚡ Generate MCQs
        </button>

      </div>
    </div>
  )
}