class TimerService {
  constructor() {
    this.timers = new Map();
  }

  startTimer(room, io, onFinish, onHint) {
    this.stopTimer(room.roomId);

    const interval = setInterval(() => {
      room.gameState.timeRemaining--;

      const elapsed = room.settings.drawTime - room.gameState.timeRemaining;

      if (elapsed === 20 || elapsed === 40) {
        if (onHint) {
          onHint();
        }
      }

      io.to(room.roomId).emit("timer_update", {
        timeRemaining: room.gameState.timeRemaining,
      });

      if (room.gameState.timeRemaining <= 0) {
        this.stopTimer(room.roomId);

        onFinish();
      }
    }, 1000);

    this.timers.set(room.roomId, interval);
  }

  stopTimer(roomId) {
    const timer = this.timers.get(roomId);

    if (timer) {
      clearInterval(timer);

      this.timers.delete(roomId);
    }
  }
}

module.exports = TimerService;
