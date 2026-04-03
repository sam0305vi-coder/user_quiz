import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/src/store/gameStore';
import { useUserStore } from '@/src/store/userStore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Medal, Star, TrendingUp } from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const { leaderboard } = useGameStore();
  const { username } = useUserStore();

  const getIcon = (index: number) => {
    switch (index) {
      case 0: return <Trophy className="w-8 h-8 text-yellow-400 fill-yellow-400" />;
      case 1: return <Medal className="w-7 h-7 text-gray-300 fill-gray-300" />;
      case 2: return <Medal className="w-6 h-6 text-amber-600 fill-amber-600" />;
      default: return <Star className="w-5 h-5 text-blue-400" />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-500/10 p-4 rounded-full border border-blue-500/20">
              <TrendingUp className="w-12 h-12 text-blue-500" />
            </div>
          </div>
          <h1 className="text-5xl font-black tracking-tighter text-primary">
            LIVE <span className="text-blue-500">LEADERBOARD</span>
          </h1>
          <p className="text-muted-foreground text-xl">Who's leading the pack?</p>
        </div>

        <Card className="border-2 border-primary/10 bg-card/50 backdrop-blur-md overflow-hidden shadow-2xl">
          <CardHeader className="border-b border-primary/10 bg-primary/5 p-6">
            <CardTitle className="text-2xl flex items-center justify-between">
              <span>Top Players</span>
              <span className="text-sm font-normal text-muted-foreground">Real-time updates</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-primary/10">
              <AnimatePresence mode="popLayout">
                {leaderboard.map((player, index) => (
                  <motion.div
                    key={player.username}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center justify-between p-6 transition-colors ${
                      player.username === username 
                        ? 'bg-blue-500/10 border-l-4 border-l-blue-500' 
                        : 'hover:bg-primary/5'
                    }`}
                  >
                    <div className="flex items-center gap-6">
                      <div className="w-10 text-2xl font-black text-muted-foreground">
                        #{index + 1}
                      </div>
                      <div className="flex items-center gap-4">
                        {getIcon(index)}
                        <div className="flex flex-col">
                          <span className={`text-xl font-bold ${player.username === username ? 'text-blue-400' : 'text-primary'}`}>
                            {player.username}
                            {player.username === username && <span className="ml-2 text-xs font-medium bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full uppercase tracking-wider">You</span>}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-2xl font-black text-primary tabular-nums">
                      {player.score.toLocaleString()}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {leaderboard.length === 0 && (
              <div className="text-center py-24 text-muted-foreground">
                <p className="text-xl font-medium">Waiting for scores...</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center text-muted-foreground animate-pulse">
          Next question starting soon...
        </div>
      </motion.div>
    </div>
  );
};
