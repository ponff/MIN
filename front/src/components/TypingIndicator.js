import React from 'react';
import '../styles/TypingIndicator.css';

const TypingIndicator = ({ username }) => {
  return (
    <div className="typing-indicator">
      <span className="typing-user">{username} is typing</span>
      <span className="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </span>
    </div>
  );
};

export default TypingIndicator;
