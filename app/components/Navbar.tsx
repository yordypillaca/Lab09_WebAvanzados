import Link from 'next/link'

export default function Navbar() {
  return (
    <nav className="border-b border-white/10 bg-black/40 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white tracking-tight">
          🎬 CineGallery
        </Link>
        <div className="flex gap-4 text-sm font-medium">
          <Link href="/" className="text-zinc-300 hover:text-amber-400 transition">
            Inicio
          </Link>
          <Link href="/buscar" className="text-zinc-300 hover:text-amber-400 transition">
            Buscar
          </Link>
        </div>
      </div>
    </nav>
  )
}
