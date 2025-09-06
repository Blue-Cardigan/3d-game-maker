import Navigation from '@/components/Navigation'
import PongGame from '@/components/games/PongGame'

export default function PongPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-900">
      <Navigation />
      <PongGame />
    </div>
  )
}
