import "./WinnerScreen.css";

function WinnerScreen({
  winner,
  leaderboard,
}) {
  return (
    <div className="winner-page">
      <div className="winner-card">
        <div className="winner-header">
          <div className="trophy-icon">
            🏆
          </div>

          <h1>Game Over</h1>

          <p>
            We have a winner!
          </p>
        </div>

        <div className="winner-highlight">
          <span className="winner-label">
            Champion
          </span>

          <h2 className="winner-name">
            {winner.name}
          </h2>
        </div>

        <div className="leaderboard-card">
          <h3>
            Final Leaderboard
          </h3>

          <div className="leaderboard-list">
            {leaderboard.map(
              (
                player,
                index
              ) => (
                <div
                  key={player.id}
                  className={`leaderboard-row ${
                    index === 0
                      ? "first-place"
                      : ""
                  }`}
                >
                  <div className="player-rank">
                    #{index + 1}
                  </div>

                  <div className="player-name">
                    {player.name}
                  </div>

                  <div className="player-score">
                    {player.score}
                    pts
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WinnerScreen;