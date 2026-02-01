import { useState, ReactNode } from 'react'
import Navbar from './components/Navbar'
import SearchSection from './components/SearchSection'
import ResponseSection from './components/ResponseSection'
import QueriesSearched from './components/QueriesSearched'
import ApiKeysModal from './components/ApiKeysModal'
import ProgressIndicator from './components/ProgressIndicator'
import { SearchResponse, ProcessProgress } from './types'

function App(): ReactNode {
  const [showModal, setShowModal] = useState(false)
  const [response, setResponse] = useState<SearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [queries, setQueries] = useState<string[]>([])
  const [progress, setProgress] = useState<ProcessProgress>({ stage: 'idle' })

  const handleSearchComplete = (searchResult: SearchResponse) => {
    setResponse(searchResult)
    if (searchResult.queries) {
      setQueries(searchResult.queries)
    }
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <Navbar onApiKeysClick={() => setShowModal(true)} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-4xl mx-auto mb-8">
          <SearchSection
            onSearch={handleSearchComplete}
            setLoading={setLoading}
            loading={loading}
            onProgressUpdate={setProgress}
          />
        </div>

        {/* Progress Indicator */}
        <div className="max-w-4xl mx-auto mb-8">
          <ProgressIndicator progress={progress} />
        </div>

        {response && (
          <div className="flex gap-6">
            <div className="flex-1 min-w-0">
              <ResponseSection data={response} />
            </div>

            {queries.length > 0 && (
              <div className="w-72 flex-shrink-0">
                <QueriesSearched queries={queries} />
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && (
        <ApiKeysModal onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}

export default App
