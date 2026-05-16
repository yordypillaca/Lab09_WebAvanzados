'use client'

import { useState, useEffect } from 'react'
import axios from 'axios'
import MoviePosterCard from '../components/MoviePosterCard'
import PosterImage from '../components/PosterImage'
import type { MovieDetails, MovieSummary } from '@/lib/omdb'

const API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY
const BASE_URL = 'https://www.omdbapi.com/'

export default function MovieSearch() {
  const [query, setQuery] = useState('')
  const [year, setYear] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [results, setResults] = useState<MovieSummary[]>([])
  const [selected, setSelected] = useState<MovieDetails | null>(null)
  const [loading, setLoading] = useState(false)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 500)
    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const search = async () => {
      if (!debouncedQuery) {
        setResults([])
        setError(null)
        return
      }

      if (!API_KEY) {
        setError('API key no configurada')
        return
      }

      setLoading(true)
      setError(null)

      try {
        const { data } = await axios.get(BASE_URL, {
          params: { apikey: API_KEY, s: debouncedQuery },
        })

        if (data.Response === 'False') {
          setResults([])
          setError(data.Error ?? 'Sin resultados')
        } else {
          setResults(data.Search ?? [])
        }
      } catch {
        setError('Error de conexión')
        setResults([])
      } finally {
        setLoading(false)
      }
    }

    search()
  }, [debouncedQuery])

  const openDetails = async (movie: MovieSummary) => {
    if (!API_KEY) return

    setDetailLoading(true)
    setSelected(null)

    try {
      const params: Record<string, string> = {
        apikey: API_KEY,
        plot: 'full',
      }

      if (year.trim()) {
        params.t = movie.Title
        params.y = year.trim()
      } else {
        params.i = movie.imdbID
      }

      const { data } = await axios.get<MovieDetails>(BASE_URL, { params })

      if (data.Response === 'False') {
        setError(data.Error ?? 'No se pudo cargar el detalle')
      } else {
        setSelected(data)
        setError(null)
      }
    } catch {
      setError('Error al cargar el detalle')
    } finally {
      setDetailLoading(false)
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold text-white mb-8">Buscar</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Título..."
          className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition"
        />
        <input
          type="text"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="Año"
          className="w-full sm:w-28 px-4 py-3 rounded-xl bg-zinc-900 border-2 border-zinc-700 text-white placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition"
        />
      </div>

      {loading && (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-amber-500 mx-auto" />
        </div>
      )}

      {error && !loading && debouncedQuery && (
        <p className="text-red-400 text-center py-8">{error}</p>
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((movie) => (
            <MoviePosterCard
              key={movie.imdbID}
              movie={movie}
              onClick={() => openDetails(movie)}
            />
          ))}
        </div>
      )}

      {!loading && !debouncedQuery && (
        <p className="text-zinc-500 text-center py-16">Escribe para buscar</p>
      )}

      {(selected || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-zinc-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-zinc-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {detailLoading ? (
              <div className="p-16 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-amber-500 mx-auto" />
              </div>
            ) : selected ? (
              <div className="md:flex">
                <div className="md:w-2/5 p-6 flex justify-center bg-zinc-950">
                  <PosterImage
                    src={selected.Poster}
                    alt={selected.Title}
                    className="rounded-lg max-h-72 object-cover w-full"
                  />
                </div>
                <div className="md:w-3/5 p-6">
                  <button
                    onClick={() => setSelected(null)}
                    className="float-right text-zinc-400 hover:text-white text-2xl leading-none"
                    aria-label="Cerrar"
                  >
                    ×
                  </button>
                  <h2 className="text-2xl font-bold text-white pr-8">
                    {selected.Title}
                  </h2>
                  <p className="text-zinc-400 mt-1">
                    {selected.Year}
                    {selected.Runtime && selected.Runtime !== 'N/A' && (
                      <> · {selected.Runtime}</>
                    )}
                  </p>
                  {selected.Genre && selected.Genre !== 'N/A' && (
                    <p className="text-sm text-zinc-500 mt-2">{selected.Genre}</p>
                  )}
                  {selected.imdbRating && selected.imdbRating !== 'N/A' && (
                    <p className="text-amber-400 font-semibold mt-2">
                      ⭐ IMDb: {selected.imdbRating}
                    </p>
                  )}
                  {selected.Director && selected.Director !== 'N/A' && (
                    <p className="mt-3 text-sm">
                      <span className="text-zinc-500">Director: </span>
                      <span className="text-zinc-200">{selected.Director}</span>
                    </p>
                  )}
                  {selected.Actors && selected.Actors !== 'N/A' && (
                    <p className="mt-2 text-sm">
                      <span className="text-zinc-500">Actores: </span>
                      <span className="text-zinc-200">{selected.Actors}</span>
                    </p>
                  )}
                  {selected.Awards && selected.Awards !== 'N/A' && (
                    <p className="mt-2 text-sm">
                      <span className="text-zinc-500">Premios: </span>
                      <span className="text-zinc-200">{selected.Awards}</span>
                    </p>
                  )}
                  {selected.Ratings && selected.Ratings.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selected.Ratings.map((rating) => (
                        <span
                          key={rating.Source}
                          className="px-2 py-1 bg-zinc-800 text-xs text-zinc-300 rounded"
                        >
                          {rating.Source}: {rating.Value}
                        </span>
                      ))}
                    </div>
                  )}
                  {selected.Plot && selected.Plot !== 'N/A' && (
                    <p className="mt-4 text-zinc-300 text-sm leading-relaxed">
                      {selected.Plot}
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
