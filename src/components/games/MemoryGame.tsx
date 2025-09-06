'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface Card {
  id: number
  emoji: string
  isFlipped: boolean
  isMatched: boolean
}

const EMOJIS = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮']

export default function MemoryGame() {
  const { user } = useAuth()
  const [cards, setCards] = useState<Card[]>([])
  const [flippedCards, setFlippedCards] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [matches, setMatches] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy')

  const getGridSize = useCallback(() => {
    switch (difficulty) {
      case 'easy': return 4
      case 'medium': return 6
      case 'hard': return 8
    }
  }, [difficulty])

  const getCardCount = useCallback(() => {
    const size = getGridSize()
    return (size * size) / 2
  }, [getGridSize])

  const initializeGame = useCallback(() => {
    const cardCount = getCardCount()
    const selectedEmojis = EMOJIS.slice(0, cardCount)
    const gameCards: Card[] = []
    
    // Create pairs
    selectedEmojis.forEach((emoji, index) => {
      gameCards.push(
        { id: index * 2, emoji, isFlipped: false, isMatched: false },
        { id: index * 2 + 1, emoji, isFlipped: false, isMatched: false }
      )
    })

    // Shuffle cards
    const shuffledCards = gameCards.sort(() => Math.random() - 0.5)
    
    setCards(shuffledCards)
    setFlippedCards([])
    setMoves(0)
    setMatches(0)
    setGameOver(false)
    setIsPlaying(true)
  }, [getCardCount])

  const handleCardClick = (cardId: number) => {
    if (!isPlaying || gameOver) return
    
    const card = cards.find(c => c.id === cardId)
    if (!card || card.isFlipped || card.isMatched) return

    if (flippedCards.length >= 2) return

    const newFlippedCards = [...flippedCards, cardId]
    setFlippedCards(newFlippedCards)

    setCards(prevCards =>
      prevCards.map(c =>
        c.id === cardId ? { ...c, isFlipped: true } : c
      )
    )

    if (newFlippedCards.length === 2) {
      setMoves(prev => prev + 1)
      
      setTimeout(() => {
        const [firstId, secondId] = newFlippedCards
        const firstCard = cards.find(c => c.id === firstId)
        const secondCard = cards.find(c => c.id === secondId)

        if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
          // Match found
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isMatched: true, isFlipped: false }
                : c
            )
          )
          setMatches(prev => prev + 1)
        } else {
          // No match, flip back
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          )
        }
        setFlippedCards([])
      }, 1000)
    }
  }

  useEffect(() => {
    if (matches > 0 && matches === getCardCount()) {
      setGameOver(true)
      setIsPlaying(false)
    }
  }, [matches, getCardCount])

  const getScore = () => {
    const maxMoves = getCardCount() * 2
    const efficiency = Math.max(0, (maxMoves - moves) / maxMoves)
    return Math.round(efficiency * 1000)
  }

  const submitScore = async () => {
    if (!user || matches === 0) return

    try {
      const { error } = await supabase
        .from('scores')
        .insert({
          user_id: user.id,
          game_type: 'memory',
          score: getScore(),
          username: user.user_metadata?.username || user.email?.split('@')[0] || 'Anonymous'
        })

      if (error) throw error
      alert('Score submitted successfully!')
    } catch (error) {
      console.error('Error submitting score:', error)
      alert('Failed to submit score. Please try again.')
    }
  }

  const gridSize = getGridSize()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-indigo-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">🧠 Memory Game</h1>
        <p className="text-white/80">Find matching pairs of cards</p>
      </motion.div>

      <div className="flex flex-col items-center space-y-6">
        {!isPlaying && !gameOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Choose Difficulty</h2>
            <div className="space-y-3">
              {(['easy', 'medium', 'hard'] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => setDifficulty(level)}
                  className={`w-full px-6 py-3 rounded-lg font-semibold transition-colors ${
                    difficulty === level
                      ? 'bg-white text-purple-600'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)} ({getGridSize()}x{getGridSize()})
                </button>
              ))}
            </div>
            <button
              onClick={initializeGame}
              className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-3 rounded-lg font-semibold"
            >
              Start Game
            </button>
          </motion.div>
        )}

        {isPlaying && (
          <>
            <div className="flex items-center space-x-6 text-white">
              <div className="text-center">
                <div className="text-2xl font-bold">{moves}</div>
                <div className="text-sm opacity-80">Moves</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{matches}</div>
                <div className="text-sm opacity-80">Matches</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">{getScore()}</div>
                <div className="text-sm opacity-80">Score</div>
              </div>
            </div>

            <div 
              className="grid gap-2 bg-black/20 p-4 rounded-lg border-2 border-white/20"
              style={{ 
                gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
                width: `${gridSize * 60}px`,
                maxWidth: '90vw'
              }}
            >
              {cards.map((card) => (
                <motion.div
                  key={card.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCardClick(card.id)}
                  className={`w-14 h-14 rounded-lg flex items-center justify-center text-2xl cursor-pointer transition-all duration-300 ${
                    card.isMatched
                      ? 'bg-green-400 text-white'
                      : card.isFlipped
                        ? 'bg-white text-purple-600'
                        : 'bg-white/20 text-white/60 hover:bg-white/30'
                  }`}
                >
                  {card.isFlipped || card.isMatched ? card.emoji : '?'}
                </motion.div>
              ))}
            </div>
          </>
        )}

        {gameOver && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center"
          >
            <h2 className="text-3xl font-bold text-white mb-4">🎉 Congratulations!</h2>
            <div className="space-y-2 text-white/80 mb-6">
              <p>Moves: {moves}</p>
              <p>Final Score: {getScore()}</p>
            </div>
            <div className="space-y-2">
              <button
                onClick={initializeGame}
                className="bg-purple-500 hover:bg-purple-600 text-white px-6 py-3 rounded-lg mr-2"
              >
                Play Again
              </button>
              {user && (
                <button
                  onClick={submitScore}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg"
                >
                  Submit Score
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
