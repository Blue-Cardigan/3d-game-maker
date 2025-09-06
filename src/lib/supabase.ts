import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      scores: {
        Row: {
          id: string
          user_id: string
          game_type: string
          score: number
          created_at: string
          username: string
        }
        Insert: {
          id?: string
          user_id: string
          game_type: string
          score: number
          created_at?: string
          username: string
        }
        Update: {
          id?: string
          user_id?: string
          game_type?: string
          score?: number
          created_at?: string
          username?: string
        }
      }
      user_games: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          instructions: string
          code: string
          category: string
          difficulty: 'easy' | 'medium' | 'hard'
          estimated_play_time: string
          prompt: string
          is_public: boolean
          play_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description: string
          instructions: string
          code: string
          category: string
          difficulty: 'easy' | 'medium' | 'hard'
          estimated_play_time: string
          prompt: string
          is_public?: boolean
          play_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          instructions?: string
          code?: string
          category?: string
          difficulty?: 'easy' | 'medium' | 'hard'
          estimated_play_time?: string
          prompt?: string
          is_public?: boolean
          play_count?: number
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
