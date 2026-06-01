import socket from "../socket/socketClient";
import { useEffect, useState } from "react";
import WordSelector from "./WordSelector";
import GameCanvas from "./GameCanvas";
import ChatPanel from "./ChatPanel";
import WinnerScreen from "./WinnerScreen";

import "./RoomLobby.css";

function RoomLobby({ roomInfo, isHost }) {
  const [currentRoom, setCurrentRoom] = useState(roomInfo);
  const [wordOptions, setWordOptions] = useState([]);

  const [hiddenWord, setHiddenWord] = useState("");

  const [gameOverData, setGameOverData] = useState(null);

  const [timeRemaining, setTimeRemaining] = useState(0);
  const [hintWord, setHintWord] = useState("");

  const [chatMessages, setChatMessages] = useState([]);

  useEffect(() => {
    const handleRoundStarted = (data) => {
      console.log("ROUND STARTED", data.room.gameState.currentDrawerId);
      setCurrentRoom(data.room);
    };

    const handleWordOptions = (data) => {
      setWordOptions(data.words);
    };

    const handleWordChosen = (data) => {
      setWordOptions([]);

      const hidden = "_ ".repeat(data.wordLength).trim();

      setHiddenWord(hidden);

      setHintWord(hidden);
    };

    const handleGuessResult = (data) => {
      setCurrentRoom(data.room);
    };

    const handleGameOver = (data) => {
      setGameOverData(data);
    };

    const handleTimerUpdate = (data) => {
      setTimeRemaining(data.timeRemaining);
    };

    const handleHintUpdate = (data) => {
      setHintWord(data.hint);
    };

    const handleRoomUpdated = (room) => {
      setCurrentRoom(room);
    };

    socket.on("round_started", handleRoundStarted);

    socket.on("word_options", handleWordOptions);

    socket.on("word_chosen", handleWordChosen);

    socket.on("guess_result", handleGuessResult);

    socket.on("game_over", handleGameOver);

    socket.on("timer_update", handleTimerUpdate);

    socket.on("hint_update", handleHintUpdate);

    socket.on("room_updated", handleRoomUpdated);

    return () => {
      socket.off("round_started", handleRoundStarted);

      socket.off("word_options", handleWordOptions);

      socket.off("word_chosen", handleWordChosen);

      socket.off("guess_result", handleGuessResult);

      socket.off("game_over", handleGameOver);

      socket.off("timer_update", handleTimerUpdate);

      socket.off("hint_update", handleHintUpdate);

      socket.off("room_updated", handleRoomUpdated);
    };
  }, []);

  const handleStartGame = () => {
    console.log("START BUTTON CLICKED");
    console.log("Socket ID:", socket.id);

    socket.emit("start_game", {
      roomId: roomInfo.roomId,
    });
  };

  if (gameOverData) {
    return (
      <WinnerScreen
        winner={gameOverData.winner}
        leaderboard={gameOverData.leaderboard}
      />
    );
  }

  if (wordOptions.length > 0) {
    return (
      <WordSelector
        words={wordOptions}
        onSelect={(word) =>
          socket.emit("choose_word", {
            roomId: currentRoom.roomId,
            word,
          })
        }
      />
    );
  }

  if (currentRoom.gameState) {
    const drawer = currentRoom.players.find(
      (player) => player.id === currentRoom.gameState.currentDrawerId,
    );

    const isDrawer = socket.id === currentRoom.gameState.currentDrawerId;

    return (
      <div className="game-page">
        <div className="game-header">
          <div className="game-header-card">
            <span className="header-label">Round</span>

            <span className="header-value">
              {currentRoom.gameState.currentRound}
            </span>
          </div>

          <div className="game-header-card game-word-card">
            {currentRoom.gameState.phase === "WORD_SELECTION" && !isDrawer ? (
              <>
                <span className="header-label">Status</span>

                <span className="header-value">
                  {drawer?.name} is selecting a word...
                </span>
              </>
            ) : (
              <>
                <span className="header-label">Word</span>

                <span className="header-value word-display">
                  {isDrawer
                    ? currentRoom.gameState.currentWord
                    : hintWord || hiddenWord}
                </span>
              </>
            )}
          </div>

          <div className="game-header-card timer-card">
            <span className="header-label">Time Left</span>

            <span className="header-value">{timeRemaining}s</span>
          </div>
        </div>

        <div className="game-layout">
          <div className="canvas-section">
            <GameCanvas
              roomId={currentRoom.roomId}
              canDraw={isDrawer}
              drawerId={currentRoom.gameState?.currentDrawerId}
            />
          </div>

          <div className="sidebar-section">
            <div className="chat-section">
              <ChatPanel
                roomId={currentRoom.roomId}
                playerName={
                  currentRoom.players.find((p) => p.id === socket.id)?.name ||
                  ""
                }
                messages={chatMessages}
                setMessages={setChatMessages}
              />
            </div>

            <div className="leaderboard-section">
              <div className="leaderboard-card">
                <h3>Leaderboard</h3>

                <div className="leaderboard-list">
                  {[...currentRoom.players]
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <div key={player.id} className="leaderboard-row">
                        <span className="leaderboard-rank">#{index + 1}</span>

                        <span className="leaderboard-name">{player.name}</span>

                        <span className="leaderboard-score">
                          {player.score}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby-page">
      <div className="lobby-card">
        <div className="lobby-header">
          <h1>Game Lobby</h1>

          <div className="room-code-badge">Room: {roomInfo.roomId}</div>
        </div>

        <div className="settings-grid">
          <div className="setting-card">
            <span>Rounds</span>
            <strong>{roomInfo.settings.rounds}</strong>
          </div>

          <div className="setting-card">
            <span>Draw Time</span>
            <strong>{roomInfo.settings.drawTime}s</strong>
          </div>

          <div className="setting-card">
            <span>Max Players</span>
            <strong>{roomInfo.settings.maxPlayers}</strong>
          </div>

          <div className="setting-card">
            <span>Word Count</span>
            <strong>{roomInfo.settings.wordCount}</strong>
          </div>
        </div>

        <div className="players-card">
          <h3>Players</h3>

          <div className="players-list">
            {currentRoom.players.map((player) => (
              <div key={player.id} className="player-row">
                <span className="player-name">{player.name}</span>

                {player.id === currentRoom.hostId && (
                  <span className="host-badge">Host</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {isHost && (
          <button className="start-game-btn" onClick={handleStartGame}>
            Start Game
          </button>
        )}
      </div>
    </div>
  );
}

export default RoomLobby;
