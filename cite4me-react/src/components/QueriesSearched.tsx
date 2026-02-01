import { ReactNode } from 'react'

type QueriesSearchedProps = {
  queries: string[]
}

function QueriesSearched({ queries }: QueriesSearchedProps): ReactNode {
  if (!queries || queries.length === 0) {
    return null
  }

  return (
    <div className="glass rounded-xl soft-shadow border border-gray-200 p-4 h-fit sticky top-4">
      <h3 className="text-sm font-semibold text-gray-700 tracking-wide mb-4">
        Queries Searched
      </h3>

      <div className="space-y-2">
        {queries.map((query, index) => (
          <div
            key={index}
            className="w-full text-left px-4 py-3 rounded-lg text-sm font-medium bg-white border border-gray-200 text-gray-700 cursor-default"
          >
            <div className="flex items-start gap-2">
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500 to-blue-600 text-white text-xs font-bold flex-shrink-0 mt-0.5">
                {index + 1}
              </span>
              <span className="break-words">{query}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default QueriesSearched
