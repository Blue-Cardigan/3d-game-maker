'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface Ball {
  x: number
  y: number
  dx: number
  dy: number
}

interface Paddle {
  x: number
  y: number
  width: number
  height: number
}

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 400
const PADDLE_WIDTH = 15
const PADDLE_HEIGHT = 80
const BALL_SIZE = 15
const PADDLE_SPEED = 5
const BALL_SPEED = 4

export default function PongGame() {
  const { user } = useAuth()
  const [playerPaddle, setPlayerPaddle] = useState<Paddle>({
    x: 20,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT
  })
  const [aiPaddle, setAiPaddle] = useState<Paddle>({
    x: CANVAS_WIDTH - 35,
    y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT
  })
  const [ball, setBall] = useState<Ball>({
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT / 2,
    dx: BALL_SPEED,
    dy: BALL_SPEED
  })
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [keys, setKeys] = useState<{ [key: string]: boolean }>({})

  const resetBall = useCallback(() => {
    setBall({
      x: CANVAS_WIDTH / 2,
      y: CANVAS_HEIGHT / 2,
      dx: (Math.random() > 0.5 ? 1 : -1) * BALL_SPEED,
      dy: (Math.random() - 0.5) * BALL_SPEED * 2
    })
  }, [])

  const updateGame = useCallback(() => {
    if (!isPlaying || gameOver) return

    setBall(prevBall => {
      const newBall = { ...prevBall }
      newBall.x += newBall.dx
      newBall.y += newBall.dy

      // Ball collision with top/bottom walls
      if (newBall.y <= 0 || newBall.y >= CANVAS_HEIGHT - BALL_SIZE) {
        newBall.dy = -newBall.dy
      }

      // Ball collision with paddles
      if (
        newBall.x <= playerPaddle.x + PADDLE_WIDTH &&
        newBall.x >= playerPaddle.x &&
        newBall.y >= playerPaddle.y &&
        newBall.y <= playerPaddle.y + PADDLE_HEIGHT
      ) {
        newBall.dx = Math.abs(newBall.dx)
        newBall.dy = ((newBall.y - (playerPaddle.y + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2)) * BALL_SPEED
      }

      if (
        newBall.x + BALL_SIZE >= aiPaddle.x &&
        newBall.x + BALL_SIZE <= aiPaddle.x + PADDLE_WIDTH &&
        newBall.y >= aiPaddle.y &&
        newBall.y <= aiPaddle.y + PADDLE_HEIGHT
      ) {
        newBall.dx = -Math.abs(newBall.dx)
        newBall.dy = ((newBall.y - (aiPaddle.y + PADDLE_HEIGHT / 2)) / (PADDLE_HEIGHT / 2)) * BALL_SPEED
      }

      // Score points
      if (newBall.x < 0) {
        setAiScore(prev => prev + 1)
        resetBall()
        return prevBall
      }
      if (newBall.x > CANVAS_WIDTH) {
        setPlayerScore(prev => prev + 1)
        resetBall()
        return prevBall
      }

      return newBall
    })

    // AI paddle movement
    setAiPaddle(prevPaddle => {
      const ballCenter = ball.y + BALL_SIZE / 2
      const paddleCenter = prevPaddle.y + PADDLE_HEIGHT / 2
      
      let newY = prevPaddle.y
      if (ballCenter < paddleCenter - 10) {
        newY = Math.max(0, prevPaddle.y - 3)
      } else if (ballCenter > paddleCenter + 10) {
        newY = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, prevPaddle.y + 3)
      }
      
      return { ...prevPaddle, y: newY }
    })

    // Player paddle movement
    setPlayerPaddle(prevPaddle => {
      let newY = prevPaddle.y
      if (keys['w'] || keys['ArrowUp']) {
        newY = Math.max(0, prevPaddle.y - PADDLE_SPEED)
      }
      if (keys['s'] || keys['ArrowDown']) {
        newY = Math.min(CANVAS_HEIGHT - PADDLE_HEIGHT, prevPaddle.y + PADDLE_SPEED)
      }
      return { ...prevPaddle, y: newY }
    })
  }, [isPlaying, gameOver, playerPaddle, aiPaddle, ball, keys, resetBall])

  useEffect(() => {
    if (isPlaying && !gameOver) {
      const interval = setInterval(updateGame, 16) // ~60 FPS
      return () => clearInterval(interval)
    }
  }, [updateGame, isPlaying, gameOver])

  useEffect(() => {
    if (playerScore >= 5 || aiScore >= 5) {
      setGameOver(true)
      setIsPlaying(false)
    }
  }, [playerScore, aiScore])

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: true }))
  }, [])

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    setKeys(prev => ({ ...prev, [e.key.toLowerCase()]: false }))
  }, [])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
    }
  }, [handleKeyDown, handleKeyUp])

  const startGame = () => {
    setPlayerScore(0)
    setAiScore(0)
    setGameOver(false)
    setIsPlaying(true)
    resetBall()
    setPlayerPaddle({
      x: 20,
      y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT
    })
    setAiPaddle({
      x: CANVAS_WIDTH - 35,
      y: CANVAS_HEIGHT / 2 - PADDLE_HEIGHT / 2,
      width: PADDLE_WIDTH,
      height: PADDLE_HEIGHT
    })
  }

  const submitScore = async () => {
    if (!user || playerScore === 0) return

    try {
      const { error } = await supabase
        .from('scores')
        .insert({
          user_id: user.id,
          game_type: 'pong',
          score: playerScore,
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
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">🏓 Pong</h1>
        <p className="text-white/80">Use W/S or arrow keys to move your paddle</p>
      </motion.div>

      <div className="flex flex-col items-center space-y-6">
        <div className="flex items-center space-x-8 text-white text-2xl font-bold">
          <div>Player: {playerScore}</div>
          <div>AI: {aiScore}</div>
        </div>

        <div className="relative">
          <div 
            className="bg-black border-2 border-white/20 rounded-lg"
            style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}
          >
            {/* Center line */}
            <div className="absolute top-0 left-1/2 w-1 h-full bg-white/20 transform -translate-x-1/2"></div>
            
            {/* Player paddle */}
            <div
              className="absolute bg-white rounded"
              style={{
                left: playerPaddle.x,
                top: playerPaddle.y,
                width: playerPaddle.width,
                height: playerPaddle.height
              }}
            />
            
            {/* AI paddle */}
            <div
              className="absolute bg-white rounded"
              style={{
                left: aiPaddle.x,
                top: aiPaddle.y,
                width: aiPaddle.width,
                height: aiPaddle.height
              }}
            />
            
            {/* Ball */}
            <div
              className="absolute bg-white rounded-full"
              style={{
                left: ball.x,
                top: ball.y,
                width: BALL_SIZE,
                height: BALL_SIZE
              }}
            />
          </div>

          {gameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-lg"
            >
              <div className="text-white text-center">
                <h2 className="text-3xl font-bold mb-2">
                  {playerScore > aiScore ? 'You Win!' : 'AI Wins!'}
                </h2>
                <p className="mb-4">Final Score: {playerScore} - {aiScore}</p>
                <div className="space-y-2">
                  <button
                    onClick={startGame}
                    className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg mr-2"
                  >
                    Play Again
                  </button>
                  {user && playerScore > 0 && (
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
                className="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg text-lg font-semibold"
              >
                Start Game
              </button>
            </motion.div>
          )}
        </div>

        <div className="text-white/60 text-sm text-center max-w-md">
          <p>First to 5 points wins! Use W/S or arrow keys to move your paddle up and down.</p>
        </div>
      </div>
    </div>
  )
}
