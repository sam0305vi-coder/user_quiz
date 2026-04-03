import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/src/store/gameStore';
import { useSocketStore } from '@/src/store/socketStore';
import { useUserStore } from '@/src/store/userStore';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Timer, Trophy, CheckCircle2, XCircle } from 'lucide-react';

export const Quiz: React.FC = () => {
  const { currentQuestion, timer, selectedAnswer, setSelectedAnswer, status } = useGameStore();
  const { socket } = useSocketStore();
  const { roomCode } = useUserStore();

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null || status !== 'playing' || !currentQuestion) return;
    
    setSelectedAnswer(index);
    if (socket) {
      const timeTaken = currentQuestion.timer - timer;
      socket.emit('submit-answer', { 
        roomCode, 
        answer: index,
        timeTaken
      });
    }
  };

  if (!currentQuestion) return null;

  const colors = ['kahoot-red', 'kahoot-blue', 'kahoot-yellow', 'kahoot-green'];
  const shapes = ['▲', '◆', '●', '■'];

  return (
    <div className="min-h-screen flex flex-col bg-background p-4 sm:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-xl px-4 py-1 font-bold rounded-full">
            {currentQuestion.questionIndex + 1} / {currentQuestion.totalQuestions}
          </Badge>
          <div className="hidden sm:flex items-center gap-2 text-muted-foreground">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="font-medium">QuizMaster Live</span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
            <div className={`flex items-center gap-2 text-3xl font-black ${timer <= 5 ? 'text-red-500 animate-pulse' : 'text-primary'}`}>
              <Timer className="w-8 h-8" />
              {timer}
            </div>
            <Progress 
              value={(timer / currentQuestion.timer) * 100} 
              className={`w-32 h-2 mt-1 ${timer <= 5 ? 'bg-red-900' : 'bg-secondary'}`}
            />
          </div>
        </div>
      </div>

      {/* Question */}
      <motion.div
        key={currentQuestion.questionIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col items-center justify-center text-center space-y-8 max-w-4xl mx-auto w-full"
      >
        <h2 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight text-primary drop-shadow-sm">
          {currentQuestion.questionText}
        </h2>

        {/* Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-8">
          <AnimatePresence mode="popLayout">
            {currentQuestion.options.map((option, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={selectedAnswer === null ? { scale: 1.02 } : {}}
                whileTap={selectedAnswer === null ? { scale: 0.98 } : {}}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleAnswer(index)}
                disabled={selectedAnswer !== null}
                className={`
                  relative h-24 sm:h-32 rounded-2xl flex items-center p-6 text-left transition-all group
                  ${colors[index]}
                  ${selectedAnswer !== null && selectedAnswer !== index ? 'opacity-40 grayscale-[0.5]' : ''}
                  ${selectedAnswer === index ? 'ring-4 ring-white ring-offset-4 ring-offset-background scale-[1.02] z-10' : ''}
                `}
              >
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl bg-white/20 flex items-center justify-center text-2xl sm:text-3xl font-bold mr-6 group-hover:bg-white/30 transition-colors">
                  {shapes[index]}
                </div>
                <span className="text-xl sm:text-2xl font-bold truncate">{option}</span>
                
                {selectedAnswer === index && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4"
                  >
                    <CheckCircle2 className="w-8 h-8 text-white fill-white/20" />
                  </motion.div>
                )}
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Footer info */}
      <div className="mt-8 flex justify-center">
        {selectedAnswer !== null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary/10 border border-primary/20 px-8 py-3 rounded-full text-xl font-bold text-primary animate-pulse"
          >
            Answer Locked! Waiting for others...
          </motion.div>
        )}
      </div>
    </div>
  );
};
