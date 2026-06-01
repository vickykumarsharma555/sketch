import { useState, useEffect } from "react";
import socket from "../socket/socketClient";

import "./CreateRoomForm.css";

function CreateRoomForm({ setRoomInfo, setIsHost }) {
  const [hostName, setHostName] = useState("");

  const [rounds, setRounds] = useState(3);

  const [drawTime, setDrawTime] = useState(60);

  const [maxPlayers, setMaxPlayers] = useState(8);

  const [wordCount, setWordCount] = useState(3);

  useEffect(() => {
    const handleRoomCreated = (room) => {
      setRoomInfo(room);
      setIsHost(true);
    };

    const handleRoomUpdate = (room) => {
      setRoomInfo(room);
    };

    socket.on("room_created", handleRoomCreated);

    socket.on("room_updated", handleRoomUpdate);

    return () => {
      socket.off("room_created", handleRoomCreated);

      socket.off("room_updated", handleRoomUpdate);
    };
  }, [setRoomInfo, setIsHost]);

  const handleCreateRoom = () => {
    if (!hostName.trim()) {
      alert("Please enter your name");
      return;
    }

    socket.emit("create_room", {
      hostName,

      settings: {
        rounds,
        drawTime,
        maxPlayers,
        wordCount,
      },
    });
  };

  return (
    <div className="create-form">
      <input
        className="create-input"
        placeholder="Enter your name"
        value={hostName}
        onChange={(e) => setHostName(e.target.value)}
      />

      <div className="settings-grid">
        <div className="setting-group">
          <label>Rounds</label>

          <select
            className="create-select"
            value={rounds}
            onChange={(e) => setRounds(Number(e.target.value))}
          >
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
          </select>
        </div>

        <div className="setting-group">
          <label>Draw Time</label>

          <select
            className="create-select"
            value={drawTime}
            onChange={(e) => setDrawTime(Number(e.target.value))}
          >
            <option value="30">30 sec</option>
            <option value="60">60 sec</option>
            <option value="90">90 sec</option>
            <option value="120">120 sec</option>
            <option value="180">180 sec</option>
            <option value="240">240 sec</option>
          </select>
        </div>

        <div className="setting-group">
          <label>Max Players</label>

          <select
            className="create-select"
            value={maxPlayers}
            onChange={(e) => setMaxPlayers(Number(e.target.value))}
          >
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="10">10</option>
            <option value="12">12</option>
            <option value="16">16</option>
            <option value="20">20</option>
          </select>
        </div>

        <div className="setting-group">
          <label>Word Count</label>

          <select
            className="create-select"
            value={wordCount}
            onChange={(e) => setWordCount(Number(e.target.value))}
          >
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
          </select>
        </div>
      </div>

      <button
        className="create-btn"
        onClick={handleCreateRoom}
      >
        Create Room
      </button>
    </div>
  );
}

export default CreateRoomForm;