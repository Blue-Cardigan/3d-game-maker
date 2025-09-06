import Navigation from '@/components/Navigation'
import MemoryGame from '@/components/games/MemoryGame'

export default function MemoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900">
      <Navigation />
      <MemoryGame />
    </div>
  )
}
