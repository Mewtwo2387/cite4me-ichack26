import { useState, useEffect, FormEvent, ReactNode } from 'react'
import { generateSingleQuery } from '../utils/generateQueries'
import { fetchCitationsForQuery } from '../utils/generateCitations'
import { evaluateStatement } from '../utils/evaluateStatement'
import { refineStatement } from '../utils/refineStatement'
import { SearchResponse, ProcessProgress } from '../types'
import { type EvaluatedCitation } from '../utils/evaluateStatement'
import {
  LLM_PROVIDERS,
  LLM_PROVIDER_LABELS,
  DEFAULT_LLM_PROVIDER,
  type LLMProviderId,
} from '../utils/llm'

const LLM_PROVIDER_IDS = Object.keys(LLM_PROVIDERS) as LLMProviderId[]

type SearchSectionProps = {
  onSearch: (data: SearchResponse) => void
  setLoading: (loading: boolean) => void
  loading: boolean
  onProgressUpdate: (progress: ProcessProgress) => void
}

function SearchSection({ onSearch, setLoading, loading, onProgressUpdate }: SearchSectionProps): ReactNode {
  const [searchInput, setSearchInput] = useState('')
  const [providerId, setProviderId] = useState<LLMProviderId>(() => {
    const saved = localStorage.getItem('llm_provider') as LLMProviderId | null
    return (saved && LLM_PROVIDER_IDS.includes(saved)) ? saved : DEFAULT_LLM_PROVIDER
  })
  const [error, setError] = useState('')

  useEffect(() => {
    localStorage.setItem('llm_provider', providerId)
  }, [providerId])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')

    const query = searchInput.trim()
    if (!query) {
      setError('Please enter a search query')
      return
    }

    const config = LLM_PROVIDERS[providerId]
    const token = localStorage.getItem(config.tokenKey)
    if (!token?.trim()) {
      setError(
        providerId === 'ANTHROPIC_CLAUDE'
          ? 'Anthropic API key required. Add it in API Keys (top left).'
          : 'GitHub token required. Add it in API Keys (top left).'
      )
      return
    }

    setLoading(true)
    onProgressUpdate({ stage: 'idle' })

    // Clear previous results immediately
    onSearch({
      success: false,
      supports: 'neutral',
      refinedStatement: query,
      citations: [],
      queries: [],
      evaluatedCitations: [],
      supportCount: 0,
      refuteCount: 0
    })

    try {
      const MAX_LOOPS = 3
      const TARGET_RELEVANT_PAPERS = 5
      const allRelevantCitations: EvaluatedCitation[] = []
      const allSearchQueries: string[] = []
      let loopCount = 0

      while (loopCount < MAX_LOOPS && allRelevantCitations.length < TARGET_RELEVANT_PAPERS) {
        loopCount++
        
        // Stage 1: Generate a single query
        onProgressUpdate({ 
          stage: 'generating-queries',
          message: `Generating search query (attempt ${loopCount}/${MAX_LOOPS})...`,
          currentQueryIndex: loopCount - 1,
          totalQueries: MAX_LOOPS
        })
        
        const searchQuery = await generateSingleQuery(query, providerId, allSearchQueries)
        allSearchQueries.push(searchQuery)

        // Stage 2: Search papers
        onProgressUpdate({ 
          stage: 'searching-papers',
          currentQuery: searchQuery,
          totalQueries: MAX_LOOPS,
          currentQueryIndex: loopCount - 1,
          message: `Searching for papers (attempt ${loopCount}/${MAX_LOOPS})...`
        })
        
        const citations = await fetchCitationsForQuery(searchQuery)

        if (citations.length === 0) {
          continue // Try next query
        }

        // Stage 3: Evaluate papers
        onProgressUpdate({ 
          stage: 'evaluating-papers',
          message: `Evaluating ${citations.length} papers (attempt ${loopCount}/${MAX_LOOPS})...`,
          currentQueryIndex: loopCount - 1,
          totalQueries: MAX_LOOPS
        })
        
        const evaluation = await evaluateStatement(query, citations, providerId)

        // Filter only support/refute papers (discard neutral)
        const relevantCitations = evaluation.evaluatedCitations.filter(
          c => c.evaluation === 'support' || c.evaluation === 'refute'
        )

        // Add relevant citations
        allRelevantCitations.push(...relevantCitations)

        onProgressUpdate({
          stage: 'evaluating-papers',
          message: `Found ${relevantCitations.length} relevant papers. Total: ${allRelevantCitations.length}/${TARGET_RELEVANT_PAPERS}`,
          currentQueryIndex: loopCount - 1,
          totalQueries: MAX_LOOPS
        })

        // If we have enough, break early
        if (allRelevantCitations.length >= TARGET_RELEVANT_PAPERS) {
          break
        }
      }

      // Check if we found any relevant papers
      if (allRelevantCitations.length === 0) {
        setError('Could not find any relevant papers that support or refute your statement after 3 attempts. Try rephrasing your query.')
        onProgressUpdate({ stage: 'idle' })
        return
      }

      // Take only the first 5 relevant papers
      const finalCitations = allRelevantCitations.slice(0, TARGET_RELEVANT_PAPERS)

      // Calculate overall support/refute
      const supportCount = finalCitations.filter(c => c.evaluation === 'support').length
      const refuteCount = finalCitations.filter(c => c.evaluation === 'refute').length
      const overallSupports = supportCount > refuteCount ? 'support' : supportCount < refuteCount ? 'refute' : 'neutral'

      // Stage 4: Refine statement using selected citations
      onProgressUpdate({ 
        stage: 'refining-statement',
        message: 'Refining statement based on citation evidence...'
      })

      let refinedStatement: string
      try {
        refinedStatement = await refineStatement(query, finalCitations, providerId)
      } catch (err) {
        console.warn('Refinement failed, using original statement:', err)
        refinedStatement = query
      }

      // Stage 5: Complete
      onProgressUpdate({ 
        stage: 'complete',
        message: `Analysis complete! Found ${finalCitations.length} relevant papers.`
      })

      onSearch({
        success: true,
        supports: overallSupports,
        refinedStatement,
        citations: finalCitations.map(ec => ({
          title: ec.title,
          url: ec.url,
          cite: ec.cite,
          abstract: ec.abstract,
          author: ec.author
        })),
        queries: allSearchQueries,
        evaluatedCitations: finalCitations,
        supportCount,
        refuteCount
      })
    } catch (err) {
      setError(`Error: ${err instanceof Error ? err.message : 'Unknown error'}`)
      console.error('Error:', err)
      onProgressUpdate({ stage: 'idle' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass rounded-xl soft-shadow border border-gray-200 p-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-500 to-blue-600 text-white">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7a2 2 0 012-2h3l2-2h4l2 2h3a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Research Search</h3>
          <p className="text-sm text-gray-500">Generate queries and evaluate papers</p>
        </div>
      </div>

      <form onSubmit={(e) => { void handleSubmit(e) }} className="space-y-4">
        <div className="relative">
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            id="searchInput"
            placeholder="Enter your research statement..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            LLM Provider
          </label>
          <select
            value={providerId}
            onChange={(e) => setProviderId(e.target.value as LLMProviderId)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 bg-white"
          >
            {LLM_PROVIDER_IDS.map((id) => (
              <option key={id} value={id}>
                {LLM_PROVIDER_LABELS[id]}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-3 bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 text-white rounded-lg hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all duration-200 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="w-5 h-5 mr-2 spinner" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.2" />
                <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Generating Citations...
            </>
          ) : (
            <>
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Search Academic Papers
            </>
          )}
        </button>
      </form>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">
            <strong>Error:</strong> {error}
          </p>
          {error.includes('401') && (
            <p className="text-red-600 text-xs mt-2">
              Make sure your API key is valid. Check API Keys in the top left.
            </p>
          )}
        </div>
      )}
    </div>
  )
}

export default SearchSection
