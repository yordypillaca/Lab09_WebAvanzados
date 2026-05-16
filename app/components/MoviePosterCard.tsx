import type { MovieSummary } from '@/lib/omdb'
import PosterImage from './PosterImage'

interface MoviePosterCardProps {
  movie: MovieSummary
  onClick?: () => void
}

export default function MoviePosterCard({ movie, onClick }: MoviePosterCardProps) {
  const Wrapper = onClick ? 'button' : 'div'

  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group text-left bg-zinc-900/80 rounded-xl overflow-hidden border border-zinc-700/50 shadow-lg transition hover:scale-[1.02] hover:border-amber-500/50 ${onClick ? 'cursor-pointer w-full' : ''}`}
    >
      <div className="relative aspect-[2/3] overflow-hidden">
        <PosterImage
          src={movie.Poster}
          alt={movie.Title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-white line-clamp-2">{movie.Title}</h3>
        <p className="text-sm text-zinc-400 mt-1">{movie.Year}</p>
      </div>
    </Wrapper>
  )
}
