import { useState, useRef } from "react";
import "./App.css";

const App = () => {
  const [image, setImage] = useState(null);
  const [pieces, setPieces] = useState([]);
  const [shuffledPieces, setShuffledPieces] = useState([]);
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [isSolved, setIsSolved] = useState(false);
  const fileInputRef = useRef(null);

  const GRID_SIZE = 3;
  const PIECE_SIZE = 100;

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        setImage(event.target.result);
        createPuzzlePieces();
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const createPuzzlePieces = () => {
    const newPieces = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        newPieces.push({
          id: row * GRID_SIZE + col,
          correctPosition: row * GRID_SIZE + col,
          backgroundPosition: {
            x: -col * PIECE_SIZE,
            y: -row * PIECE_SIZE,
          },
        });
      }
    }
    setPieces(newPieces);
    const shuffled = [...newPieces].sort(() => Math.random() - 0.5);
    setShuffledPieces(shuffled);
    setIsSolved(false);
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const newShuffled = [...shuffledPieces];
    [newShuffled[draggedIndex], newShuffled[dropIndex]] = [
      newShuffled[dropIndex],
      newShuffled[draggedIndex],
    ];
    console.log(newShuffled);
    setShuffledPieces(newShuffled);
    setDraggedIndex(null);

    checkIfSolved(newShuffled);
  };

  const checkIfSolved = (currentPieces) => {
    const isPuzzleSolved = currentPieces.every(
      (piece, index) => piece.correctPosition === index
    );
    setIsSolved(isPuzzleSolved);
  };

  const handleReset = () => {
    if (pieces.length > 0) {
      const shuffled = [...pieces].sort(() => Math.random() - 0.5);
      setShuffledPieces(shuffled);
      setIsSolved(false);
    }
  };

  return (
    <div className="app-container">
      <h1>🧩 Puzzle Master</h1>

      {!image ? (
        <div className="upload-section">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
          <button
            className="upload-button"
            onClick={() => fileInputRef.current?.click()}
          >
            📷 ატვირთე ფოტო
          </button>
        </div>
      ) : (
        <>
          <div className="controls">
            <button className="reset-button" onClick={handleReset}>
              🔄 გადაათრიე
            </button>
            <button
              className="new-image-button"
              onClick={() => {
                setImage(null);
                setPieces([]);
                setShuffledPieces([]);
                setIsSolved(false);
              }}
            >
              🖼️ ახალი ფოტო
            </button>
          </div>

          {isSolved && (
            <div className="win-message">
              <h2>🎉 გილოცავთ! თქვენ მოიგეთ! 🎉</h2>
              <p>ფაზლი სწორადაა დალაგებული!</p>
            </div>
          )}

          <div className="puzzle-container">
            <div className="grid-container">
              {shuffledPieces.map((piece, index) => (
                <div
                  key={`${piece.id}-${index}`}
                  className={`piece ${
                    draggedIndex === index ? "dragging" : ""
                  }`}
                  style={{
                    backgroundImage: `url(${image})`,
                    backgroundSize: `${GRID_SIZE * PIECE_SIZE}px ${
                      GRID_SIZE * PIECE_SIZE
                    }px`,
                    backgroundPosition: `${piece.backgroundPosition.x}px ${piece.backgroundPosition.y}px`,
                    cursor: "grab",
                  }}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index)}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default App;
