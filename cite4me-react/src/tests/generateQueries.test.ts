import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateQueries } from '../utils/generateQueries'

describe('generateQueries', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should generate search queries from a statement', async () => {
    const mockResponse = {
      choices: [
        {
          message: {
            content: JSON.stringify([
              'machine learning algorithms',
              'deep learning applications',
              'neural networks',
            ]),
          },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await generateQueries(
      'machine learning',
      'token123'
    )

    expect(result).toEqual([
      'machine learning algorithms',
      'deep learning applications',
      'neural networks',
    ])
    expect(mockFetch).toHaveBeenCalledTimes(1)
    expect(mockFetch).toHaveBeenCalledWith(
      'https://models.github.ai/inference/chat/completions',
      expect.objectContaining({
        method: 'POST',
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
          'Authorization': 'Bearer token123',
        }),
      })
    )

    vi.unstubAllGlobals()
  })

  it('should throw error if no token is provided', async () => {
    await expect(generateQueries('test statement', '')).rejects.toThrow(
      'GitHub token is required'
    )
  })

  it('should handle API errors', async () => {
    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    await expect(generateQueries('test', 'token')).rejects.toThrow(
      'API error: 401 Unauthorized'
    )

    vi.unstubAllGlobals()
  })

  it('should parse JSON from response content', async () => {
    const mockResponse = {
      choices: [
        {
          message: {
            content: '["query1", "query2", "query3", "query4", "query5"]',
          },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await generateQueries('test', 'token')

    expect(result).toEqual(['query1', 'query2', 'query3', 'query4', 'query5'])

    vi.unstubAllGlobals()
  })

  it('should extract JSON from mixed content', async () => {
    const mockResponse = {
      choices: [
        {
          message: {
            content:
              'Here are the queries: ["query1", "query2", "query3"] These are academic search terms.',
          },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    const result = await generateQueries('test', 'token')

    expect(result).toEqual(['query1', 'query2', 'query3'])

    vi.unstubAllGlobals()
  })

  it('should throw error if JSON cannot be parsed', async () => {
    const mockResponse = {
      choices: [
        {
          message: {
            content: 'This is not valid JSON and has no array brackets',
          },
        },
      ],
    }

    const mockFetch = vi.fn()
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    } as Response)

    vi.stubGlobal('fetch', mockFetch)

    await expect(generateQueries('test', 'token')).rejects.toThrow(
      'Could not parse search queries from response'
    )

    vi.unstubAllGlobals()
  })
})
