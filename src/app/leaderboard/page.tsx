'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import Navigation from '@/components/Navigation'
import { supabase } from '@/lib/supabase'
import { Trophy, Medal, Award, Star } from 'lucide-react'

interface Score {
  id: string
  username: string
  game_type: string
  score: number
  created_at: string
}

export default function LeaderboardPage() {
  const [scores, setScores] = useState<Score[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedGame, setSelectedGame] = useState<string>('all')

  const gameTypes = [
    { id: 'all', name: 'All Games', icon: '🎮' },
    { id: 'snake', name: 'Snake', icon: '🐍' },
    { id: 'memory', name: 'Memory', icon: '🧠' },
    { id: 'tetris', name: 'Tetris', icon: '🧩' },
    { id: 'pong', name: 'Pong', icon: '🏓' }
  ]

  const fetchScores = useCallback(async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('scores')
        .select('*')
        .order('score', { ascending: false })
        .limit(50)

      if (selectedGame !== 'all') {
        query = query.eq('game_type', selectedGame)
      }

      const { data, error } = await query

      if (error) throw error
      setScores(data || [])
    } catch (error) {
      console.error('Error fetching scores:', error)
    } finally {
      setLoading(false)
    }
  }, [selectedGame])

  useEffect(() => {
    fetchScores()
  }, [fetchScores])

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="w-6 h-6 text-yellow-400" />
      case 1:
        return <Medal className="w-6 h-6 text-gray-300" />
      case 2:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return <span className="text-white/60 font-bold">#{index + 1}</span>
    }
  }

  const getGameIcon = (gameType: string) => {
    const game = gameTypes.find(g => g.id === gameType)
    return game?.icon || '🎮'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      <Navigation />
      
      <main className="container mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-4 flex items-center justify-center">
            <Trophy className="w-12 h-12 text-yellow-400 mr-4" />
            Global Leaderboard
          </h1>
          <p className="text-xl text-white/80">
            See how you stack up against players worldwide!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          {/* Game Filter */}
          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {gameTypes.map((game) => (
              <button
                key={game.id}
                onClick={() => setSelectedGame(game.id)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  selectedGame === game.id
                    ? 'bg-white text-purple-600'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <span className="mr-2">{game.icon}</span>
                {game.name}
              </button>
            ))}
          </div>

          {/* Leaderboard */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                <p className="text-white/80">Loading leaderboard...</p>
              </div>
            ) : scores.length === 0 ? (
              <div className="text-center py-12">
                <Star className="w-16 h-16 text-white/40 mx-auto mb-4" />
                <p className="text-white/80 text-lg">No scores yet!</p>
                <p className="text-white/60">Be the first to play and set a record!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {scores.map((score, index) => (
                  <motion.div
                    key={score.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                      index < 3
                        ? 'bg-gradient-to-r from-yellow-400/20 to-orange-400/20 border border-yellow-400/30'
                        : 'bg-white/5 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-8">
                        {getRankIcon(index)}
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{getGameIcon(score.game_type)}</span>
                        <div>
                          <div className="font-semibold text-white">
                            {score.username}
                          </div>
                          <div className="text-sm text-white/60 capitalize">
                            {score.game_type} Game
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-white">
                        {score.score.toLocaleString()}
                      </div>
                      <div className="text-sm text-white/60">
                        {new Date(score.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          {scores.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {scores.length}
                </div>
                <div className="text-white/80">Total Scores</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {scores.length > 0 ? Math.max(...scores.map(s => s.score)).toLocaleString() : 0}
                </div>
                <div className="text-white/80">Highest Score</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-white mb-2">
                  {new Set(scores.map(s => s.username)).size}
                </div>
                <div className="text-white/80">Unique Players</div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </main>
    </div>
  )
}
