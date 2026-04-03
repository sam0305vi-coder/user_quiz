import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUserStore } from '@/src/store/userStore';
import { useGameStore } from '@/src/store/gameStore';
import { useSocketStore } from '@/src/store/socketStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Loader2, Play } from 'lucide-react';

export const Lobby: React.FC = () => {
  const { username, roomCode } = useUserStore();
  const { participants } = useGameStore();
  const { socket } = useSocketStore();

  const handleStart = () => {
    if (socket) {
      socket.emit('start-quiz', roomCode);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl space-y-8"
      >
        <div className="text-center space-y-2">
          <Badge variant="outline" className="px-4 py-1 text-lg font-mono tracking-widest border-primary/50 bg-primary/5">
            ROOM: {roomCode}
          </Badge>
          <h1 className="text-5xl font-black tracking-tighter text-primary">
            Waiting for <span className="text-blue-500">Host...</span>
          </h1>
          <p className="text-muted-foreground text-xl">
            You are joined as <span className="font-bold text-foreground">{username}</span>
          </p>
        </div>

        <Card className="border-2 border-primary/10 bg-card/50 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-primary/10 bg-primary/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-500" />
                <CardTitle className="text-2xl">Players Joined</CardTitle>
              </div>
              <Badge className="text-lg px-3">{participants.length}</Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <AnimatePresence>
                {participants.map((player, index) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-3 rounded-xl border flex items-center gap-3 ${
                      player.username === username 
                        ? 'bg-primary/10 border-primary/30' 
                        : 'bg-secondary/50 border-border'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold text-sm">
                      {player.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="font-medium truncate">{player.username}</span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {participants.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4 opacity-20" />
                <p>Waiting for players to join...</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-3 text-muted-foreground">
            <Loader2 className="w-5 h-5 animate-spin" />
            <span className="text-lg">The game will start soon...</span>
          </div>
          
          {/* For demo purposes, allow anyone to start */}
          <Button 
            onClick={handleStart}
            size="lg"
            className="px-8 h-14 text-xl font-bold rounded-full shadow-xl hover:shadow-blue-500/20 transition-all"
          >
            <Play className="mr-2 h-6 w-6 fill-current" />
            START GAME
          </Button>
        </div>
      </motion.div>
    </div>
  );
};
