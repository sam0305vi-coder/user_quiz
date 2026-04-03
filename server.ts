import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
    },
  });

  const PORT = 3000;

  // Mock Quiz Data
  const questions = [
    {
      id: 1,
      text: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Madrid"],
      correct: 2, // Paris
      time: 15,
    },
    {
      id: 2,
      text: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correct: 1, // Mars
      time: 15,
    },
    {
      id: 3,
      text: "What is 5 + 7?",
      options: ["10", "11", "12", "13"],
      correct: 2, // 12
      time: 10,
    },
    {
      id: 4,
      text: "Who wrote 'Romeo and Juliet'?",
      options: ["Charles Dickens", "William Shakespeare", "Mark Twain", "Jane Austen"],
      correct: 1, // Shakespeare
      time: 20,
    },
  ];

  interface Participant {
    id: string;
    username: string;
  }

  interface Room {
    participants: Participant[];
    currentQuestionIndex: number;
    scores: Record<string, number>;
    status: "waiting" | "playing" | "finished";
    timer: number;
  }

  const rooms = new Map<string, Room>();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-room", ({ roomCode, username }) => {
      socket.join(roomCode);
      
      if (!rooms.has(roomCode)) {
        rooms.set(roomCode, {
          participants: [],
          currentQuestionIndex: -1,
          scores: {},
          status: "waiting",
          timer: 0,
        });
      }

      const room = rooms.get(roomCode);
      
      // Check if username already exists
      if (room.participants.find(p => p.username === username)) {
        socket.emit("error", "Username already taken in this room");
        return;
      }

      room.participants.push({ id: socket.id, username });
      room.scores[socket.id] = 0;

      io.to(roomCode).emit("participant-update", room.participants);
      socket.emit("room-joined", { roomCode, username });

      // If quiz is already in progress, the user might be late (simplified: just let them wait)
      if (room.status === "playing") {
        socket.emit("quiz-status", "in-progress");
      }
    });

    socket.on("start-quiz", (roomCode) => {
      const room = rooms.get(roomCode);
      if (room && room.status === "waiting") {
        room.status = "playing";
        io.to(roomCode).emit("quiz-started");
        sendNextQuestion(roomCode);
      }
    });

    socket.on("submit-answer", ({ roomCode, answer, timeTaken }) => {
      const room = rooms.get(roomCode);
      if (room && room.status === "playing") {
        const question = questions[room.currentQuestionIndex];
        const isCorrect = answer === question.correct;
        
        if (isCorrect) {
          // Calculate score based on time taken (less time = more points)
          const timeBonus = Math.max(0, (question.time - timeTaken) * 10);
          room.scores[socket.id] += 1000 + timeBonus;
        }

        socket.emit("answer-result", { 
          isCorrect, 
          correctAnswer: question.correct,
          score: room.scores[socket.id]
        });

        // Update leaderboard
        const leaderboard = Object.entries(room.scores)
          .map(([id, score]) => ({
            username: room.participants.find(p => p.id === id)?.username || "Unknown",
            score
          }))
          .sort((a, b) => b.score - a.score);
        
        io.to(roomCode).emit("leaderboard-update", leaderboard);
      }
    });

    socket.on("disconnect", () => {
      rooms.forEach((room, roomCode) => {
        const index = room.participants.findIndex(p => p.id === socket.id);
        if (index !== -1) {
          room.participants.splice(index, 1);
          io.to(roomCode).emit("participant-update", room.participants);
        }
      });
    });
  });

  function sendNextQuestion(roomCode) {
    const room = rooms.get(roomCode);
    if (!room) return;

    room.currentQuestionIndex++;

    if (room.currentQuestionIndex < questions.length) {
      const question = questions[room.currentQuestionIndex];
      room.timer = question.time;

      io.to(roomCode).emit("question", {
        questionText: question.text,
        options: question.options,
        questionIndex: room.currentQuestionIndex,
        totalQuestions: questions.length,
        timer: question.time,
      });

      const timerInterval = setInterval(() => {
        room.timer--;
        io.to(roomCode).emit("timer-sync", room.timer);

        if (room.timer <= 0) {
          clearInterval(timerInterval);
          // Small delay before next question or results
          setTimeout(() => {
            sendNextQuestion(roomCode);
          }, 3000);
        }
      }, 1000);
    } else {
      room.status = "finished";
      io.to(roomCode).emit("quiz-ended");
    }
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
