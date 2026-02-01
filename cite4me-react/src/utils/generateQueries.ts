import {
  chatCompletionWithProvider,
  type ChatMessage,
  type LLMProviderId,
} from './llm'

const SYSTEM_PROMPT = `You are an academic research retrieval assistant.

Task: Given a research statement, generate 3–5 high-quality OpenAlex \`search\` queries and return ONLY a JSON array of strings (e.g. ["q1","q2"]). No explanation, no metadata, no other output.

Constraints:
- Each query must be keyword-only (no natural-language questions or sentences).
- 3–10 words per query; concise and keyword-rich.
- Use domain-specific terms when relevant (e.g., PM2.5, particulate matter, emissions, longitudinal).
- If including a time range, use \`YYYY-YYYY\` (e.g., 2014-2024).
- Avoid quotation marks, filler words, and evaluative/adjective phrasing (e.g., "less serious", "better").
- Do NOT return boolean operators unless the user explicitly requests them.
- Ensure queries are OpenAlex-friendly (title/abstract keyword focus).

Example
Input: "the global air pollution has become less serious over the past 10 years"
Output:
["global PM2.5 trends 2014-2024","PM2.5 concentration decline 2014-2024 global","ambient particulate matter trend global 2014-2024"]`

const SINGLE_QUERY_SYSTEM_PROMPT = `You are an academic research retrieval assistant.

Task: Given a research statement, generate EXACTLY ONE high-quality OpenAlex search query string and return only that string (no JSON, no quotes, no explanation).

Constraints:
- Keyword-only, 3–10 words.
- Include domain-specific terms when relevant and a year-range if applicable (YYYY-YYYY).
- No natural language, no filler words, no boolean operators unless explicitly asked.
 - Avoid evaluative/adjective phrasing (e.g., "less serious", "better").

Example
Input: "the global air pollution has become less serious over the past 10 years"
Output:
global PM2.5 trends 2014-2024`

export async function generateQueries(
  statement: string,
  providerId: LLMProviderId
): Promise<string[]> {
  const messages: ChatMessage[] = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: `Generate OpenAlex search queries for this statement: ${statement}` },
  ]

  try {
    const content = await chatCompletionWithProvider(providerId, messages, {
      temperature: 1,
      top_p: 1,
    })

    // Parse JSON response
    try {
      return JSON.parse(content) as string[]
    } catch {
      // If the response isn't pure JSON, try to extract it
      const start = content.indexOf('[')
      const end = content.lastIndexOf(']') + 1
      if (start !== -1 && end > start) {
        return JSON.parse(content.substring(start, end)) as string[]
      }
      throw new Error('Could not parse search queries from response')
    }
  } catch (error) {
    console.error('Error generating queries:', error)
    throw error
  }
}

/**
 * Generates a single search query using the selected LLM provider.
 * Used for iterative searching where we generate one query at a time.
 */
export async function generateSingleQuery(
  statement: string,
  providerId: LLMProviderId,
  previousQueries: string[] = []
): Promise<string> {
  const previousQueriesText = previousQueries.length > 0
    ? `\n\nPrevious queries already tried (generate a DIFFERENT query):\n${previousQueries.map(q => `- ${q}`).join('\n')}`
    : ''

  console.log('🔍 Generating Single Query:', {
    statement,
    previousQueriesCount: previousQueries.length,
    previousQueries
  })

  const messages: ChatMessage[] = [
    { role: 'system', content: SINGLE_QUERY_SYSTEM_PROMPT },
    { role: 'user', content: `Generate ONE OpenAlex search query for this statement: ${statement}${previousQueriesText}` },
  ]

  try {
    const content = await chatCompletionWithProvider(providerId, messages, {
      temperature: 1,
      top_p: 1,
    })

    // Return the query string directly, cleaning up any quotes or extra whitespace
    const query = content.trim().replace(/^["']|["']$/g, '')
    
    console.log('✅ Generated Query:', query)
    
    return query
  } catch (error) {
    console.error('❌ Error generating single query:', error)
    throw error
  }
}
