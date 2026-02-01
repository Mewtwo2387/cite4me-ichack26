import { ReactNode } from 'react'
import { ProcessProgress } from '../types'

type ProgressIndicatorProps = {
  progress: ProcessProgress
}

function ProgressIndicator({ progress }: ProgressIndicatorProps): ReactNode {
  const getStageIcon = (stage: string) => {
    switch (stage) {
      case 'generating-queries':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        )
      case 'searching-papers':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        )
      case 'evaluating-papers':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        )
      case 'refining-statement':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        )
      case 'complete':
        return (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        )
      default:
        return null
    }
  }

  const getStageLabel = (stage: string) => {
    switch (stage) {
      case 'generating-queries':
        return 'Generating Search Queries'
      case 'searching-papers':
        return 'Searching Academic Papers'
      case 'evaluating-papers':
        return 'Evaluating Papers'
      case 'refining-statement':
        return 'Refining Statement'
      case 'complete':
        return 'Complete'
      default:
        return 'Processing'
    }
  }

  if (progress.stage === 'idle') {
    return null
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0 mt-0.5">
          {progress.stage === 'complete' ? (
            <div className="text-green-600">{getStageIcon(progress.stage)}</div>
          ) : (
            <div className="text-blue-600 animate-pulse">{getStageIcon(progress.stage)}</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">
              {getStageLabel(progress.stage)}
            </h3>
            {progress.totalQueries && progress.currentQueryIndex !== undefined && (
              <span className="text-xs text-gray-500">
                {progress.currentQueryIndex + 1} / {progress.totalQueries}
              </span>
            )}
          </div>
          
          {progress.currentQuery && (
            <div className="mt-2 bg-white rounded px-3 py-2 border border-blue-100">
              <p className="text-xs font-mono text-gray-700 break-words">
                "{progress.currentQuery}"
              </p>
            </div>
          )}
          
          {progress.message && (
            <p className="mt-1 text-sm text-gray-600">
              {progress.message}
            </p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      {progress.stage !== 'complete' && (
        <div className="mt-3 w-full bg-blue-100 rounded-full h-1.5 overflow-hidden">
          <div className="h-full bg-blue-600 rounded-full animate-progress-slide" />
        </div>
      )}
    </div>
  )
}

export default ProgressIndicator
