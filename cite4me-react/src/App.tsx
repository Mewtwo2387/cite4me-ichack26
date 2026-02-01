import { useState, ReactNode } from 'react'
import Navbar from './components/Navbar'
import SearchSection from './components/SearchSection'
import ResponseSection from './components/ResponseSection'
import QuerySidebar from './components/QuerySidebar'
import ApiKeysModal from './components/ApiKeysModal'
import ProgressIndicator from './components/ProgressIndicator'
import { fetchCitationsForQuery } from './utils/generateCitations'
import { evaluateStatement } from './utils/evaluateStatement'
import { LLM_PROVIDERS, DEFAULT_LLM_PROVIDER, type LLMProviderId } from './utils/llm'
import { SearchResponse, ProcessProgress } from './types'

function App(): ReactNode {
  const [showModal, setShowModal] = useState(false)
  const [response, setResponse] = useState<SearchResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [queries, setQueries] = useState<string[]>([])
  const [sidebarLoading, setSidebarLoading] = useState(false)
  const [activeQuery, setActiveQuery] = useState<string | null>(null)
  const [progress, setProgress] = useState<ProcessProgress>({ stage: 'idle' })

  const handleSearchComplete = (searchResult: SearchResponse) => {
    setResponse(searchResult)
    if (searchResult.queries) {
      setQueries(searchResult.queries)
      // set the active query to the first query initially
      setActiveQuery(searchResult.queries[0])
    }
  }

  const handleQueryClick = async (query: string) => {
    setActiveQuery(query)
    setSidebarLoading(true)

    try {
      const providerId = (localStorage.getItem('llm_provider') as LLMProviderId | null) || DEFAULT_LLM_PROVIDER
      const config = LLM_PROVIDERS[providerId]
      const token = localStorage.getItem(config.tokenKey)
      if (!token?.trim()) {
        console.error(`No API key found for ${providerId}`)
        return
      }

      // Show searching progress
      const queryIndex = queries.indexOf(query)
      setProgress({
        stage: 'searching-papers',
        currentQuery: query,
        totalQueries: queries.length,
        currentQueryIndex: queryIndex,
        message: 'Searching OpenAlex for relevant academic papers...'
      })

      const citations = await fetchCitationsForQuery(query)
      
      // Show evaluation progress
      setProgress({
        stage: 'evaluating-papers',
        message: `Evaluating ${citations.length} papers against your statement...`
      })

      const originalStatement = response?.refinedStatement || ''
      const evaluation = await evaluateStatement(originalStatement, citations, providerId)

      // Filter only support/refute papers (discard neutral)
      const relevantCitations = evaluation.evaluatedCitations.filter(
        c => c.evaluation === 'support' || c.evaluation === 'refute'
      )

      if (relevantCitations.length === 0) {
        setProgress({
          stage: 'complete',
          message: 'No relevant papers found for this query (all were neutral).'
        })
      } else {
        setProgress({
          stage: 'complete',
          message: `Found ${relevantCitations.length} relevant papers!`
        })
      }

      // Calculate support/refute counts
      const supportCount = relevantCitations.filter(c => c.evaluation === 'support').length
      const refuteCount = relevantCitations.filter(c => c.evaluation === 'refute').length
      const overallSupports = supportCount > refuteCount ? 'support' : supportCount < refuteCount ? 'refute' : 'neutral'

      setResponse(prev => {
        if (prev) {
          return {
            ...prev,
            citations: relevantCitations.map(ec => ({
              title: ec.title,
              url: ec.url,
              cite: ec.cite,
              abstract: ec.abstract
            })),
            supports: overallSupports,
            evaluatedCitations: relevantCitations,
            supportCount,
            refuteCount
          }
        }
        return null
      })
    } catch (error) {
      console.error('Error fetching citations for query:', error)
      setProgress({ stage: 'idle' })
    } finally {
      setSidebarLoading(false)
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
                <QuerySidebar
                  queries={queries}
                  onQueryClick={(query) => { void handleQueryClick(query) }}
                  loading={sidebarLoading}
                  activeQuery={activeQuery}
                />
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
