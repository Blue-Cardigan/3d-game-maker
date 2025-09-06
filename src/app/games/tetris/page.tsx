import Navigation from '@/components/Navigation'
import TetrisGame from '@/components/games/TetrisGame'

export default function TetrisPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900">
      <Navigation />
      <TetrisGame />
    </div>
  )
}
