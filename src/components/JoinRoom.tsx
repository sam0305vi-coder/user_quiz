import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useUserStore } from '@/src/store/userStore';
import { useSocketStore } from '@/src/store/socketStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2 } from 'lucide-react';

export const JoinRoom: React.FC = () => {
  const [roomCode, setRoomCode] = useState('');
  const [username, setUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setUser } = useUserStore();
  const { socket } = useSocketStore();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomCode || !username) {
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError(null);

    if (socket) {
      socket.emit('join-room', { roomCode, username });
      setUser(username, roomCode);
      
      // We'll handle the success/error response in App.tsx listeners
      // But we can add a timeout here just in case
      setTimeout(() => {
        setIsLoading(false);
      }, 5000);
    } else {
      setError('Connection to server failed. Please refresh.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="border-2 border-primary/20 shadow-2xl bg-card/50 backdrop-blur-sm">
          <CardHeader className="text-center space-y-2">
            <CardTitle className="text-4xl font-bold tracking-tighter text-primary">
              QuizMaster <span className="text-blue-500">Live</span>
            </CardTitle>
            <CardDescription className="text-lg">
              Enter a room code to join the fun!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Room Code</label>
                  <Input
                    placeholder="e.g. 123456"
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                    className="text-2xl text-center font-mono tracking-widest h-14 bg-background/50"
                    maxLength={6}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">Your Name</label>
                  <Input
                    placeholder="e.g. QuizHero"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="text-xl h-14 bg-background/50"
                    maxLength={15}
                  />
                </div>
              </div>

              {error && (
                <Alert variant="destructive" className="animate-shake">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button 
                type="submit" 
                className="w-full h-14 text-xl font-bold transition-all hover:scale-[1.02] active:scale-95"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    Joining...
                  </>
                ) : (
                  'JOIN GAME'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};
