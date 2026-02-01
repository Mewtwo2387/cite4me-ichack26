import { ReactNode } from 'react'

type AbstractModalProps = {
  title: string
  abstract: string
  cite: string
  url?: string
  evaluation?: 'support' | 'refute' | 'neutral'
  evidenceSentence?: string
  onClose: () => void
}

function AbstractModal({ title, abstract, cite, url, evaluation, evidenceSentence, onClose }: AbstractModalProps): ReactNode {
  // Function to highlight evidence sentence in abstract
  const highlightEvidence = (text: string, evidence?: string): ReactNode => {
    if (!evidence) {
      return <span>{text}</span>
    }

    // Normalize whitespace for matching
    const normalizedText = text.replace(/\s+/g, ' ')
    const normalizedEvidence = evidence.replace(/\s+/g, ' ')
    
    // Case-insensitive search
    const lowerText = normalizedText.toLowerCase()
    const lowerEvidence = normalizedEvidence.toLowerCase()
    const startIndex = lowerText.indexOf(lowerEvidence)
    
    if (startIndex === -1) {
      return <span>{text}</span>
    }

    // Split the text into parts
    const before = normalizedText.substring(0, startIndex)
    const highlighted = normalizedText.substring(startIndex, startIndex + normalizedEvidence.length)
    const after = normalizedText.substring(startIndex + normalizedEvidence.length)

    return (
      <span>
        {before}
        <mark className="bg-yellow-200 font-semibold px-1 rounded">{highlighted}</mark>
        {after}
      </span>
    )
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between">
          <div className="flex-1 pr-4">
            {evaluation && (
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-2 ${
                evaluation === 'support'
                  ? 'bg-green-200 text-green-800'
                  : evaluation === 'refute'
                  ? 'bg-red-200 text-red-800'
                  : 'bg-gray-200 text-gray-700'
              }`}>
                {evaluation === 'support' ? '✓ Supports' : evaluation === 'refute' ? '✗ Refutes' : '○ Neutral'}
              </span>
            )}
            <h2 className="text-xl font-semibold text-gray-900">
              {title}
            </h2>
            <p className="text-sm text-gray-600 mt-1">{cite}</p>
          </div>
          <button
            onClick={onClose}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Abstract Content */}
        <div className="px-6 py-4 overflow-y-auto flex-1">
          <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Abstract</h3>
          {abstract.startsWith("Abstract not available") || abstract === "No abstract available for this paper" ? (
            <p className="text-gray-500 italic">
              {abstract}
            </p>
          ) : (
            <div className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {highlightEvidence(abstract, evidenceSentence)}
            </div>
          )}
          {evidenceSentence && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-xs font-semibold text-yellow-900 uppercase mb-1">
                Key Evidence Sentence
              </p>
              <p className="text-sm text-yellow-900">
                "{evidenceSentence}"
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              View Full Paper
            </a>
          ) : (
            <div></div>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors text-sm font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default AbstractModal
