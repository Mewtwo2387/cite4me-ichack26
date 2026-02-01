import { Citation } from './utils/generateCitations'
import { EvaluatedCitation } from './utils/evaluateStatement'

export type ProcessStage = 
  | 'idle'
  | 'generating-queries'
  | 'searching-papers'
  | 'evaluating-papers'
  | 'refining-statement'
  | 'complete'

export type ProcessProgress = {
  stage: ProcessStage
  currentQuery?: string
  totalQueries?: number
  currentQueryIndex?: number
  message?: string
}

export type SearchResponse = {
  success: boolean
  supports: 'support' | 'refute' | 'neutral'
  refinedStatement: string
  citations: Citation[]
  queries: string[]
  evaluatedCitations: EvaluatedCitation[]
  supportCount: number
  refuteCount: number
  queriesSearched?: number
}
