import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateCitations, fetchCitationsForQuery } from '../utils/generateCitations'

describe('generateCitations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fetch and combine citations from multiple queries', async () => {
    const mockResponse = {
      results: [
        {
          title: 'Test Paper 1',
          publication_year: 2023,
          authorships: [
            { author: { display_name: 'Author 1' } },
            { author: { display_name: 'Author 2' } },
          ],
          doi: 'https://doi.org/10.1234/test1',
          id: 'W123',
          abstract_inverted_index: { 'Test': [0], 'abstract': [1] },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await generateCitations(['query1', 'query2'])

    expect(result).toHaveLength(2)
    expect(result[0]).toMatchObject({
      title: 'Test Paper 1',
      url: 'https://doi.org/10.1234/test1',
      cite: expect.stringContaining('Author 1') as string,
      abstract: 'Test abstract',
    })
    expect(mockFetch).toHaveBeenCalledTimes(2)

    vi.unstubAllGlobals()
  })

  it('should handle API errors gracefully', async () => {
    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchCitationsForQuery('error query')

    expect(result).toEqual([])
    expect(mockFetch).toHaveBeenCalledTimes(1)

    vi.unstubAllGlobals()
  })

  it('should format citations correctly with multiple authors', async () => {
    const mockResponse = {
      results: [
        {
          title: 'Multi-Author Paper',
          publication_year: 2022,
          authorships: [
            { author: { display_name: 'Dr. Smith' } },
            { author: { display_name: 'Dr. Johnson' } },
            { author: { display_name: 'Dr. Williams' } },
            { author: { display_name: 'Dr. Brown' } },
          ],
          doi: 'https://doi.org/10.5678/multi',
          id: 'W456',
          abstract_inverted_index: { 'Sample': [0], 'abstract': [1] },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchCitationsForQuery('multi author')

    expect(result).toHaveLength(1)
    expect(result[0].cite).toContain('Dr. Smith, Dr. Johnson, Dr. Williams, et al.')
    expect(result[0].cite).toContain('(2022)')

    vi.unstubAllGlobals()
  })

  it('should handle missing author data', async () => {
    const mockResponse = {
      results: [
        {
          title: 'No Authors Paper',
          publication_year: 2021,
          authorships: [],
          doi: 'https://doi.org/10.9999/noauth',
          id: 'W789',
          abstract_inverted_index: { 'No': [0], 'author': [1], 'abstract': [2] },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchCitationsForQuery('no authors')

    expect(result).toHaveLength(1)
    expect(result[0].cite).toContain('(2021)')

    vi.unstubAllGlobals()
  })

  it('should use fallback URL when DOI is not available', async () => {
    const mockResponse = {
      results: [
        {
          title: 'Paper Without DOI',
          publication_year: 2020,
          authorships: [{ author: { display_name: 'Author' } }],
          id: 'https://openalex.org/W999',
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchCitationsForQuery('no doi')

    expect(result).toHaveLength(1)
    expect(result[0].url).toBe('https://openalex.org/W999')

    vi.unstubAllGlobals()
  })

  it('should handle empty API responses', async () => {
    const mockResponse = {
      results: [],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await fetchCitationsForQuery('empty result')

    expect(result).toEqual([])

    vi.unstubAllGlobals()
  })
})
