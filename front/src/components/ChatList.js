import React from 'react';
import '../styles/ChatList.css';

const ChatList = ({ chats, selectedChat, onSelectChat }) => {
  const getTitle = (chat) => {
    if (chat.title) return chat.title;
    const members = chat.members || [];
    return members.map((m) => m.username).join(', ') || 'Chat';
  };

  const getLastMessage = (chat) => {
    if (!chat.last_message) return 'No messages yet';
    return chat.last_message.encrypted_content?.substring(0, 30) || 'File attached';
  };

  return (
    <div className="chat-list">
      {chats.length === 0 ? (
        <div className="no-chats">No chats yet. Create one!</div>
      ) : (
        chats.map((chat) => (
          <div
            key={chat.id}
            className={`chat-item ${selectedChat?.id === chat.id ? 'active' : ''}`}
            onClick={() => onSelectChat(chat)}
          >
            <div className="chat-item-content">
              <h4>{getTitle(chat)}</h4>
              <p>{getLastMessage(chat)}</p>
            </div>
            {chat.unread_count > 0 && (
              <span className="unread-badge">{chat.unread_count}</span>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ChatList;