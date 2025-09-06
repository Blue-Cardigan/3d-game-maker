'use client'

import { Suspense, useState, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, Box, Sphere, ContactShadows, Html } from '@react-three/drei'
import { useAuth } from '@/contexts/AuthContext'
import { motion, AnimatePresence } from 'framer-motion'
import { Gamepad2, X, MousePointer, Keyboard } from 'lucide-react'
import ThirdPersonControls from './FirstPersonControls'
import GameGenerator from './GameGenerator'
import * as THREE from 'three'

// Game Machine Component
function GameMachine({ position, gameType, title, color, onInteract }: {
  position: [number, number, number]
  gameType: string
  title: string
  color: string
  onInteract: (gameType: string) => void
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const [showPrompt, setShowPrompt] = useState(false)

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime) * 0.1
      meshRef.current.scale.setScalar(hovered ? 1.1 : 1)
    }
  })

  return (
    <group position={position}>
      {/* Machine Base */}
      <Box
        ref={meshRef}
        args={[2, 3, 1]}
        position={[0, 1.5, 0]}
        onPointerOver={() => {
          setHovered(true)
          setShowPrompt(true)
        }}
        onPointerOut={() => {
          setHovered(false)
          setShowPrompt(false)
        }}
        onClick={() => onInteract(gameType)}
      >
        <meshStandardMaterial color={color} />
      </Box>
      
      {/* Screen */}
      <Box
        args={[1.5, 1, 0.1]}
        position={[0, 2.2, 0.51]}
      >
        <meshStandardMaterial color="#000" emissive="#111" />
      </Box>
      
      {/* Control Panel */}
      <Box
        args={[1.8, 0.3, 0.6]}
        position={[0, 0.8, 0.3]}
      >
        <meshStandardMaterial color="#333" />
      </Box>
      
      {/* Buttons */}
      <Sphere args={[0.1]} position={[-0.3, 0.8, 0.6]}>
        <meshStandardMaterial color="#ff4444" />
      </Sphere>
      <Sphere args={[0.1]} position={[0.3, 0.8, 0.6]}>
        <meshStandardMaterial color="#44ff44" />
      </Sphere>
      
      {/* Game Title */}
      <Text
        position={[0, 3.2, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {title}
      </Text>
      
      {/* Interaction Prompt */}
      {showPrompt && (
        <Html position={[0, 2.5, 0]} center>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-black/80 text-white px-3 py-1 rounded-lg text-sm whitespace-nowrap"
          >
            Click to play {title}
          </motion.div>
        </Html>
      )}
    </group>
  )
}

// Arcade Room Environment
function ArcadeEnvironment() {
  return (
    <>
      {/* Floor */}
      <Box args={[20, 0.1, 20]} position={[0, -0.05, 0]}>
        <meshStandardMaterial color="#2a2a2a" />
      </Box>
      
      {/* Walls */}
      <Box args={[20, 8, 0.2]} position={[0, 4, -10]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      <Box args={[20, 8, 0.2]} position={[0, 4, 10]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      <Box args={[0.2, 8, 20]} position={[-10, 4, 0]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      <Box args={[0.2, 8, 20]} position={[10, 4, 0]}>
        <meshStandardMaterial color="#1a1a1a" />
      </Box>
      
      {/* Ceiling */}
      <Box args={[20, 0.2, 20]} position={[0, 8, 0]}>
        <meshStandardMaterial color="#0a0a0a" />
      </Box>
      
      {/* Neon Strip Lights */}
      <Box args={[18, 0.1, 0.1]} position={[0, 7.5, -9.5]}>
        <meshStandardMaterial color="#00ffff" emissive="#00ffff" emissiveIntensity={0.5} />
      </Box>
      <Box args={[18, 0.1, 0.1]} position={[0, 7.5, 9.5]}>
        <meshStandardMaterial color="#ff00ff" emissive="#ff00ff" emissiveIntensity={0.5} />
      </Box>
      <Box args={[0.1, 0.1, 18]} position={[-9.5, 7.5, 0]}>
        <meshStandardMaterial color="#ffff00" emissive="#ffff00" emissiveIntensity={0.5} />
      </Box>
      <Box args={[0.1, 0.1, 18]} position={[9.5, 7.5, 0]}>
        <meshStandardMaterial color="#00ff00" emissive="#00ff00" emissiveIntensity={0.5} />
      </Box>
      
      {/* Arcade Carpet Pattern */}
      <Box args={[18, 0.01, 18]} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#1a1a2e" />
      </Box>
      
      {/* Seating Area */}
      <Box args={[2, 0.5, 0.5]} position={[0, 0.25, 0]}>
        <meshStandardMaterial color="#444" />
      </Box>
      <Box args={[2, 1.5, 0.1]} position={[0, 1, 0.3]}>
        <meshStandardMaterial color="#666" />
      </Box>
      
      {/* Jukebox */}
      <Box args={[1, 2, 0.8]} position={[-8, 1, -8]}>
        <meshStandardMaterial color="#333" />
      </Box>
      <Box args={[0.8, 0.8, 0.1]} position={[-8, 1.5, -7.6]}>
        <meshStandardMaterial color="#000" emissive="#ff00ff" emissiveIntensity={0.3} />
      </Box>
      
      {/* Prize Counter */}
      <Box args={[3, 1, 1]} position={[8, 0.5, -8]}>
        <meshStandardMaterial color="#8B4513" />
      </Box>
      <Box args={[2.8, 0.1, 0.8]} position={[8, 1.05, -7.6]}>
        <meshStandardMaterial color="#D2691E" />
      </Box>
    </>
  )
}

// Main Arcade Room Component
export default function ArcadeRoom() {
  const { user } = useAuth()
  const [selectedGame, setSelectedGame] = useState<string | null>(null)
  const [showGameModal, setShowGameModal] = useState(false)
  const [showGameGenerator, setShowGameGenerator] = useState(false)

  const gameMachines = [
    { type: 'snake', title: 'Snake Game', color: '#00ff88', position: [-6, 0, -6] as [number, number, number] },
    { type: 'tetris', title: 'Tetris', color: '#0088ff', position: [6, 0, -6] as [number, number, number] },
    { type: 'memory', title: 'Memory Game', color: '#ff0088', position: [-6, 0, 6] as [number, number, number] },
    { type: 'pong', title: 'Pong', color: '#ff8800', position: [6, 0, 6] as [number, number, number] },
    { type: 'generator', title: 'AI Game Creator', color: '#ff00ff', position: [0, 0, -8] as [number, number, number] },
  ]

  const handleGameInteract = (gameType: string) => {
    if (gameType === 'generator') {
      setShowGameGenerator(true)
    } else {
      setSelectedGame(gameType)
      setShowGameModal(true)
    }
  }

  const closeGameModal = () => {
    setShowGameModal(false)
    setSelectedGame(null)
  }

  return (
    <div className="w-full h-screen bg-black relative">
      <Canvas
        camera={{ position: [0, 2.5, 8], fov: 75 }}
        shadows
      >
        <Suspense fallback={null}>
          {/* Lighting */}
          <ambientLight intensity={0.3} />
          <directionalLight
            position={[10, 10, 5]}
            intensity={1}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
          />
          <pointLight position={[0, 6, 0]} intensity={0.5} color="#ffffff" />
          <pointLight position={[-5, 6, -5]} intensity={0.3} color="#00ffff" />
          <pointLight position={[5, 6, -5]} intensity={0.3} color="#ff00ff" />
          <pointLight position={[-5, 6, 5]} intensity={0.3} color="#ffff00" />
          <pointLight position={[5, 6, 5]} intensity={0.3} color="#00ff00" />
          
          {/* Environment */}
          <ArcadeEnvironment />
          
          {/* Game Machines */}
          {gameMachines.map((machine) => (
            <GameMachine
              key={machine.type}
              position={machine.position}
              gameType={machine.type}
              title={machine.title}
              color={machine.color}
              onInteract={handleGameInteract}
            />
          ))}
          
          {/* Central Arcade Sign */}
          <Text
            position={[0, 6, 0]}
            fontSize={0.8}
            color="#ffff00"
            anchorX="center"
            anchorY="middle"
          >
            GAMEHUB ARCADE
          </Text>
          
          {/* Third Person Controls */}
          <ThirdPersonControls />
          
          {/* Contact Shadows */}
          <ContactShadows
            position={[0, -0.05, 0]}
            opacity={0.4}
            scale={20}
            blur={1.5}
            far={4.5}
          />
        </Suspense>
      </Canvas>
      
      {/* UI Overlay */}
      <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white pointer-events-auto"
        >
          <h1 className="text-2xl font-bold flex items-center">
            <Gamepad2 className="w-6 h-6 mr-2" />
            Welcome to GameHub Arcade
          </h1>
          <p className="text-white/80 mt-1">
            Walk around in third-person and click on machines to play games!
          </p>
        </motion.div>
        
        <div className="flex space-x-4 pointer-events-auto">
          {user && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white"
            >
              <p className="text-sm">Welcome, {user.user_metadata?.username || user.email}</p>
            </motion.div>
          )}
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-black/50 backdrop-blur-sm rounded-lg p-4 text-white"
          >
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <MousePointer className="w-4 h-4" />
                <span>Click to interact</span>
              </div>
              <div className="flex items-center space-x-1">
                <Keyboard className="w-4 h-4" />
                <span>WASD to move (A/D swapped)</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
      
      {/* Game Selection Modal */}
      <AnimatePresence>
        {showGameModal && selectedGame && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
            onClick={closeGameModal}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  {gameMachines.find(m => m.type === selectedGame)?.title}
                </h2>
                <button
                  onClick={closeGameModal}
                  className="text-white/70 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <p className="text-white/80">
                  Ready to play? Click below to start the game!
                </p>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      window.location.href = `/games/${selectedGame}`
                    }}
                    className="flex-1 bg-white text-purple-600 font-semibold py-3 rounded-lg hover:bg-white/90 transition-colors"
                  >
                    Play Now
                  </button>
                  <button
                    onClick={closeGameModal}
                    className="px-6 py-3 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Generator Modal */}
      {showGameGenerator && (
        <GameGenerator onClose={() => setShowGameGenerator(false)} />
      )}
    </div>
  )
}
