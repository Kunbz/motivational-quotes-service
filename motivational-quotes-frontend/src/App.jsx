import { useEffect, useState, useRef } from 'react'

// A single-file warm, calming UI using Tailwind classes.
// Quotes are stored below in the `QUOTES` array and shown in a soft card
// with simple carousel controls and an "Inspire me" randomizer.

// No static quotes - they will be fetched from the API

function App() {
  const [quotes, setQuotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [index, setIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const intervalRef = useRef(null)

  useEffect(() => {
    fetchQuotes()
  }, [])

  const fetchQuotes = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('http://localhost:3000/generate-quote')
      if (!response.ok) {
        throw new Error('Failed to fetch quotes')
      }
      const data = await response.json()
      setQuotes(data)
      setLoading(false)
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  useEffect(() => {
    // Auto-advance every 6s when playing and quotes are available
    if (isPlaying && quotes.length > 0) {
      intervalRef.current = setInterval(() => {
        setIndex((i) => (i + 1) % quotes.length)
      }, 6000)
    }
    return () => clearInterval(intervalRef.current)
  }, [isPlaying, quotes.length])

  function prev() {
    if (quotes.length === 0) return
    setIndex((i) => (i - 1 + quotes.length) % quotes.length)
  }

  function next() {
    if (quotes.length === 0) return
    setIndex((i) => (i + 1) % quotes.length)
  }

  function inspire() {
    if (quotes.length === 0) return
    const rnd = Math.floor(Math.random() * quotes.length)
    setIndex(rnd)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50">
        <p className="text-slate-600">Loading inspiring quotes...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchQuotes}
            className="px-4 py-2 rounded-full bg-sky-600 text-white font-medium shadow hover:bg-sky-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  if (quotes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50">
        <p className="text-slate-600">No quotes available. Please try again later.</p>
      </div>
    )
  }

  const { text, author } = quotes[index]

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-50 via-amber-50 to-sky-50 p-6">
      <div className="max-w-3xl w-full">
        <header className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-800">Gentle Motivation</h1>
          <p className="mt-2 text-slate-600">Warm, calming quotes to lift your spirit—refreshes automatically.</p>
        </header>

        <main className="relative bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl p-8 sm:p-12 transition-transform transform hover:-translate-y-0.5">
          {/* Decorative corner circle */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-gradient-to-tr from-amber-200 to-rose-100 rounded-full opacity-60 blur-3xl pointer-events-none"></div>

          <div className="flex flex-col items-start gap-6">
            <blockquote className="text-slate-800 text-xl sm:text-2xl leading-relaxed italic">“{text}”</blockquote>

            <cite className="text-slate-600 self-end">— {author}</cite>

            <div className="w-full flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={prev}
                  className="p-2 rounded-full bg-slate-100 shadow hover:shadow-md transition"
                  aria-label="Previous quote"
                >
                  ‹
                </button>
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 shadow-sm hover:brightness-105 transition"
                >
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={next}
                  className="p-2 rounded-full bg-slate-100 shadow hover:shadow-md transition"
                  aria-label="Next quote"
                >
                  ›
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={fetchQuotes}
                  className="px-4 py-2 rounded-full bg-rose-100 text-rose-700 font-medium shadow hover:brightness-105 transition"
                >
                  Refresh Quotes
                </button>
                <button
                  onClick={inspire}
                  className="px-4 py-2 rounded-full bg-sky-600 text-white font-medium shadow hover:bg-sky-700 transition"
                >
                  Inspire me
                </button>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 justify-center w-full">
              {quotes.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`Show quote ${i + 1}`}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === index ? 'bg-sky-600 w-6 h-2 rounded-full' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </main>

        <footer className="mt-6 text-center text-sm text-slate-500">
          Tip: click "Inspire me" for a random lift — take a breath and try again.
        </footer>
      </div>
    </div>
  )
}

export default App
