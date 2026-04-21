import { useState } from "react"
import UploadSection from "./components/UploadSection"
import MCQDisplay from "./components/MCQDisplay"
import History from "./components/History"
import Loader from "./components/Loader"

function App() {
  const [mcqs, setMcqs] = useState([])
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState("upload")
  const [topic, setTopic] = useState("")
  const [difficulty, setDifficulty] = useState("medium")

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {loading && <Loader />}

      {step === "upload" && (
        <UploadSection
          setMcqs={setMcqs}
          setLoading={setLoading}
          setStep={setStep}
          setTopic={setTopic}
          setDifficulty={setDifficulty}
        />
      )}

      {step === "mcqs" && (
        <MCQDisplay
          mcqs={mcqs}
          setStep={setStep}
          topic={topic}
          difficulty={difficulty}
        />
      )}

      {step === "history" && (
        <History setStep={setStep} />
      )}
    </div>
  )
}

export default App