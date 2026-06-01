import "./WordSelector.css";

function WordSelector({
  words,
  onSelect,
}) {
  return (
    <div className="word-selector-page">
      <div className="word-selector-card">
        <div className="word-selector-header">
          <h1>Choose A Word</h1>

          <p>
            Select a word before the timer starts
          </p>
        </div>

        <div className="word-options">
          {words.map((word) => (
            <button
              key={word}
              className="word-option-btn"
              onClick={() =>
                onSelect(word)
              }
            >
              {word}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WordSelector;