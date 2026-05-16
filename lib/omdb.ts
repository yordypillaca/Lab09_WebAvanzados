import axios from 'axios'

const BASE_URL = 'https://www.omdbapi.com/'

export interface MovieSummary {
  Title: string
  Year: string
  imdbID: string
  Type: string
  Poster: string
}

export interface MovieDetails extends MovieSummary {
  Rated?: string
  Released?: string
  Runtime?: string
  Genre?: string
  Director?: string
  Writer?: string
  Actors?: string
  Plot?: string
  Language?: string
  Country?: string
  Awards?: string
  Ratings?: Array<{ Source: string; Value: string }>
  Metascore?: string
  imdbRating?: string
  imdbVotes?: string
  BoxOffice?: string
  Production?: string
  Website?: string
  totalSeasons?: string
  Response: string
  Error?: string
}

interface SearchResponse {
  Search?: MovieSummary[]
  totalResults?: string
  Response: string
  Error?: string
}

function getApiKey(): string {
  const key = process.env.OMDB_API_KEY ?? process.env.NEXT_PUBLIC_OMDB_API_KEY
  if (!key) {
    throw new Error(
      'Falta OMDB_API_KEY. Crea .env.local con tu API key de https://www.omdbapi.com/apikey.aspx'
    )
  }
  return key
}

export async function searchMovies(
  query: string,
  page = 1
): Promise<MovieSummary[]> {
  const { data } = await axios.get<SearchResponse>(BASE_URL, {
    params: { apikey: getApiKey(), s: query, page },
  })

  if (data.Response === 'False') {
    return []
  }

  return data.Search ?? []
}

export async function getMovieById(imdbID: string): Promise<MovieDetails | null> {
  const { data } = await axios.get<MovieDetails>(BASE_URL, {
    params: { apikey: getApiKey(), i: imdbID, plot: 'full' },
  })

  if (data.Response === 'False') {
    return null
  }

  return data
}

export async function getMovieByTitle(
  title: string,
  year?: string
): Promise<MovieDetails | null> {
  const { data } = await axios.get<MovieDetails>(BASE_URL, {
    params: {
      apikey: getApiKey(),
      t: title,
      ...(year ? { y: year } : {}),
      plot: 'full',
    },
  })

  if (data.Response === 'False') {
    return null
  }

  return data
}

async function isPosterUrlValid(poster: string): Promise<boolean> {
  if (!poster || poster === 'N/A') return false

  try {
    const response = await axios.head(poster, {
      timeout: 5000,
      validateStatus: (status) => status < 500,
    })
    return response.status === 200
  } catch {
    return false
  }
}

export async function getPopularMovies(): Promise<MovieSummary[]> {
  const terms = ['marvel', 'batman', 'star']
  const results = await Promise.all(terms.map((term) => searchMovies(term)))

  const seen = new Set<string>()
  const movies: MovieSummary[] = []

  for (const list of results) {
    for (const movie of list) {
      if (!seen.has(movie.imdbID)) {
        seen.add(movie.imdbID)
        movies.push(movie)
      }
    }
  }

  const checks = await Promise.all(
    movies.map(async (movie) => ({
      movie,
      valid: await isPosterUrlValid(movie.Poster),
    }))
  )

  return checks
    .filter(({ valid }) => valid)
    .map(({ movie }) => movie)
    .slice(0, 12)
}
