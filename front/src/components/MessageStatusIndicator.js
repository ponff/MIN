import React from 'react';

const MessageStatusIndicator = ({ status }) => {
  const getStatusSymbol = () => {
    switch (status) {
      case 'sent':
        return '✓'; // Single checkmark
      case 'delivered':
        return '✓✓'; // Double checkmark
      case 'read':
        return '✓✓'; // Double checkmark (different color)
      default:
        return '';
    }
  };

  const getStatusClass = () => {
    switch (status) {
      case 'read':
        return 'status-read';
      case 'delivered':
        return 'status-delivered';
      default:
        return 'status-sent';
    }
  };

  return (
    <span className={`message-status ${getStatusClass()}`}>
      {getStatusSymbol()}
    </span>
  );
};

export default MessageStatusIndicator;
