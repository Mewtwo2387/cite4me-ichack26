import { useState, useEffect, ReactNode } from 'react'

type ApiKeysModalProps = {
  onClose: () => void
}

function ApiKeysModal({ onClose }: ApiKeysModalProps): ReactNode {
  const [githubToken, setGithubToken] = useState('')
  const [anthropicToken, setAnthropicToken] = useState('')
  const [status, setStatus] = useState('')
  const [showGithubToken, setShowGithubToken] = useState(false)
  const [showAnthropicToken, setShowAnthropicToken] = useState(false)

  useEffect(() => {
    const savedGithub = localStorage.getItem('github_token')
    const savedAnthropic = localStorage.getItem('anthropic_token')
    if (savedGithub) setGithubToken(savedGithub)
    if (savedAnthropic) setAnthropicToken(savedAnthropic)
  }, [])

  const handleSave = () => {
    const hasGithub = githubToken.trim().length > 0
    const hasAnthropic = anthropicToken.trim().length > 0

    if (!hasGithub && !hasAnthropic) {
      setStatus('Please enter at least one API key')
      return
    }

    if (hasGithub) localStorage.setItem('github_token', githubToken.trim())
    else localStorage.removeItem('github_token')
    if (hasAnthropic) localStorage.setItem('anthropic_token', anthropicToken.trim())
    else localStorage.removeItem('anthropic_token')

    setStatus('✓ API keys saved successfully')
    setTimeout(() => onClose(), 1500)
  }

  const hasGithub = !!localStorage.getItem('github_token')
  const hasAnthropic = !!localStorage.getItem('anthropic_token')

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">API Keys</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Add API keys for the LLM providers you want to use. Choose your preferred model in the search form.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              GitHub Token (for GPT-4)
            </label>
            <div className="flex gap-2">
              <input
                type={showGithubToken ? 'text' : 'password'}
                value={githubToken}
                onChange={(e) => setGithubToken(e.target.value)}
                placeholder="ghp_xxxxxxxxxxxx..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowGithubToken(!showGithubToken)}
                className="px-3 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg"
              >
                {showGithubToken ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              <a href="https://github.com/settings/tokens" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">github.com/settings/tokens</a> (no scopes needed)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Anthropic API Key (for Claude)
            </label>
            <div className="flex gap-2">
              <input
                type={showAnthropicToken ? 'text' : 'password'}
                value={anthropicToken}
                onChange={(e) => setAnthropicToken(e.target.value)}
                placeholder="sk-ant-xxxxxxxxxxxx..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowAnthropicToken(!showAnthropicToken)}
                className="px-3 py-2 text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg"
              >
                {showAnthropicToken ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">console.anthropic.com</a>
            </p>
          </div>

          {status && (
            <div className={`text-sm p-3 rounded-lg ${
              status.includes('✓') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
            }`}>
              {status}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 font-medium"
            >
              Save
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-300 text-gray-900 rounded-lg hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 font-medium"
            >
              Close
            </button>
          </div>

          {(hasGithub || hasAnthropic) && (
            <div className="pt-4 border-t border-gray-200 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">GitHub:</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${hasGithub ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {hasGithub ? 'Configured' : 'Not set'}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Anthropic:</span>
                <span className={`px-2 py-0.5 rounded text-xs font-medium ${hasAnthropic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                  {hasAnthropic ? 'Configured' : 'Not set'}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ApiKeysModal
