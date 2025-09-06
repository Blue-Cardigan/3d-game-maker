import Navigation from '@/components/Navigation'
import UserGamesGallery from '@/components/UserGamesGallery'

export default function CommunityGamesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <Navigation />
      
      <main className="container mx-auto px-4 py-12">
        <UserGamesGallery />
      </main>
    </div>
  )
}
