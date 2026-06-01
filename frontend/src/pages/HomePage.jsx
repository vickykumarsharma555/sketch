import { useState } from "react";

import CreateRoomForm from "../components/CreateRoomForm";
import JoinRoomForm from "../components/JoinRoomForm";
import RoomLobby from "../components/RoomLobby";

import "./HomePage.css";

function HomePage() {
  const [roomInfo, setRoomInfo] = useState(null);

  const [isHost, setIsHost] = useState(false);

  if (roomInfo) {
    return (
      <RoomLobby
        roomInfo={roomInfo}
        isHost={isHost}
      />
    );
  }

  return (
    <div className="home-page">
      <div className="home-background-glow"></div>

      <div className="home-container">
        <div className="home-header">
          <h1 className="home-title">SketchSync</h1>

          <p className="home-subtitle">
            Multiplayer Drawing & Guessing Game
          </p>
        </div>

        <div className="home-content">
          <div className="home-card">
            <div className="card-header">
              <h2>Create Room</h2>
              <p>Host a new multiplayer game</p>
            </div>

            <CreateRoomForm
              setRoomInfo={setRoomInfo}
              setIsHost={setIsHost}
            />
          </div>

          <div className="home-divider">
            <span>OR</span>
          </div>

          <div className="home-card">
            <div className="card-header">
              <h2>Join Room</h2>
              <p>Enter an existing room</p>
            </div>

            <JoinRoomForm
              setRoomInfo={setRoomInfo}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;