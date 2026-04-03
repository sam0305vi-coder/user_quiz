import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useGameStore } from '@/src/store/gameStore';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, XCircle, Trophy, Star } from 'lucide-react';

export const Feedback: React.FC = () => {
  const { lastAnswerResult } = useGameStore();

  useEffect(() => {
    if (lastAnswerResult?.isCorrect) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#E21B3C', '#1368CE', '#D89E00', '#26890C']
      });
    }
  }, [lastAnswerResult]);

  if (!lastAnswerResult) return null;

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 ${
      lastAnswerResult.isCorrect ? 'bg-green-950/20' : 'bg-red-950/20'
    }`}>
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', damping: 12 }}
        className="w-full max-w-md"
      >
        <Card className={`border-4 shadow-2xl overflow-hidden ${
          lastAnswerResult.isCorrect ? 'border-green-500 bg-green-900/10' : 'border-red-500 bg-red-900/10'
        }`}>
          <CardContent className="p-12 text-center space-y-8">
            <motion.div
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className="flex justify-center"
            >
              {lastAnswerResult.isCorrect ? (
                <div className="relative">
                  <CheckCircle2 className="w-32 h-32 text-green-500" />
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute -top-4 -right-4"
                  >
                    <Star className="w-12 h-12 text-yellow-400 fill-yellow-400" />
                  </motion.div>
                </div>
              ) : (
                <XCircle className="w-32 h-32 text-red-500 animate-shake" />
              )}
            </motion.div>

            <div className="space-y-2">
              <h2 className={`text-6xl font-black tracking-tighter ${
                lastAnswerResult.isCorrect ? 'text-green-500' : 'text-red-500'
              }`}>
                {lastAnswerResult.isCorrect ? 'CORRECT!' : 'WRONG!'}
              </h2>
              <p className="text-2xl font-bold text-muted-foreground">
                {lastAnswerResult.isCorrect ? 'You are on fire! 🔥' : 'Better luck next time!'}
              </p>
            </div>

            <div className="bg-background/50 rounded-2xl p-6 border border-primary/10">
              <div className="flex items-center justify-between mb-2">
                <span className="text-muted-foreground font-medium">Current Score</span>
                <div className="flex items-center gap-2 text-2xl font-black text-primary">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                  {lastAnswerResult.score}
                </div>
              </div>
              <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 2 }}
                  className={`h-full ${lastAnswerResult.isCorrect ? 'bg-green-500' : 'bg-red-500'}`}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
