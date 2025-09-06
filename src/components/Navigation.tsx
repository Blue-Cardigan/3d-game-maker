'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { Gamepad2, Trophy, User, LogOut, LogIn, Users } from 'lucide-react'
import AuthForm from './AuthForm'

export default function Navigation() {
  const { user, signOut } = useAuth()
  const [showAuthForm, setShowAuthForm] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  return (
    <>
      <nav className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <Gamepad2 className="w-8 h-8 text-white" />
              <span className="text-xl font-bold text-white">GameHub</span>
            </motion.div>

            <div className="flex items-center space-x-4">
              <motion.a
                href="/community-games"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 text-white hover:text-yellow-300 transition-colors"
              >
                <Users className="w-5 h-5" />
                <span>Community Games</span>
              </motion.a>
              
              <motion.a
                href="/leaderboard"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 text-white hover:text-yellow-300 transition-colors"
              >
                <Trophy className="w-5 h-5" />
                <span>Leaderboard</span>
              </motion.a>

              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2 text-white">
                    <User className="w-5 h-5" />
                    <span className="hidden sm:block">
                      {user.user_metadata?.username || user.email}
                    </span>
                  </div>
                  <motion.button
                    onClick={handleSignOut}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="flex items-center space-x-1 bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="hidden sm:block">Sign Out</span>
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  onClick={() => setShowAuthForm(true)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-1 bg-white/20 hover:bg-white/30 text-white px-3 py-2 rounded-lg transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Sign In</span>
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showAuthForm && (
        <AuthForm onClose={() => setShowAuthForm(false)} />
      )}
    </>
  )
}
