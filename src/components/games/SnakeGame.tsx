'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface Position {
  x: number
  y: number
}

const GRID_SIZE = 20
const INITIAL_SNAKE: Position[] = [{ x: 10, y: 10 }]
const INITIAL_DIRECTION = { x: 0, y: -1 }
const INITIAL_FOOD = { x: 15, y: 15 }

export default function SnakeGame() {
  const { user } = useAuth()
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE)
  const [direction, setDirection] = useState(INITIAL_DIRECTION)
  const [food, setFood] = useState<Position>(INITIAL_FOOD)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameSpeed, setGameSpeed] = useState(150)

  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    }
    
    // Make sure food doesn't spawn on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)
    if (isOnSnake) {
      return generateFood()
    }
    
    return newFood
  }, [snake])

  const moveSnake = useCallback(() => {
    if (!isPlaying || gameOver) return

    setSnake(prevSnake => {
      const newSnake = [...prevSnake]
      const head = { ...newSnake[0] }
      
      head.x += direction.x
      head.y += direction.y

      // Check wall collision
      if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
        setGameOver(true)
        return prevSnake
      }

      // Check self collision
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true)
        return prevSnake
      }

      newSnake.unshift(head)

      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => prev + 10)
        setFood(generateFood())
        
        // Increase speed every 50 points
        if ((score + 10) % 50 === 0) {
          setGameSpeed(prev => Math.max(80, prev - 10))
        }
      } else {
        newSnake.pop()
      }

      return newSnake
    })
  }, [direction, food, isPlaying, gameOver, score, generateFood])

  useEffect(() => {
    if (isPlaying && !gameOver) {
      const interval = setInterval(moveSnake, gameSpeed)
      return () => clearInterval(interval)
    }
  }, [moveSnake, isPlaying, gameOver, gameSpeed])

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!isPlaying) return

    switch (e.key) {
      case 'ArrowUp':
        if (direction.y === 0) setDirection({ x: 0, y: -1 })
        break
      case 'ArrowDown':
        if (direction.y === 0) setDirection({ x: 0, y: 1 })
        break
      case 'ArrowLeft':
        if (direction.x === 0) setDirection({ x: -1, y: 0 })
        break
      case 'ArrowRight':
        if (direction.x === 0) setDirection({ x: 1, y: 0 })
        break
    }
  }, [direction, isPlaying])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  const startGame = () => {
    setSnake(INITIAL_SNAKE)
    setDirection(INITIAL_DIRECTION)
    setFood(generateFood())
    setGameOver(false)
    setScore(0)
    setIsPlaying(true)
    setGameSpeed(150)
  }

  const submitScore = async () => {
    if (!user || score === 0) return

    try {
      const { error } = await supabase
        .from('scores')
        .insert({
          user_id: user.id,
          game_type: 'snake',
          score: score,
          username: user.user_metadata?.username || user.email?.split('@')[0] || 'Anonymous'
        })

      if (error) throw error
      alert('Score submitted successfully!')
    } catch (error) {
      console.error('Error submitting score:', error)
      alert('Failed to submit score. Please try again.')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">🐍 Snake Game</h1>
        <p className="text-white/80">Use arrow keys to control the snake</p>
      </motion.div>

      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center space-x-6 text-white">
          <div className="text-center">
            <div className="text-2xl font-bold">{score}</div>
            <div className="text-sm opacity-80">Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{snake.length}</div>
            <div className="text-sm opacity-80">Length</div>
          </div>
        </div>

        <div className="relative">
          <div 
            className="grid gap-1 bg-black/20 p-4 rounded-lg border-2 border-white/20"
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              width: `${GRID_SIZE * 20}px`,
              height: `${GRID_SIZE * 20}px`
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => {
              const x = index % GRID_SIZE
              const y = Math.floor(index / GRID_SIZE)
              const isSnake = snake.some(segment => segment.x === x && segment.y === y)
              const isHead = snake[0]?.x === x && snake[0]?.y === y
              const isFood = food.x === x && food.y === y

              return (
                <div
                  key={index}
                  className={`w-4 h-4 rounded-sm ${
                    isHead 
                      ? 'bg-yellow-400 shadow-lg' 
                      : isSnake 
                        ? 'bg-green-400' 
                        : isFood 
                          ? 'bg-red-500 animate-pulse' 
                          : 'bg-transparent'
                  }`}
                />
              )
            })}
          </div>

          {gameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg"
            >
              <div className="text-white text-center">
                <h2 className="text-2xl font-bold mb-2">Game Over!</h2>
                <p className="mb-4">Final Score: {score}</p>
                <div className="space-y-2">
                  <button
                    onClick={startGame}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg mr-2"
                  >
                    Play Again
                  </button>
                  {user && score > 0 && (
                    <button
                      onClick={submitScore}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                      Submit Score
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {!isPlaying && !gameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg"
            >
              <button
                onClick={startGame}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg text-lg font-semibold"
              >
                Start Game
              </button>
            </motion.div>
          )}
        </div>

        <div className="text-white/60 text-sm text-center max-w-md">
          <p>Use arrow keys to move. Eat the red food to grow and increase your score!</p>
        </div>
      </div>
    </div>
  )
}
