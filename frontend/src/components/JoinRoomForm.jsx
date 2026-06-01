import { useEffect, useState } from "react";
import socket from "../socket/socketClient";

import "./JoinRoomForm.css";

function JoinRoomForm({ setRoomInfo }) {
  const [playerName, setPlayerName] = useState("");

  const [roomId, setRoomId] = useState("");

  const [message, setMessage] = useState("");

  useEffect(() => {
    const handleRoomUpdate = (room) => {
      setRoomInfo(room);
    };

    socket.on("room_updated", handleRoomUpdate);

    return () => {
      socket.off("room_updated", handleRoomUpdate);
    };
  }, [setRoomInfo]);

  useEffect(() => {
    const handleJoinError = (data) => {
      setMessage(data.message);
    };

    socket.on("join_error", handleJoinError);

    return () => {
      socket.off("join_error", handleJoinError);
    };
  }, []);

  const handleJoinRoom = () => {
    if (!playerName.trim()) {
      alert("Please enter your name");
      return;
    }

    if (!roomId.trim()) {
      alert("Please enter room code");
      return;
    }

    socket.emit("join_room", {
      playerName,
      roomId,
    });
  };

  return (
    <div className="join-form">
      <input
        className="join-input"
        placeholder="Enter your name"
        value={playerName}
        onChange={(e) => setPlayerName(e.target.value)}
      />

      <input
        className="join-input"
        placeholder="Enter room code"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
      />

      <button
        className="join-btn"
        onClick={handleJoinRoom}
      >
        Join Room
      </button>

      {message && (
        <p className="join-error">
          {message}
        </p>
      )}
    </div>
  );
}

export default JoinRoomForm;