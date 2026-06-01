const RoomManager = require("../managers/RoomManager");

const TimerService = require("../services/TimerService");

const roomManager = new RoomManager();
const timerService = new TimerService();

function registerSocketEvents(io) {
  io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    socket.on("guess", (data) => {
      const result = roomManager.checkGuess(data.roomId, socket.id, data.text);

      if (!result) {
        return;
      }

      if (result.isCorrect) {
        io.to(data.roomId).emit("guess_result", {
          correct: true,

          playerId: socket.id,

          playerName: data.playerName,

          room: result.room,
        });
      } else {
        io.to(data.roomId).emit("chat_message", {
          playerName: data.playerName,

          text: data.text,
        });
      }
    });

    socket.on("draw_move", (data) => {
      socket.to(data.roomId).emit("draw_data", data);
    });

    socket.on("undo_canvas", (data) => {
      socket.to(data.roomId).emit("undo_canvas");
    });

    socket.on("clear_canvas", (data) => {
      io.to(data.roomId).emit("clear_canvas");
    });

    socket.on("choose_word", (data) => {
      const room = roomManager.chooseWord(data.roomId, data.word);

      if (!room) {
        return;
      }

      room.gameState.timeRemaining = room.settings.drawTime;

      timerService.startTimer(
        room,
        io,

        () => {
          const updatedRoom = roomManager.nextDrawer(room.roomId);

          if (updatedRoom.gameState.phase === "GAME_OVER") {
            const result = roomManager.getWinner(room.roomId);

            io.to(room.roomId).emit("game_over", result);

            return;
          }

          const newDrawerId = updatedRoom.gameState.currentDrawerId;

          io.to(newDrawerId).emit("word_options", {
            words: updatedRoom.gameState.wordOptions,
          });

          io.to(updatedRoom.roomId).emit("round_started", {
            room: updatedRoom,
          });
        },

        () => {
          // console.log("ON HINT CALLED");
          const updatedRoom = roomManager.revealHint(room.roomId);

          io.to(room.roomId).emit("hint_update", {
            hint: updatedRoom.gameState.hintWord,
          });
        },
      );

      if (!room) {
        return;
      }

      // io.to(room.roomId).emit("clear_canvas");

      io.to(room.roomId).emit("word_chosen", {
        phase: room.gameState.phase,
        wordLength: room.gameState.currentWord.length,
      });

      io.to(room.roomId).emit("round_started", {
        room,
      });
    });

    // Create Room
    socket.on("create_room", (data) => {
      if (!data.hostName?.trim()) {
        return;
      }
      const room = roomManager.createRoom(
        socket.id,
        data.hostName,
        data.settings,
      );

      socket.join(room.roomId);

      socket.emit("room_created", room);
    });

    // Join Room
    socket.on("join_room", (data) => {
      // console.log("JOIN ROOM:", data);
      if (!data.playerName?.trim() || !data.roomId?.trim()) {
        socket.emit("join_error", {
          message: "Please fill all fields",
        });

        return;
      }

      const room = roomManager.joinRoom(data.roomId, {
        id: socket.id,
        name: data.playerName,
        score: 0,
      });
      if (room?.error === "ROOM_FULL") {
        socket.emit("join_error", {
          message: "Room is full",
        });

        return;
      }

      if (!room) {
        socket.emit("join_error", {
          message: "Room not found",
        });

        return;
      }

      socket.join(room.roomId);

      // console.log(
      //   "ROOM UPDATED EMITTED",
      //   room.players.map((p) => p.name),
      // );

      io.to(room.roomId).emit("room_updated", room);
    });

    // Start Game
    socket.on("start_game", (data) => {
      console.log("START GAME CLICKED", data);

      const room = roomManager.initializeGame(data.roomId);

      console.log("ROOM AFTER START", room);

      const drawerId = room.gameState.currentDrawerId;

      io.to(drawerId).emit("word_options", {
        words: room.gameState.wordOptions,
      });

      if (!room) {
        return;
      }

      io.to(room.roomId).emit("round_started", {
        room,
      });
    });

    // Temporary Testing Event
    socket.on("next_drawer", (data) => {
      const room = roomManager.nextDrawer(data.roomId);

      if (!room) {
        return;
      }

      const drawerId = room.gameState.currentDrawerId;

      io.to(drawerId).emit("word_options", {
        words: room.gameState.wordOptions,
      });

      if (room.gameState.phase === "GAME_OVER") {
        const result = roomManager.getWinner(room.roomId);

        io.to(room.roomId).emit("game_over", result);

        return;
      }

      io.to(room.roomId).emit("round_started", {
        room,
      });
    });

    socket.on("disconnect", () => {
      console.log("Disconnected:", socket.id);
    });
  });
}

module.exports = registerSocketEvents;
