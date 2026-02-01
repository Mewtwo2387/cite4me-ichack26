import { Citation } from './generateCitations'
import { chatCompletionWithProvider, type ChatMessage, type LLMProviderId } from './llm'

export type EvaluationResult = 'support' | 'refute' | 'neutral'

export type EvaluatedCitation = {
  title: string
  url: string
  cite: string
  abstract: string
  author: string
  evaluation: EvaluationResult
  evidenceSentence?: string // The specific sentence from abstract that supports the evaluation
}

export type EvaluationResponse = {
  evaluatedCitations: EvaluatedCitation[]
  overallSupports: EvaluationResult
  supportCount: number
  refuteCount: number
}

type AIEvaluationResult = {
  url: string
  evaluation: EvaluationResult
  evidenceSentence?: string // The exact sentence from the abstract
}

const EVALUATION_SYSTEM_PROMPT = `You are an academic research evaluation assistant.

Your task is to evaluate whether the abstracts of academic papers support or refute a given statement.

You will be provided with paper abstracts that have already been retrieved. Your job is ONLY to evaluate them.

Return your response as a JSON array with this structure:
[
  {
    "url": "the paper URL",
    "evaluation": "support" | "refute" | "neutral",
    "evidenceSentence": "exact sentence from abstract" // ONLY for support/refute, must be word-for-word quote
  }
]

CRITICAL REQUIREMENTS:
1. For "support" or "refute" evaluations, you MUST identify the EXACT sentence(s) from the abstract that provide the evidence
2. Copy the sentence WORD-FOR-WORD from the abstract - do not paraphrase or summarize
3. If you cannot find a specific sentence in the abstract that clearly supports or refutes the statement, mark it as "neutral"
4. The evidenceSentence must be a direct quote that appears in the abstract text

Evaluation criteria:
- "support": The abstract contains a specific sentence that provides evidence or findings supporting the statement
  - MUST include "evidenceSentence" with the exact quote from the abstract
- "refute": The abstract contains a specific sentence that provides evidence or findings contradicting the statement
  - MUST include "evidenceSentence" with the exact quote from the abstract
- "neutral": The abstract is not directly relevant, does not take a clear position, has no specific supporting/refuting sentence, or says "No abstract available for this paper"
  - Do NOT include "evidenceSentence" for neutral evaluations

Only return the JSON array, no additional text or explanation.`

/**
 * Evaluates citations against the original statement using the selected LLM provider.
 * Uses the abstracts already fetched from OpenAlex to determine if they support or refute the statement.
 */
export async function evaluateStatement(
  statement: string,
  citations: Citation[],
  providerId: LLMProviderId
): Promise<EvaluationResponse> {
  if (citations.length === 0) {
    return {
      evaluatedCitations: [],
      overallSupports: 'neutral',
      supportCount: 0,
      refuteCount: 0
    }
  }

  try {
    const citationsData = citations.map(c => ({
      url: c.url,
      title: c.title,
      author: c.author,
      abstract: c.abstract
    }))

    console.log('🔍 Evaluating Statement:', {
      statement,
      papersToEvaluate: citations.length,
      papers: citationsData.map(c => ({ title: c.title, abstractLength: c.abstract.length }))
    })

    const messages: ChatMessage[] = [
      { role: 'system', content: EVALUATION_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Statement to evaluate: "${statement}"

Papers with their abstracts:
${JSON.stringify(citationsData, null, 2)}

For each paper, evaluate whether its abstract supports or refutes the statement.`
      }
    ]

    const content = await chatCompletionWithProvider(providerId, messages, {
      temperature: 0,
      top_p: 1
    })

    console.log('📝 LLM Evaluation Response:', {
      responseLength: content.length,
      rawResponse: content.substring(0, 500) + (content.length > 500 ? '...' : '')
    })

    // Parse the AI response
    let evaluations: AIEvaluationResult[]
    try {
      evaluations = JSON.parse(content) as AIEvaluationResult[]
    } catch {
      // Try to extract JSON from the response
      const start = content.indexOf("[")
      const end = content.lastIndexOf("]") + 1
      if (start !== -1 && end > start) {
        evaluations = JSON.parse(content.substring(start, end)) as AIEvaluationResult[]
      } else {
        throw new Error("Could not parse evaluation response")
      }
    }

    // Helper function to check if evidence sentence exists in abstract
    const isEvidenceSentenceValid = (abstract: string, evidenceSentence: string): boolean => {
      // Normalize whitespace for comparison
      const normalizedAbstract = abstract.toLowerCase().replace(/\s+/g, ' ').trim()
      const normalizedEvidence = evidenceSentence.toLowerCase().replace(/\s+/g, ' ').trim()
      
      // Check if the evidence sentence (or most of it) appears in the abstract
      return normalizedAbstract.includes(normalizedEvidence)
    }

    // Map evaluations back to citations and validate evidence sentences
    const evaluatedCitations: EvaluatedCitation[] = citations.map(citation => {
      const evaluation = evaluations.find(e => e.url === citation.url)
      
      if (!evaluation) {
        return {
          title: citation.title,
          url: citation.url,
          cite: citation.cite,
          abstract: citation.abstract,
          author: citation.author,
          evaluation: 'neutral'
        }
      }

      // Validate evidence sentence for support/refute evaluations
      if (evaluation.evaluation === 'support' || evaluation.evaluation === 'refute') {
        const evidenceSentence = evaluation.evidenceSentence?.trim()
        
        // If no evidence sentence provided, or it doesn't exist in abstract, mark as neutral
        if (!evidenceSentence || !isEvidenceSentenceValid(citation.abstract, evidenceSentence)) {
          console.warn(`Invalid evidence for ${citation.url}, marking as neutral`)
          return {
            title: citation.title,
            url: citation.url,
            cite: citation.cite,
            abstract: citation.abstract,
            author: citation.author,
            evaluation: 'neutral'
          }
        }

        // Valid evidence sentence found
        return {
          title: citation.title,
          url: citation.url,
          cite: citation.cite,
          abstract: citation.abstract,
          author: citation.author,
          evaluation: evaluation.evaluation,
          evidenceSentence: evidenceSentence
        }
      }

      // Neutral evaluation
      return {
        title: citation.title,
        url: citation.url,
        cite: citation.cite,
        abstract: citation.abstract,
        author: citation.author,
        evaluation: 'neutral'
      }
    })

    // Calculate overall support/refute/neutral
    const supportCount = evaluatedCitations.filter(c => c.evaluation === 'support').length
    const refuteCount = evaluatedCitations.filter(c => c.evaluation === 'refute').length
    const neutralCount = evaluatedCitations.filter(c => c.evaluation === 'neutral').length
    const overallSupports: EvaluationResult =
      supportCount > refuteCount ? 'support' : supportCount < refuteCount ? 'refute' : 'neutral'

    console.log('✅ Evaluation Complete:', {
      totalPapers: evaluatedCitations.length,
      support: supportCount,
      refute: refuteCount,
      neutral: neutralCount,
      overall: overallSupports,
      papersWithEvidence: evaluatedCitations.filter(c => c.evidenceSentence).length
    })

    return {
      evaluatedCitations,
      overallSupports,
      supportCount,
      refuteCount
    }
  } catch (error) {
    console.error("Error evaluating statement:", error)
    throw error
  }
}
