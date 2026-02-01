import { ReactNode, useState } from 'react'

type QuerySidebarProps = {
  queries: string[]
  onQueryClick: (query: string) => void
  loading: boolean
  activeQuery: string | null
}

function QuerySidebar({ queries, onQueryClick, loading, activeQuery }: QuerySidebarProps): ReactNode {
  const [showInfo, setShowInfo] = useState(false)

  if (!queries || queries.length === 0) {
    return null
  }

  return (
    <div className="glass rounded-xl soft-shadow border border-gray-200 p-4 h-fit sticky top-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700 tracking-wide">
          Suggested Queries
        </h3>
        <button
          onClick={() => setShowInfo(!showInfo)}
          className="text-gray-400 hover:text-indigo-600 transition-colors"
          aria-label="Information about search queries"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </button>
      </div>

      {showInfo && (
        <div className="mb-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg text-sm text-gray-700">
          <p className="font-medium text-indigo-900 mb-1">How it works:</p>
          <p>
            We use AI to generate targeted search queries based on your research statement, 
            then search for relevant academic papers using these queries. 
            Click a query to see papers found for that specific search.
          </p>
        </div>
      )}

      <div className="space-y-2">
        {queries.map((query, index) => (
          <button
            key={index}
            onClick={() => onQueryClick(query)}
            disabled={loading}
            className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 border ${
              activeQuery === query
                ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                : 'bg-white border-gray-200 text-gray-700 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600'
            } ${loading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="flex items-start gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white text-xs font-bold flex-shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span className="break-words">{query}</span>
            </div>
            {activeQuery === query && loading && (
              <div className="mt-2 flex items-center gap-2 text-indigo-500">
                <svg className="w-4 h-4 spinner" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.2" />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-xs">Fetching...</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

export default QuerySidebar
