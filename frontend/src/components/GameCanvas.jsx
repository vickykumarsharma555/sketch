import { useEffect, useRef, useState } from "react";
import socket from "../socket/socketClient";

import "./GameCanvas.css";

function GameCanvas({ roomId, canDraw ,drawerId,}) {
  const canvasRef = useRef(null);

  const isDrawing = useRef(false);

  const lastPoint = useRef(null);

  const [color, setColor] = useState("#000000");

  const [size, setSize] = useState(4);

  const [strokes, setStrokes] = useState([]);

  const drawLine = (startX, startY, endX, endY, color, size) => {
    const canvas = canvasRef.current;

    const context = canvas.getContext("2d");

    context.strokeStyle = color;

    context.lineWidth = size * 2;

    context.lineCap = "round";

    context.beginPath();

    context.moveTo(startX, startY);

    context.lineTo(endX, endY);

    context.stroke();
  };

  const redrawCanvas = (strokeList) => {
    const canvas = canvasRef.current;

    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);

    strokeList.forEach((stroke) => {
      drawLine(
        stroke.startX,
        stroke.startY,
        stroke.endX,
        stroke.endY,
        stroke.color,
        stroke.size
      );
    });
  };

  const handleMouseDown = (event) => {
    if (!canDraw) {
      return;
    }

    isDrawing.current = true;

    const rect = canvasRef.current.getBoundingClientRect();

    lastPoint.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  };

  const handleMouseUp = () => {
    isDrawing.current = false;

    lastPoint.current = null;
  };

  const handleMouseMove = (event) => {
    if (!isDrawing.current) {
      return;
    }

    if (!canDraw) {
      return;
    }

    const rect = canvasRef.current.getBoundingClientRect();

    const x = event.clientX - rect.left;

    const y = event.clientY - rect.top;

    if (!lastPoint.current) {
      return;
    }

    const stroke = {
      startX: lastPoint.current.x,
      startY: lastPoint.current.y,
      endX: x,
      endY: y,
      color,
      size,
    };

    setStrokes((prev) => [...prev, stroke]);

    drawLine(
      stroke.startX,
      stroke.startY,
      stroke.endX,
      stroke.endY,
      color,
      size
    );

    socket.emit("draw_move", {
      roomId,
      ...stroke,
    });

    lastPoint.current = {
      x,
      y,
    };
  };

  useEffect(() => {
    const handleDrawData = (data) => {
      setStrokes((prev) => [...prev, data]);

      drawLine(
        data.startX,
        data.startY,
        data.endX,
        data.endY,
        data.color,
        data.size
      );
    };

    const handleUndoCanvas = () => {
      setStrokes((prev) => {
        const updated = prev.slice(0, -1);

        redrawCanvas(updated);

        return updated;
      });
    };

    const handleClearCanvas = () => {
      setStrokes([]);

      const canvas = canvasRef.current;

      const context = canvas.getContext("2d");

      context.clearRect(0, 0, canvas.width, canvas.height);
    };

    socket.on("draw_data", handleDrawData);

    socket.on("undo_canvas", handleUndoCanvas);

    socket.on("clear_canvas", handleClearCanvas);

    return () => {
      socket.off("draw_data", handleDrawData);

      socket.off("undo_canvas", handleUndoCanvas);

      socket.off("clear_canvas", handleClearCanvas);
    };
  }, []);

  useEffect(() => {
    setStrokes([]);

    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);
   }, [drawerId]);

  const handleUndo = () => {
    if (!canDraw) {
      return;
    }

    const updated = strokes.slice(0, -1);

    setStrokes(updated);

    redrawCanvas(updated);

    socket.emit("undo_canvas", { roomId });
  };

  const handleClear = () => {
    if (!canDraw) {
      return;
    }

    setStrokes([]);

    const canvas = canvasRef.current;

    const context = canvas.getContext("2d");

    context.clearRect(0, 0, canvas.width, canvas.height);

    socket.emit("clear_canvas", { roomId });
  };

  return (
    <div className="canvas-panel">
      <div className="canvas-toolbar">
        <div className="tool-group">
          <label className="tool-label">Color</label>

          <input
            className="color-picker"
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
          />
        </div>

        <div className="tool-group brush-group">
          <label className="tool-label">
            Brush: {size}
          </label>

          <input
            className="brush-slider"
            type="range"
            min="1"
            max="20"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
        </div>

        <button
          className="tool-btn"
          onClick={handleUndo}
        >
          Undo
        </button>

        <button
          className="tool-btn danger-btn"
          onClick={handleClear}
        >
          Clear
        </button>
      </div>

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={800}
          height={500}
          className="game-canvas"
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onMouseMove={handleMouseMove}
        />
      </div>
    </div>
  );
}

export default GameCanvas;