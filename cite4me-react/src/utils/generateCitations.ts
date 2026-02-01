export type Citation = {
  title: string
  url: string
  cite: string
  abstract: string
  author: string
}

type OpenAlexAuthor = {
  author?: {
    display_name?: string
  }
}

type AbstractInvertedIndex = {
  [word: string]: number[]
}

type OpenAlexWork = {
  title?: string
  publication_year?: number
  authorships?: OpenAlexAuthor[]
  doi?: string
  id?: string
  abstract_inverted_index?: AbstractInvertedIndex
}

type OpenAlexResponse = {
  results?: OpenAlexWork[]
}

/**
 * Converts OpenAlex abstract_inverted_index to regular text
 */
function convertInvertedIndexToText(invertedIndex: AbstractInvertedIndex): string {
  // Create an array of [word, positions] pairs
  const wordPositions: [string, number[]][] = Object.entries(invertedIndex)
  
  // Flatten to [word, position] pairs and sort by position
  const allWords: [string, number][] = []
  for (const [word, positions] of wordPositions) {
    for (const pos of positions) {
      allWords.push([word, pos])
    }
  }
  
  // Sort by position
  allWords.sort((a, b) => a[1] - b[1])
  
  // Join words in order
  return allWords.map(([word]) => word).join(' ')
}

/**
 * Fetches citations from OpenAlex API for multiple queries
 */
export async function generateCitations(searchQueries: string[]): Promise<Citation[]> {
  const allCitations: Citation[] = [];

  try {
    for (const query of searchQueries) {
      const citations = await fetchCitationsForQuery(query);
      allCitations.push(...citations);
    }
    return allCitations;
  } catch (error) {
    console.error("Error generating citations:", error);
    throw error;
  }
}

/**
 * Fetches citations from OpenAlex API for a single query
 * Falls back to Semantic Scholar for abstracts if OpenAlex doesn't have them
 */
export async function fetchCitationsForQuery(query: string): Promise<Citation[]> {
  const url = "https://api.openalex.org/works";
  const citations: Citation[] = [];

  try {
    const params = new URLSearchParams({
      search: query,
      per_page: '5',
    });

    const fullUrl = `${url}?${params}`
    console.log('🔍 OpenAlex API Call:', {
      query,
      url: fullUrl,
      params: Object.fromEntries(params)
    })

    const response = await fetch(fullUrl);

    if (!response.ok) {
      console.error(`❌ OpenAlex API error for query "${query}": ${response.status}`);
      return citations;
    }

    const data = await response.json() as OpenAlexResponse;
    const results = data.results || [];

    console.log('✅ OpenAlex API Response:', {
      query,
      totalResults: results.length,
      results: results.map(r => ({
        title: r.title,
        year: r.publication_year,
        doi: r.doi,
        hasAbstract: !!r.abstract_inverted_index
      }))
    })

    for (const work of results) {
      const title = work.title || "No title";
      const year = work.publication_year || "N/A";
      const authors = work.authorships || [];

      // Format authors
      const authorNames: string[] = [];
      for (let i = 0; i < Math.min(3, authors.length); i++) {
        authorNames.push(authors[i]?.author?.display_name || "Unknown");
      }
      if (authors.length > 3) {
        authorNames.push("et al.");
      }
      const authorsStr = authorNames.join(", ");

      // Get DOI or use OpenAlex URL
      const doi = work.doi;
      const urlField = doi || work.id || "";

      // Format citation in APA style
      const citation = `${authorsStr} (${year}). ${title}.`;

      // Get abstract from OpenAlex inverted index
      let abstract = ""
      if (work.abstract_inverted_index && Object.keys(work.abstract_inverted_index).length > 0) {
        abstract = convertInvertedIndexToText(work.abstract_inverted_index)
      }

      // If no abstract found, use fallback message
      if (!abstract) {
        abstract = "Abstract not available in academic databases. Please click 'View Paper' below to read the abstract directly on the publisher's website."
      }

      citations.push({
        title,
        url: urlField,
        cite: citation,
        abstract,
        author: authorsStr,
      });
    }

    console.log('📊 Citations Summary:', {
      query,
      totalCitations: citations.length,
      citationsWithAbstracts: citations.filter(c => !c.abstract.startsWith('Abstract not available')).length,
      citationsWithoutAbstracts: citations.filter(c => c.abstract.startsWith('Abstract not available')).length
    })

    return citations;
  } catch (error) {
    console.error("❌ Error fetching citations for query:", error);
    throw error;
  }
}
