const WordService = require("../services/WordService");

class RoomManager {
  constructor() {
    this.rooms = new Map();
    this.wordService = new WordService();
  }

  generateRoomId() {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  createRoom(hostSocketId, hostName, settings) {
    const roomId = this.generateRoomId();

    const room = {
      roomId,
      hostId: hostSocketId,

      players: [
        {
          id: hostSocketId,
          name: hostName,
          score: 0,
        },
      ],

      settings,

      gameStarted: false,

      gameState: null,
    };

    this.rooms.set(roomId, room);

    return room;
  }

  joinRoom(roomId, player) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    if (room.players.length >= room.settings.maxPlayers) {
      return {
        error: "ROOM_FULL",
      };
    }

    room.players.push(player);

    return room;
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }
  startGame(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    room.gameStarted = true;

    return room;
  }

  initializeGame(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    room.gameStarted = true;

    room.gameState = {
      currentRound: 1,

      currentDrawerIndex: 0,

      currentDrawerId: room.players[0].id,

      phase: "WORD_SELECTION",

      timeRemaining: room.settings.drawTime,

      wordOptions: this.wordService.getRandomWords(room.settings.wordCount),

      currentWord: null,
      hintWord: "",
      revealedIndexes: [],
    };

    return room;
  }

  nextDrawer(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }
    room.gameState.phase = "WORD_SELECTION";

    room.gameState.wordOptions = this.wordService.getRandomWords(3);

    room.gameState.currentWord = null;

    let nextIndex = room.gameState.currentDrawerIndex + 1;

    if (nextIndex >= room.players.length) {
      nextIndex = 0;

      room.gameState.currentRound++;

      if (room.gameState.currentRound > room.settings.rounds) {
        room.gameState.phase = "GAME_OVER";

        return room;
      }
    }

    room.gameState.currentDrawerIndex = nextIndex;

    room.gameState.currentDrawerId = room.players[nextIndex].id;

    room.gameState.timeRemaining = room.settings.drawTime;

    return room;
  }

  getWinner(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    const leaderboard = [...room.players].sort((a, b) => b.score - a.score);

    return {
      winner: leaderboard[0],

      leaderboard,
    };
  }

  chooseWord(roomId, word) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    room.gameState.currentWord = word;

    room.gameState.correctGuessers = [];

    room.gameState.hintWord = this.generateHiddenWord(word);

    room.gameState.revealedIndexes = [];

    room.gameState.phase = "DRAWING";

    return room;
  }

  generateHiddenWord(word) {
    return "_ ".repeat(word.length).trim();
  }

  revealHint(roomId) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    const word = room.gameState.currentWord;

    const revealed = room.gameState.revealedIndexes;

    if (revealed.length >= word.length) {
      return room;
    }

    let index;

    do {
      index = Math.floor(Math.random() * word.length);
    } while (revealed.includes(index));

    revealed.push(index);

    let hint = "";

    for (let i = 0; i < word.length; i++) {
      if (revealed.includes(i)) {
        hint += word[i] + " ";
      } else {
        hint += "_ ";
      }
    }

    room.gameState.hintWord = hint.trim();

    return room;
  }

  checkGuess(roomId, playerId, guess) {
    const room = this.rooms.get(roomId);

    if (!room) {
      return null;
    }

    const word = room.gameState.currentWord;

    if (playerId === room.gameState.currentDrawerId) {
      return {
        room,
        isCorrect: false,
      };
    }

    const normalizedGuess = guess.trim().toUpperCase();

    if (room.gameState.correctGuessers?.includes(playerId)) {
      return {
        room,
        isCorrect: false,
      };
    }

    const isCorrect = normalizedGuess === word;

    if (isCorrect) {
      room.gameState.correctGuessers.push(playerId);
      
      const player = room.players.find((p) => p.id === playerId);

      if (player) {
        player.score += 100;
      }
    }

    return {
      room,
      isCorrect,
    };
  }
}

module.exports = RoomManager;
