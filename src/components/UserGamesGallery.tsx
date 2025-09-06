'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { Play, Users, Calendar } from 'lucide-react'

interface UserGame {
  id: string
  title: string
  description: string
  instructions: string
  code: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_play_time: string
  play_count: number
  created_at: string
  user_id: string
}

export default function UserGamesGallery() {
  const [games, setGames] = useState<UserGame[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUserGames()
  }, [])

  const fetchUserGames = async () => {
    try {
      const { data, error } = await supabase
        .from('user_games')
        .select('*')
        .eq('is_public', true)
        .order('play_count', { ascending: false })
        .limit(20)

      if (error) throw error
      setGames(data || [])
    } catch (error) {
      console.error('Error fetching user games:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePlay = (game: UserGame) => {
    // Increment play count
    supabase
      .from('user_games')
      .update({ play_count: game.play_count + 1 })
      .eq('id', game.id)
      .then(() => {
        // Update local state
        setGames(prev => prev.map(g => 
          g.id === game.id ? { ...g, play_count: g.play_count + 1 } : g
        ))
      })

    // Open game in new window
    const gameWindow = window.open('', '_blank', 'width=800,height=600')
    if (gameWindow) {
      gameWindow.document.write(game.code)
      gameWindow.document.close()
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-400'
      case 'medium': return 'text-yellow-400'
      case 'hard': return 'text-red-400'
      default: return 'text-gray-400'
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'puzzle': return '🧩'
      case 'action': return '⚡'
      case 'strategy': return '♟️'
      case 'arcade': return '🎮'
      case 'racing': return '🏎️'
      case 'shooter': return '🔫'
      default: return '🎯'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  if (games.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🎮</div>
        <h3 className="text-2xl font-bold text-white mb-2">No Games Yet</h3>
        <p className="text-white/60">
          Be the first to create a game using the AI Game Creator!
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white mb-2">🎨 Community Games</h2>
        <p className="text-white/60">
          Games created by our community using AI
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {games.map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{getCategoryIcon(game.category)}</span>
                <div>
                  <h3 className="text-lg font-bold text-white">{game.title}</h3>
                  <p className="text-sm text-white/60 capitalize">{game.category}</p>
                </div>
              </div>
              <span className={`text-sm font-semibold ${getDifficultyColor(game.difficulty)}`}>
                {game.difficulty}
              </span>
            </div>

            <p className="text-white/80 text-sm mb-4 line-clamp-2">
              {game.description}
            </p>

            <div className="flex items-center justify-between text-sm text-white/60 mb-4">
              <div className="flex items-center space-x-1">
                <Users className="w-4 h-4" />
                <span>{game.play_count} plays</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>{new Date(game.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-white/60">
                {game.estimated_play_time}
              </span>
              <button
                onClick={() => handlePlay(game)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all flex items-center space-x-1"
              >
                <Play className="w-4 h-4" />
                <span>Play</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
