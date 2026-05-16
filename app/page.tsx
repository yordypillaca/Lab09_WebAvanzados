import Link from 'next/link'
import Navbar from './components/Navbar'
import MoviePosterCard from './components/MoviePosterCard'
import { getPopularMovies } from '@/lib/omdb'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let movies: Awaited<ReturnType<typeof getPopularMovies>> = []
  let error: string | null = null

  try {
    movies = await getPopularMovies()
  } catch (e) {
    error =
      e instanceof Error
        ? e.message
        : 'No se pudieron cargar las películas.'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-black">
      <Navbar />

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <h1 className="text-4xl md:text-5xl font-bold text-white">
            Películas populares
          </h1>
          <Link
            href="/buscar"
            className="inline-flex items-center justify-center px-6 py-3 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-full transition"
          >
            Buscar
          </Link>
        </div>

        {error ? (
          <p className="text-red-400 text-center py-12">{error}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
            {movies.map((movie) => (
              <MoviePosterCard key={movie.imdbID} movie={movie} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
