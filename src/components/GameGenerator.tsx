'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'
// Define the GeneratedGame type locally since we're not importing from gemini.ts anymore
interface GeneratedGame {
  title: string
  description: string
  instructions: string
  code: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_play_time: string
  prompt: string
}
import { Sparkles, Save, Play, X, Wand2, Loader2 } from 'lucide-react'

interface GameGeneratorProps {
  onClose: () => void
}

export default function GameGenerator({ onClose }: GameGeneratorProps) {
  const { user } = useAuth()
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [generatedGame, setGeneratedGame] = useState<GeneratedGame | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a game idea!')
      return
    }

    if (!user) {
      setError('Please sign in to generate games!')
      return
    }

    setIsGenerating(true)
    setError('')
    setGeneratedGame(null)

    try {
      const response = await fetch('/api/generate-game', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to generate game')
      }

      const game = await response.json()
      setGeneratedGame(game)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate game')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleSave = async () => {
    if (!generatedGame || !user) return

    setIsSaving(true)
    try {
      const { error } = await supabase
        .from('user_games')
        .insert({
          user_id: user.id,
          title: generatedGame.title,
          description: generatedGame.description,
          instructions: generatedGame.instructions,
          code: generatedGame.code,
          category: generatedGame.category,
          difficulty: generatedGame.difficulty,
          estimated_play_time: generatedGame.estimated_play_time,
          prompt: prompt,
          is_public: true
        })

      if (error) throw error

      alert('Game saved successfully! It will appear in the arcade.')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save game')
    } finally {
      setIsSaving(false)
    }
  }

  const handlePlay = () => {
    if (!generatedGame) return
    
    // Create a new window/tab with the game
    const gameWindow = window.open('', '_blank', 'width=800,height=600')
    if (gameWindow) {
      gameWindow.document.write(generatedGame.code)
      gameWindow.document.close()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 p-8 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-white flex items-center">
            <Wand2 className="w-8 h-8 mr-3" />
            AI Game Generator
          </h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="space-y-6">
          {/* Prompt Input */}
          <div>
            <label className="block text-white font-semibold mb-2">
              Describe your game idea:
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A space shooter where you collect stars, A puzzle game with moving blocks, A racing game with obstacles..."
              className="w-full p-4 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50 resize-none"
              rows={4}
              disabled={isGenerating}
            />
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className="w-full bg-white text-purple-600 font-semibold py-4 rounded-lg hover:bg-white/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Generating Game...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Game
              </>
            )}
          </button>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-red-100"
            >
              {error}
            </motion.div>
          )}

          {/* Generated Game Preview */}
          <AnimatePresence>
            {generatedGame && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      {generatedGame.title}
                    </h3>
                    <p className="text-white/80 mb-2">
                      {generatedGame.description}
                    </p>
                    <div className="flex items-center space-x-4 text-sm text-white/70">
                      <span>Category: {generatedGame.category}</span>
                      <span>Difficulty: {generatedGame.difficulty}</span>
                      <span>Time: {generatedGame.estimated_play_time}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="text-white font-semibold mb-2">How to Play:</h4>
                  <p className="text-white/80 text-sm">
                    {generatedGame.instructions}
                  </p>
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={handlePlay}
                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    Play Game
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={isSaving}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Save to Arcade
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tips */}
          <div className="bg-white/5 rounded-lg p-4">
            <h4 className="text-white font-semibold mb-2">💡 Tips for better games:</h4>
            <ul className="text-white/70 text-sm space-y-1">
              <li>• Be specific about the game mechanics you want</li>
              <li>• Mention the type of controls (click, keyboard, touch)</li>
              <li>• Describe the objective or goal clearly</li>
              <li>• Include any special features or power-ups</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
