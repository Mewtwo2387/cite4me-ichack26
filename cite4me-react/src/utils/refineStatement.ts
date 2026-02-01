import { chatCompletionWithProvider, type ChatMessage, type LLMProviderId } from './llm'
import type { EvaluatedCitation } from './evaluateStatement'

const REFINE_SYSTEM_PROMPT = `You are an academic writing assistant. Your task is to make MINOR edits to a research statement to add precision using evidence from the cited papers.

The refined statement should be APPROXIMATELY THE SAME as the original. Only add specificity where the citations provide concrete details:
- Numbers, percentages, or statistics (e.g. "75%", "3-fold")
- Timeframes (e.g. "in the past 2 years", "between 2019-2023")

Example: "AI usage had increased" → "AI usage had increased by 75% in the past 2 years" (if citations support it)

Rules:
- Keep the original structure and wording as much as possible
- Only add details that appear in the evidence sentences or abstracts
- If no specific numbers/timeframes/scope are found in the citations, return the original statement unchanged
- Do NOT rewrite, paraphrase broadly, or add caveats like "according to studies"
- Do NOT include citations or references in the output
- Do NOT sway away from the context of the original statement. For example, if the original statement is "Obesity rate increased globally", do not change it to "Obesity rate increased by 33% among incident patients with ESRD." - The original statement is about the global obesity rate, not about the obesity rate among incident patients with ESRD.

Return ONLY the refined statement, with no preamble, quotes, or explanation.`

/**
 * Refines the original statement using evidence from the selected citations.
 * Uses an LLM call after all citations have been evaluated.
 */
export async function refineStatement(
  originalStatement: string,
  evaluatedCitations: EvaluatedCitation[],
  providerId: LLMProviderId
): Promise<string> {
  if (evaluatedCitations.length === 0) {
    return originalStatement
  }

  const citationsContext = evaluatedCitations
    .map((c) => {
      const evalLabel = c.evaluation === 'support' ? 'SUPPORTS' : 'REFUTES'
      const evidence = c.evidenceSentence ? ` Evidence: "${c.evidenceSentence}"` : ''
      return `- [${evalLabel}] "${c.title}" (${c.author}): ${c.abstract.substring(0, 300)}${c.abstract.length > 300 ? '...' : ''}${evidence}`
    })
    .join('\n\n')

  const messages: ChatMessage[] = [
    { role: 'system', content: REFINE_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Original statement: "${originalStatement}"

Papers and their evaluations:
${citationsContext}

Add minor precision (numbers, timeframes, scope) only if the evidence above provides concrete details. Otherwise return the original statement unchanged. Return only the refined statement.`
    }
  ]

  const content = await chatCompletionWithProvider(providerId, messages, {
    temperature: 0.1,
    top_p: 1
  })

  const refined = content.trim().replace(/^["']|["']$/g, '')
  return refined || originalStatement
}
