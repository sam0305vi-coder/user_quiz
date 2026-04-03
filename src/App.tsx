/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { useSocketStore } from '@/src/store/socketStore';
import { useGameStore } from '@/src/store/gameStore';
import { useUserStore } from '@/src/store/userStore';
import { JoinRoom } from '@/src/components/JoinRoom';
import { Lobby } from '@/src/components/Lobby';
import { Quiz } from '@/src/components/Quiz';
import { Feedback } from '@/src/components/Feedback';
import { Leaderboard } from '@/src/components/Leaderboard';
import { Results } from '@/src/components/Results';
import { AnimatePresence, motion } from 'framer-motion';

export default function App() {
  const { socket, connect, disconnect } = useSocketStore();
  const { 
    status, 
    setStatus, 
    setParticipants, 
    setCurrentQuestion, 
    setTimer, 
    setSelectedAnswer, 
    setLastAnswerResult, 
    setLeaderboard 
  } = useGameStore();
  const { setJoined } = useUserStore();

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  useEffect(() => {
    if (!socket) return;

    socket.on('room-joined', () => {
      setJoined(true);
      setStatus('lobby');
    });

    socket.on('participant-update', (participants) => {
      setParticipants(participants);
    });

    socket.on('quiz-started', () => {
      setStatus('playing');
    });

    socket.on('question', (question) => {
      setCurrentQuestion(question);
      setSelectedAnswer(null);
      setLastAnswerResult(null);
      setStatus('playing');
    });

    socket.on('timer-sync', (timer) => {
      setTimer(timer);
    });

    socket.on('answer-result', (result) => {
      setLastAnswerResult(result);
      setStatus('feedback');
      
      // After feedback, show leaderboard for a bit
      setTimeout(() => {
        setStatus('leaderboard');
      }, 3000);
    });

    socket.on('leaderboard-update', (leaderboard) => {
      setLeaderboard(leaderboard);
    });

    socket.on('quiz-ended', () => {
      setStatus('finished');
    });

    socket.on('error', (message) => {
      alert(message);
    });

    return () => {
      socket.off('joined-successfully');
      socket.off('participants-update');
      socket.off('quiz-start');
      socket.off('new-question');
      socket.off('timer-sync');
      socket.off('answer-result');
      socket.off('leaderboard-update');
      socket.off('quiz-end');
      socket.off('error');
    };
  }, [socket, setJoined, setStatus, setParticipants, setCurrentQuestion, setSelectedAnswer, setLastAnswerResult, setTimer, setLeaderboard]);

  const renderContent = () => {
    switch (status) {
      case 'joining':
        return <JoinRoom />;
      case 'lobby':
        return <Lobby />;
      case 'playing':
        return <Quiz />;
      case 'feedback':
        return <Feedback />;
      case 'leaderboard':
        return <Leaderboard />;
      case 'finished':
        return <Results />;
      default:
        return <JoinRoom />;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-blue-500/30">
      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="min-h-screen"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
