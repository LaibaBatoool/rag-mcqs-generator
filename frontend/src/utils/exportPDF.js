import jsPDF from "jspdf"

export function exportMCQsToPDF(mcqs, topic) {
  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const maxWidth = pageWidth - margin * 2
  let y = 20

  const checkNewPage = (neededSpace = 10) => {
    if (y + neededSpace > 280) {
      doc.addPage()
      y = 20
    }
  }

  // ── Title ──────────────────────────────────────────
  doc.setFontSize(18)
  doc.setTextColor(100, 60, 200)
  doc.text(`MCQ Quiz: ${topic}`, margin, y)
  y += 8

  doc.setFontSize(10)
  doc.setTextColor(130, 130, 130)
  doc.text(`Generated on ${new Date().toLocaleDateString()}`, margin, y)
  y += 12

  doc.setDrawColor(180, 180, 180)
  doc.line(margin, y, pageWidth - margin, y)
  y += 10

  // ── Questions ──────────────────────────────────────
  mcqs.forEach((mcq, index) => {
    checkNewPage(30)

    // Question
    doc.setFontSize(11)
    doc.setTextColor(30, 30, 30)
    const qLines = doc.splitTextToSize(
      `Q${index + 1}. ${mcq.question}`, maxWidth
    )
    doc.text(qLines, margin, y)
    y += qLines.length * 6 + 4

    // Options
    Object.entries(mcq.options).forEach(([key, value]) => {
      checkNewPage(8)
      doc.setFontSize(10)
      doc.setTextColor(60, 60, 60)
      const optLines = doc.splitTextToSize(`  ${key}. ${value}`, maxWidth - 5)
      doc.text(optLines, margin + 4, y)
      y += optLines.length * 5 + 2
    })

    // Correct Answer
    checkNewPage(10)
    doc.setFontSize(10)
    doc.setTextColor(34, 139, 34)
    doc.text(`✓ Answer: ${mcq.correct_answer}`, margin + 4, y)
    y += 5

    // Explanation
    if (mcq.explanation) {
      checkNewPage(10)
      doc.setTextColor(100, 100, 100)
      const expLines = doc.splitTextToSize(
        `Explanation: ${mcq.explanation}`, maxWidth - 5
      )
      doc.text(expLines, margin + 4, y)
      y += expLines.length * 5
    }

    y += 8
    checkNewPage(5)
    doc.setDrawColor(220, 220, 220)
    doc.line(margin, y, pageWidth - margin, y)
    y += 8
  })

  doc.save(`mcqs-${topic.replace(/\s+/g, "-").toLowerCase()}.pdf`)
}