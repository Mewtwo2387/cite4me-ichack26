import { ReactNode, useState } from 'react'
import { SearchResponse } from '../types'
import AbstractModal from './AbstractModal'
import { EvaluatedCitation } from '../utils/evaluateStatement'

type ResponseSectionProps = {
  data: SearchResponse
}

function ResponseSection({ data }: ResponseSectionProps): ReactNode {
  const hasEvaluations = data.evaluatedCitations && data.evaluatedCitations.length > 0
  const [selectedCitation, setSelectedCitation] = useState<EvaluatedCitation | null>(null)

  // Function to highlight evidence sentence in abstract
  const highlightEvidence = (abstract: string, evidenceSentence?: string): ReactNode => {
    if (!evidenceSentence) {
      return <span>{abstract}</span>
    }

    // Normalize whitespace for matching
    const normalizedAbstract = abstract.replace(/\s+/g, ' ')
    const normalizedEvidence = evidenceSentence.replace(/\s+/g, ' ')
    
    // Case-insensitive search
    const lowerAbstract = normalizedAbstract.toLowerCase()
    const lowerEvidence = normalizedEvidence.toLowerCase()
    const startIndex = lowerAbstract.indexOf(lowerEvidence)
    
    if (startIndex === -1) {
      // Evidence not found, return plain text
      return <span>{abstract}</span>
    }

    // Split the abstract into parts
    const beforeEvidence = normalizedAbstract.substring(0, startIndex)
    const evidence = normalizedAbstract.substring(startIndex, startIndex + normalizedEvidence.length)
    const afterEvidence = normalizedAbstract.substring(startIndex + normalizedEvidence.length)

    return (
      <span>
        {beforeEvidence}
        <mark className="bg-yellow-200 font-medium px-0.5 rounded">{evidence}</mark>
        {afterEvidence}
      </span>
    )
  }

  return (
    <div className="glass rounded-xl soft-shadow border border-gray-200 p-6">
      {/* Support/Refute Badge */}
      {data.supports !== undefined && (
        <div className="mb-4 flex items-center gap-3">
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold border ${
            data.supports === 'neutral'
              ? 'bg-gray-50 text-gray-800 border-gray-300'
              : data.supports === 'support'
                ? 'bg-green-50 text-green-800 border-green-300'
                : 'bg-red-50 text-red-800 border-red-300'
          }`}>
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              {data.supports === 'neutral' ? (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
              ) : data.supports === 'support' ? (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              ) : (
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              )}
            </svg>
            {data.supports === 'neutral' ? 'Neutral' : data.supports === 'support' ? 'Supports' : 'Refutes'}
          </div>
          
          {/* Show counts if available */}
          {data.supportCount !== undefined && data.refuteCount !== undefined && (
            <span className="text-sm text-gray-500">
              ({data.supportCount} supporting, {data.refuteCount} refuting)
            </span>
          )}
        </div>
      )}

      {/* Refined Statement */}
      {data.refinedStatement && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Refined Statement</h3>
          <p className="text-gray-700">{data.refinedStatement}</p>
        </div>
      )}

      {/* Evaluated Citations (with abstracts and individual evaluations) */}
      {hasEvaluations && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Evaluated Citations</h3>
          <div className="space-y-4">
            {data.evaluatedCitations.map((citation, index) => (
              <div 
                key={index} 
                className={`border-l-4 pl-4 py-3 rounded-lg ${
                  citation.evaluation === 'support' 
                    ? 'border-green-500 bg-green-50' 
                    : citation.evaluation === 'refute'
                    ? 'border-red-500 bg-red-50'
                    : 'border-gray-300 bg-gray-50'
                }`}
              >
                {/* Evaluation Badge */}
                <div className="mb-2">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                    citation.evaluation === 'support'
                      ? 'bg-green-200 text-green-800'
                      : citation.evaluation === 'refute'
                      ? 'bg-red-200 text-red-800'
                      : 'bg-gray-200 text-gray-700'
                  }`}>
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      {citation.evaluation === 'support' ? (
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      ) : citation.evaluation === 'refute' ? (
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      ) : (
                        <circle cx="10" cy="10" r="8" />
                      )}
                    </svg>
                    {citation.evaluation === 'support' ? 'Supports' : citation.evaluation === 'refute' ? 'Refutes' : 'Neutral'}
                  </span>
                </div>
                
                <h4 className="font-semibold text-gray-900 mb-1">{citation.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{citation.cite}</p>
                
                {/* Abstract */}
                {citation.abstract && (
                  <div 
                    className="mt-2 p-3 bg-white rounded border border-gray-200 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
                    onClick={() => setSelectedCitation(citation)}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-gray-500 uppercase">Abstract</p>
                      <span className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Click to expand →
                      </span>
                    </div>
                    {citation.abstract.startsWith("Abstract not available") ? (
                      <p className="text-sm text-gray-500 italic">
                        {citation.abstract}
                      </p>
                    ) : (
                      <div 
                        className="text-sm text-gray-700 leading-relaxed overflow-hidden"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 4,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {highlightEvidence(citation.abstract, citation.evidenceSentence)}
                      </div>
                    )}
                    {citation.evidenceSentence && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <p className="text-xs text-gray-600">
                          <span className="font-semibold">Evidence: </span>
                          <mark className="bg-yellow-200 px-0.5 rounded">{citation.evidenceSentence}</mark>
                        </p>
                      </div>
                    )}
                  </div>
                )}
                
                {citation.url && (
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-indigo-600 hover:text-indigo-800 text-sm"
                  >
                    View Paper →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Fallback: Regular Citations (without evaluation) */}
      {!hasEvaluations && data.citations && data.citations.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Citations</h3>
          <div className="space-y-4">
            {data.citations.map((citation, index) => (
              <div key={index} className="border-l-4 border-indigo-500 pl-4 py-2 rounded-lg bg-indigo-50">
                <h4 className="font-semibold text-gray-900 mb-1">{citation.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{citation.cite}</p>
                
                {/* Abstract for regular citations */}
                {citation.abstract && (
                  <div 
                    className="mt-2 p-3 bg-white rounded border border-gray-200 cursor-pointer hover:border-blue-400 hover:shadow-sm transition-all"
                    onClick={() => setSelectedCitation({
                      title: citation.title,
                      url: citation.url,
                      cite: citation.cite,
                      abstract: citation.abstract,
                      evaluation: 'neutral'
                    })}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-medium text-gray-500 uppercase">Abstract</p>
                      <span className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                        Click to expand →
                      </span>
                    </div>
                    {citation.abstract.startsWith("Abstract not available") ? (
                      <p className="text-sm text-gray-500 italic">
                        {citation.abstract}
                      </p>
                    ) : (
                      <p 
                        className="text-sm text-gray-700 leading-relaxed overflow-hidden"
                        style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 4,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {citation.abstract}
                      </p>
                    )}
                  </div>
                )}
                
                {citation.url && (
                  <a
                    href={citation.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-2 text-indigo-600 hover:text-indigo-800 text-sm"
                  >
                    View Paper →
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {(!data.citations || data.citations.length === 0) && !hasEvaluations && (
        <div className="text-gray-500 text-center py-8">
          No citations found
        </div>
      )}

      {/* Abstract Modal */}
      {selectedCitation && (
        <AbstractModal
          title={selectedCitation.title}
          abstract={selectedCitation.abstract}
          cite={selectedCitation.cite}
          url={selectedCitation.url}
          evaluation={selectedCitation.evaluation}
          evidenceSentence={selectedCitation.evidenceSentence}
          onClose={() => setSelectedCitation(null)}
        />
      )}
    </div>
  )
}

export default ResponseSection
