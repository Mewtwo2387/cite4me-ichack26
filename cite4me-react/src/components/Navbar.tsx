import { ReactNode } from 'react'

type NavbarProps = {
  onApiKeysClick: () => void
}

function Navbar({ onApiKeysClick }: NavbarProps): ReactNode {

  return (
    <>
      <nav className="glass soft-shadow border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center h-16">

            <div className="ml-4">
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600">Cite4Me</h1>
              <p className="text-xs text-gray-500">Find, evaluate, and cite academic papers</p>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={onApiKeysClick}
                className="px-3 py-2 rounded-md text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                Manage API Keys
              </button>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}

export default Navbar
