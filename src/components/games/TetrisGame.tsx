'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase'

interface Position {
  x: number
  y: number
}

interface TetrisPiece {
  shape: number[][]
  color: string
  position: Position
}

const BOARD_WIDTH = 10
const BOARD_HEIGHT = 20

const PIECES = [
  {
    shape: [[1, 1, 1, 1]],
    color: 'bg-cyan-400'
  },
  {
    shape: [
      [1, 1],
      [1, 1]
    ],
    color: 'bg-yellow-400'
  },
  {
    shape: [
      [0, 1, 0],
      [1, 1, 1]
    ],
    color: 'bg-purple-400'
  },
  {
    shape: [
      [0, 1, 1],
      [1, 1, 0]
    ],
    color: 'bg-green-400'
  },
  {
    shape: [
      [1, 1, 0],
      [0, 1, 1]
    ],
    color: 'bg-red-400'
  },
  {
    shape: [
      [1, 0, 0],
      [1, 1, 1]
    ],
    color: 'bg-orange-400'
  },
  {
    shape: [
      [0, 0, 1],
      [1, 1, 1]
    ],
    color: 'bg-blue-400'
  }
]

export default function TetrisGame() {
  const { user } = useAuth()
  const [board, setBoard] = useState<string[][]>([])
  const [currentPiece, setCurrentPiece] = useState<TetrisPiece | null>(null)
  const [score, setScore] = useState(0)
  const [lines, setLines] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [gameSpeed, setGameSpeed] = useState(1000)

  const createEmptyBoard = useCallback(() => {
    return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(''))
  }, [])

  const createRandomPiece = useCallback((): TetrisPiece => {
    const randomPiece = PIECES[Math.floor(Math.random() * PIECES.length)]
    return {
      ...randomPiece,
      position: { x: Math.floor(BOARD_WIDTH / 2) - 1, y: 0 }
    }
  }, [])

  const isValidPosition = useCallback((piece: TetrisPiece, newPosition: Position, newShape?: number[][]) => {
    const shape = newShape || piece.shape
    const { x, y } = newPosition

    for (let row = 0; row < shape.length; row++) {
      for (let col = 0; col < shape[row].length; col++) {
        if (shape[row][col]) {
          const newX = x + col
          const newY = y + row

          if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
            return false
          }

          if (newY >= 0 && board[newY][newX]) {
            return false
          }
        }
      }
    }
    return true
  }, [board])

  const rotatePiece = useCallback((piece: TetrisPiece) => {
    const rotated = piece.shape[0].map((_, index) =>
      piece.shape.map(row => row[index]).reverse()
    )
    return rotated
  }, [])

  const placePiece = useCallback((piece: TetrisPiece) => {
    const newBoard = board.map(row => [...row])
    
    piece.shape.forEach((row, rowIndex) => {
      row.forEach((cell, colIndex) => {
        if (cell) {
          const x = piece.position.x + colIndex
          const y = piece.position.y + rowIndex
          if (y >= 0) {
            newBoard[y][x] = piece.color
          }
        }
      })
    })

    setBoard(newBoard)
  }, [board])

  const clearLines = useCallback(() => {
    const newBoard = board.filter(row => row.some(cell => !cell))
    const linesCleared = BOARD_HEIGHT - newBoard.length
    
    if (linesCleared > 0) {
      const emptyLines = Array(linesCleared).fill(null).map(() => Array(BOARD_WIDTH).fill(''))
      setBoard([...emptyLines, ...newBoard])
      setLines(prev => prev + linesCleared)
      setScore(prev => prev + linesCleared * 100 * linesCleared)
      
      // Increase speed
      setGameSpeed(prev => Math.max(200, prev - 50))
    }
  }, [board])

  const movePiece = useCallback((direction: 'down' | 'left' | 'right') => {
    if (!currentPiece || gameOver) return

    const newPosition = { ...currentPiece.position }
    
    switch (direction) {
      case 'down':
        newPosition.y += 1
        break
      case 'left':
        newPosition.x -= 1
        break
      case 'right':
        newPosition.x += 1
        break
    }

    if (isValidPosition(currentPiece, newPosition)) {
      setCurrentPiece({ ...currentPiece, position: newPosition })
    } else if (direction === 'down') {
      placePiece(currentPiece)
      clearLines()
      const newPiece = createRandomPiece()
      
      if (!isValidPosition(newPiece, newPiece.position)) {
        setGameOver(true)
        setIsPlaying(false)
      } else {
        setCurrentPiece(newPiece)
      }
    }
  }, [currentPiece, gameOver, isValidPosition, placePiece, clearLines, createRandomPiece])

  const rotateCurrentPiece = useCallback(() => {
    if (!currentPiece || gameOver) return

    const rotatedShape = rotatePiece(currentPiece)
    if (isValidPosition(currentPiece, currentPiece.position, rotatedShape)) {
      setCurrentPiece({ ...currentPiece, shape: rotatedShape })
    }
  }, [currentPiece, gameOver, rotatePiece, isValidPosition])

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    if (!isPlaying) return

    switch (e.key) {
      case 'ArrowLeft':
        movePiece('left')
        break
      case 'ArrowRight':
        movePiece('right')
        break
      case 'ArrowDown':
        movePiece('down')
        break
      case 'ArrowUp':
        rotateCurrentPiece()
        break
      case ' ':
        e.preventDefault()
        // Hard drop
        while (isValidPosition(currentPiece!, { ...currentPiece!.position, y: currentPiece!.position.y + 1 })) {
          movePiece('down')
        }
        break
    }
  }, [isPlaying, movePiece, rotateCurrentPiece, currentPiece, isValidPosition])

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [handleKeyPress])

  useEffect(() => {
    if (isPlaying && !gameOver) {
      const interval = setInterval(() => movePiece('down'), gameSpeed)
      return () => clearInterval(interval)
    }
  }, [isPlaying, gameOver, movePiece, gameSpeed])

  const startGame = () => {
    setBoard(createEmptyBoard())
    setCurrentPiece(createRandomPiece())
    setScore(0)
    setLines(0)
    setGameOver(false)
    setIsPlaying(true)
    setGameSpeed(1000)
  }

  const submitScore = async () => {
    if (!user || score === 0) return

    try {
      const { error } = await supabase
        .from('scores')
        .insert({
          user_id: user.id,
          game_type: 'tetris',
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

  const renderBoard = () => {
    const displayBoard = board.map(row => [...row])
    
    if (currentPiece) {
      currentPiece.shape.forEach((row, rowIndex) => {
        row.forEach((cell, colIndex) => {
          if (cell) {
            const x = currentPiece.position.x + colIndex
            const y = currentPiece.position.y + rowIndex
            if (y >= 0 && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) {
              displayBoard[y][x] = currentPiece.color
            }
          }
        })
      })
    }

    return displayBoard
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900 p-4">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl font-bold text-white mb-2">🧩 Tetris</h1>
        <p className="text-white/80">Use arrow keys to move and rotate pieces</p>
      </motion.div>

      <div className="flex flex-col lg:flex-row items-center space-y-6 lg:space-y-0 lg:space-x-8">
        <div className="flex flex-col items-center space-y-4">
          <div className="flex items-center space-x-6 text-white">
            <div className="text-center">
              <div className="text-2xl font-bold">{score}</div>
              <div className="text-sm opacity-80">Score</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{lines}</div>
              <div className="text-sm opacity-80">Lines</div>
            </div>
          </div>

          <div className="relative">
            <div className="grid gap-1 bg-black/20 p-4 rounded-lg border-2 border-white/20">
              {renderBoard().map((row, rowIndex) => (
                <div key={rowIndex} className="flex gap-1">
                  {row.map((cell, colIndex) => (
                    <div
                      key={`${rowIndex}-${colIndex}`}
                      className={`w-6 h-6 rounded-sm ${
                        cell || 'bg-transparent'
                      }`}
                    />
                  ))}
                </div>
              ))}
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
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg mr-2"
                    >
                      Play Again
                    </button>
                    {user && score > 0 && (
                      <button
                        onClick={submitScore}
                        className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg"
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
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-lg text-lg font-semibold"
                >
                  Start Game
                </button>
              </motion.div>
            )}
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
          <h3 className="text-xl font-bold mb-4">Controls</h3>
          <div className="space-y-2 text-sm">
            <div>← → Move left/right</div>
            <div>↓ Soft drop</div>
            <div>↑ Rotate piece</div>
            <div>Space Hard drop</div>
          </div>
          
          <h3 className="text-xl font-bold mb-4 mt-6">How to Play</h3>
          <div className="space-y-2 text-sm text-white/80">
            <div>• Drop blocks to fill rows</div>
            <div>• Complete rows to clear them</div>
            <div>• Game ends when blocks reach the top</div>
            <div>• Higher scores for multiple line clears</div>
          </div>
        </div>
      </div>
    </div>
  )
}
