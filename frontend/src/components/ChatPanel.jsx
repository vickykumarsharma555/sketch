import { useState, useEffect, useRef } from "react";
import socket from "../socket/socketClient";

import "./ChatPanel.css";

function ChatPanel({
  roomId,
  playerName,
  messages,
  setMessages,
}) {
  const [text, setText] = useState("");

  const chatRef = useRef(null);

  useEffect(() => {
    console.log("CHAT PANEL MOUNTED");

    const handleChat = (message) => {
      setMessages((prev) => [...prev, message]);
    };

    const handleCorrect = (data) => {
      setMessages((prev) => [
        ...prev,
        {
          text: `${data.playerName} guessed correctly!`,
        },
      ]);
    };

    socket.on("chat_message", handleChat);

    socket.on("guess_result", handleCorrect);

    return () => {
      console.log("CHAT PANEL UNMOUNTED");

      socket.off("chat_message", handleChat);

      socket.off("guess_result", handleCorrect);
    };
  }, []);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop =
        chatRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!text.trim()) {
      return;
    }

    socket.emit("guess", {
      roomId,
      playerName,
      text,
    });

    setText("");
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <h3>Chat</h3>
      </div>

      <div
        ref={chatRef}
        className="chat-messages"
      >
        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${
              message.playerName
                ? ""
                : "system-message"
            }`}
          >
            {message.playerName && (
              <span className="message-author">
                {message.playerName}
              </span>
            )}

            <span className="message-text">
              {message.playerName
                ? `: ${message.text}`
                : message.text}
            </span>
          </div>
        ))}
      </div>

      <div className="chat-input-row">
        <input
          className="chat-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSend();
            }
          }}
          placeholder="Type your guess..."
        />

        <button
          className="chat-send-btn"
          onClick={handleSend}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default ChatPanel;