# Supabase Database Setup

This document explains how to set up the Supabase database for the GameHub application.

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization and enter project details
5. Wait for the project to be created

## 2. Get Your Project Credentials

1. In your Supabase dashboard, go to Settings > API
2. Copy your Project URL and anon/public key
3. Update your `.env.local` file with these values:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

## 3. Create the Database Schema

Run the following SQL in your Supabase SQL Editor:

```sql
-- Create the scores table
CREATE TABLE scores (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  game_type TEXT NOT NULL,
  score INTEGER NOT NULL,
  username TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create the user_games table for AI-generated games
CREATE TABLE user_games (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  code TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  estimated_play_time TEXT NOT NULL,
  prompt TEXT NOT NULL,
  is_public BOOLEAN DEFAULT true,
  play_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_scores_game_type ON scores(game_type);
CREATE INDEX idx_scores_score ON scores(score DESC);
CREATE INDEX idx_scores_user_id ON scores(user_id);
CREATE INDEX idx_user_games_user_id ON user_games(user_id);
CREATE INDEX idx_user_games_category ON user_games(category);
CREATE INDEX idx_user_games_difficulty ON user_games(difficulty);
CREATE INDEX idx_user_games_public ON user_games(is_public);
CREATE INDEX idx_user_games_play_count ON user_games(play_count DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_games ENABLE ROW LEVEL SECURITY;

-- Create policies for the scores table
-- Allow users to insert their own scores
CREATE POLICY "Users can insert their own scores" ON scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow users to view all scores (for leaderboard)
CREATE POLICY "Anyone can view scores" ON scores
  FOR SELECT USING (true);

-- Allow users to update their own scores
CREATE POLICY "Users can update their own scores" ON scores
  FOR UPDATE USING (auth.uid() = user_id);

-- Allow users to delete their own scores
CREATE POLICY "Users can delete their own scores" ON scores
  FOR DELETE USING (auth.uid() = user_id);

-- Create policies for the user_games table
-- Allow users to insert their own games
CREATE POLICY "Users can insert their own games" ON user_games
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Allow anyone to view public games
CREATE POLICY "Anyone can view public games" ON user_games
  FOR SELECT USING (is_public = true);

-- Allow users to update their own games
CREATE POLICY "Users can update their own games" ON user_games
  FOR UPDATE USING (auth.uid() = user_id);

-- Allow users to delete their own games
CREATE POLICY "Users can delete their own games" ON user_games
  FOR DELETE USING (auth.uid() = user_id);
```

## 4. Configure Authentication

1. In your Supabase dashboard, go to Authentication > Settings
2. Configure your site URL (e.g., `http://localhost:3000` for development)
3. Add any additional redirect URLs you need
4. Configure email templates if desired

## 5. Test the Setup

1. Start your Next.js development server: `npm run dev`
2. Navigate to `http://localhost:3000`
3. Try signing up for a new account
4. Play a game and submit a score
5. Check the leaderboard to see if your score appears

## Database Schema Details

### scores table

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key, auto-generated |
| user_id | UUID | Foreign key to auth.users |
| game_type | TEXT | Type of game (snake, memory, tetris, pong) |
| score | INTEGER | Player's score |
| username | TEXT | Display name for leaderboard |
| created_at | TIMESTAMP | When the score was recorded |

### Game Types

- `snake`: Snake game scores
- `memory`: Memory game scores  
- `tetris`: Tetris game scores
- `pong`: Pong game scores

## Security Features

- Row Level Security (RLS) is enabled
- Users can only insert/update/delete their own scores
- Anyone can view scores (for public leaderboard)
- All database operations are authenticated through Supabase Auth

## Troubleshooting

### Common Issues

1. **Authentication not working**: Check your environment variables and site URL configuration
2. **Scores not saving**: Verify RLS policies and user authentication
3. **Leaderboard not loading**: Check database permissions and network connectivity

### Useful Queries

```sql
-- View all scores
SELECT * FROM scores ORDER BY score DESC LIMIT 10;

-- View scores by game type
SELECT * FROM scores WHERE game_type = 'snake' ORDER BY score DESC;

-- View user's best scores
SELECT game_type, MAX(score) as best_score 
FROM scores 
WHERE user_id = 'your-user-id' 
GROUP BY game_type;
```
