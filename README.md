# 🎮 GameHub - 3D Arcade Experience

An immersive 3D arcade room built with Three.js where users can walk around and interact with game machines. Features classic online games with Supabase authentication and global leaderboards.

## ✨ Features

- **🏢 3D Arcade Room**: Immersive Three.js environment with third-person movement
- **🎮 4 Interactive Game Machines**: Snake, Tetris, Memory Game, and Pong
- **🤖 AI Game Generator**: Create new games using Google Gemini AI
- **🚶 Third-Person Movement**: Walk around the arcade with WASD controls (A/D swapped)
- **🖱️ Click-to-Play**: Walk up to machines and click to start games
- **🔐 User Authentication**: Email-based signup and login with Supabase
- **🏆 Global Leaderboard**: Track high scores across all games
- **🎨 Community Games**: Browse and play games created by other users
- **🎨 Neon Arcade Aesthetics**: Colorful lighting and retro arcade atmosphere
- **📱 Responsive Design**: Works on desktop and mobile devices

## 🎯 Games Included

### 🐍 Snake Game
- Classic snake gameplay with modern controls
- Increasing difficulty as you grow
- Score based on food consumed

### 🧩 Tetris
- Traditional Tetris mechanics
- Line clearing and scoring system
- Progressive speed increase

### 🧠 Memory Game
- Multiple difficulty levels (4x4, 6x6, 8x8)
- Emoji-based card matching
- Efficiency-based scoring

### 🏓 Pong
- Classic paddle game against AI
- First to 5 points wins
- Smooth ball physics

### 🤖 AI Game Generator
- Create custom games using natural language prompts
- Powered by Google Gemini AI
- Games are automatically saved and shared with the community
- Full HTML/CSS/JavaScript games generated in seconds

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd newspeak-test
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Follow the setup instructions in `SUPABASE_SETUP.md`
   - Copy your project URL and anon key to `.env.local`

4. **Set up Google Gemini API**
   - Get an API key from [Google AI Studio](https://ai.google.dev/)
   - Add your Gemini API key to `.env.local`

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Tailwind CSS
- **3D Graphics**: Three.js, React Three Fiber, React Three Drei
- **Backend**: Supabase (Database, Authentication, Real-time)
- **AI Integration**: Google Gemini API for game generation
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Styling**: Tailwind CSS with custom gradients

## 📁 Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── games/             # Game pages
│   ├── leaderboard/       # Leaderboard page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── games/            # Game components
│   ├── ArcadeRoom.tsx    # 3D arcade room
│   ├── FirstPersonControls.tsx # Movement controls
│   ├── GameGenerator.tsx # AI game generation
│   ├── UserGamesGallery.tsx # Community games display
│   ├── AuthForm.tsx      # Authentication form
│   ├── GameCard.tsx      # Game selection cards
│   └── Navigation.tsx    # Main navigation
├── contexts/             # React contexts
│   └── AuthContext.tsx   # Authentication context
└── lib/                  # Utility libraries
    ├── supabase.ts       # Supabase client
    ├── supabase-server.ts # Server-side Supabase
    └── api/
        └── generate-game/
            └── route.ts  # Server-side Gemini API integration
```

## 🎮 How to Play

1. **Enter the Arcade**: You'll spawn in a 3D arcade room
2. **Move Around**: Use WASD keys to walk around the arcade (A/D are swapped for better control)
3. **Look Around**: Move your mouse to look in different directions (third-person view)
4. **Find Game Machines**: Walk up to any of the 5 colorful game machines
5. **Click to Play**: Click on a machine to open the game selection modal
6. **Create Games**: Use the AI Game Creator machine to generate new games
7. **Sign Up/Login**: Create an account or sign in to save your scores
8. **Compete**: Submit your scores to climb the global leaderboard
9. **Browse Community**: Visit the Community Games page to play user-created games

## 🏆 Scoring System

- **Snake**: 10 points per food item, speed increases every 50 points
- **Tetris**: 100 points per line, bonus for multiple line clears
- **Memory**: Efficiency-based scoring (fewer moves = higher score)
- **Pong**: Points based on games won (first to 5)

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
GEMINI_API_KEY=your_gemini_api_key
```

### Database Setup

See `SUPABASE_SETUP.md` for detailed database configuration instructions.

## 🎨 Customization

### Adding New Games

1. Create a new game component in `src/components/games/`
2. Add a new route in `src/app/games/`
3. Update the games array in `src/app/page.tsx`
4. Add the game type to the database schema

### Styling

The app uses Tailwind CSS with custom gradients. Main color schemes:
- Snake: Green gradients
- Tetris: Blue/Cyan gradients  
- Memory: Purple/Pink gradients
- Pong: Orange/Red gradients

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🎉 Acknowledgments

- Built with Next.js and Supabase
- Icons by Lucide React
- Animations by Framer Motion
- Styled with Tailwind CSS

---

**Have fun playing! 🎮**