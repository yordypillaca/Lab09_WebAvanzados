import Navbar from '../components/Navbar'
import MovieSearch from './MovieSearch'

export default function BuscarPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-black">
      <Navbar />
      <MovieSearch />
    </div>
  )
}
