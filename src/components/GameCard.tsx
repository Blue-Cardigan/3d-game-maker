'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'

interface GameCardProps {
  id: string
  title: string
  description: string
  icon: string
  color: string
  href: string
}

export default function GameCard({ title, description, icon, color, href }: GameCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05, rotateY: 5 }}
      whileTap={{ scale: 0.95 }}
      className="group"
    >
      <Link href={href}>
        <div className={`bg-gradient-to-br ${color} p-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer h-full`}>
          <div className="text-center">
            <motion.div
              whileHover={{ scale: 1.2, rotate: 10 }}
              className="text-6xl mb-4"
            >
              {icon}
            </motion.div>
            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-yellow-200 transition-colors">
              {title}
            </h3>
            <p className="text-white/80 text-sm group-hover:text-white/90 transition-colors">
              {description}
            </p>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            className="mt-4 text-center"
          >
            <span className="text-white/60 text-sm group-hover:text-white/80 transition-colors">
              Click to play →
            </span>
          </motion.div>
        </div>
      </Link>
    </motion.div>
  )
}
