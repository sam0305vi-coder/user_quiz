import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGameStore } from '@/src/store/gameStore';
import { useUserStore } from '@/src/store/userStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Medal, Star, RefreshCcw, Home, Share2 } from 'lucide-react';

export const Results: React.FC = () => {
  const { leaderboard, resetGame } = useGameStore();
  const { username, reset: resetUser } = useUserStore();

  const userRank = leaderboard.findIndex(p => p.username === username) + 1;
  const userScore = leaderboard.find(p => p.username === username)?.score || 0;

  useEffect(() => {
    if (userRank === 1) {
      const duration = 5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [userRank]);

  const handlePlayAgain = () => {
    resetGame();
    resetUser();
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-3xl space-y-8"
      >
        <div className="text-center space-y-4">
          <motion.div
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="flex justify-center"
          >
            <div className="relative">
              <Trophy className={`w-32 h-32 ${userRank === 1 ? 'text-yellow-400' : 'text-blue-500'} fill-current/20`} />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                className="absolute inset-0 border-4 border-dashed border-primary/20 rounded-full"
              />
            </div>
          </motion.div>
          <h1 className="text-6xl font-black tracking-tighter text-primary">
            GAME <span className="text-blue-500">OVER!</span>
          </h1>
          <p className="text-muted-foreground text-2xl">Amazing performance, {username}!</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Card className="bg-card/50 border-2 border-primary/10 text-center p-6">
            <CardDescription className="text-lg font-bold uppercase tracking-widest text-muted-foreground">Rank</CardDescription>
            <CardTitle className="text-5xl font-black text-primary mt-2">#{userRank}</CardTitle>
          </Card>
          <Card className="bg-card/50 border-2 border-primary/10 text-center p-6 sm:scale-110 z-10 shadow-2xl">
            <CardDescription className="text-lg font-bold uppercase tracking-widest text-muted-foreground">Score</CardDescription>
            <CardTitle className="text-5xl font-black text-blue-500 mt-2">{userScore.toLocaleString()}</CardTitle>
          </Card>
          <Card className="bg-card/50 border-2 border-primary/10 text-center p-6">
            <CardDescription className="text-lg font-bold uppercase tracking-widest text-muted-foreground">Accuracy</CardDescription>
            <CardTitle className="text-5xl font-black text-primary mt-2">85%</CardTitle>
          </Card>
        </div>

        <Card className="border-2 border-primary/10 bg-card/50 backdrop-blur-md overflow-hidden shadow-xl">
          <CardHeader className="border-b border-primary/10 bg-primary/5 p-6">
            <CardTitle className="text-2xl flex items-center gap-2">
              <Medal className="w-6 h-6 text-yellow-500" />
              Final Standings
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-primary/10 max-h-64 overflow-y-auto">
              {leaderboard.map((player, index) => (
                <div
                  key={player.username}
                  className={`flex items-center justify-between p-4 ${
                    player.username === username ? 'bg-blue-500/10' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="w-6 font-bold text-muted-foreground">#{index + 1}</span>
                    <span className={`font-bold ${player.username === username ? 'text-blue-400' : 'text-primary'}`}>
                      {player.username}
                    </span>
                  </div>
                  <span className="font-black tabular-nums">{player.score.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={handlePlayAgain}
            size="lg" 
            className="h-14 px-8 text-xl font-bold rounded-full shadow-xl hover:shadow-blue-500/20 transition-all"
          >
            <RefreshCcw className="mr-2 h-6 w-6" />
            PLAY AGAIN
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            className="h-14 px-8 text-xl font-bold rounded-full border-2"
          >
            <Share2 className="mr-2 h-6 w-6" />
            SHARE SCORE
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
