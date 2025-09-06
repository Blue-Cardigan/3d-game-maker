import Navigation from '@/components/Navigation'
import SnakeGame from '@/components/games/SnakeGame'

export default function SnakePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900">
      <Navigation />
      <SnakeGame />
    </div>
  )
}
