import React, { useState, useEffect, useRef, useCallback } from 'react';
import { apiCall, apiCallFormData, getToken } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import MessageStatusIndicator from './MessageStatusIndicator';
import TypingIndicator from './TypingIndicator';
import '../styles/ChatWindow.css';

const ChatWindow = ({ chat, onChatUpdate, onInitiateCall = null, onOpenProfile = null }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [file, setFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [showManageMembers, setShowManageMembers] = useState(false);
  const messagesEndRef = useRef(null);
  const wsRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const { user } = useAuth();

  useEffect(() => {
    if (chat) {
      loadMessages();
      connectWebSocket();
    }
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [chat]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connectWebSocket = () => {
    if (wsRef.current) {
      wsRef.current.close();
    }
    const token = getToken();
    const wsUrl = `ws://localhost/ws/chat/${chat.id}/?token=${token}`;
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected');
    };

    wsRef.current.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'new_message') {
        setMessages(prev => [...prev, data.message]);
        if (onChatUpdate) onChatUpdate();
      } else if (data.type === 'typing') {
        if (data.is_typing && data.user_id !== user?.id) {
          setTypingUsers(prev => new Set([...prev, data.user_id]));
        } else {
          setTypingUsers(prev => {
            const newSet = new Set(prev);
            newSet.delete(data.user_id);
            return newSet;
          });
        }
      }
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket closed');
    };

    wsRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  };

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiCall('GET', `/messages/?chat=${chat.id}`);
      const messageArray = Array.isArray(response) ? response : response.results || [];
      setMessages(messageArray.reverse());
      setLoading(false);
    } catch (error) {
      console.error('Failed to load messages:', error);
      setLoading(false);
    }
  }, [chat]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleMessageChange = (e) => {
    setNewMessage(e.target.value);

    // Отправляем индикатор печати
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        is_typing: true,
      }));

      // Очищаем предыдущий таймаут
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Устанавливаем таймаут для отправки индикатора "не печатает"
      typingTimeoutRef.current = setTimeout(() => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
          wsRef.current.send(JSON.stringify({
            type: 'typing',
            is_typing: false,
          }));
        }
      }, 1500);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() && !file) return;

    // Отправляем "не печатает"
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
        is_typing: false,
      }));
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: 'new_message',
        encrypted_content: newMessage,
        encryption_nonce: '',
      }));
      setNewMessage('');
      setFile(null);
    } else {
      // Fallback to API if WS not connected
      try {
        const messageData = {
          chat: chat.id,
          encrypted_content: newMessage,
          encryption_nonce: '',
        };

        const response = await apiCall('POST', '/messages/', messageData);
        
        if (file) {
          const formData = new FormData();
          formData.append('message', response.id);
          formData.append('file', file);
          await apiCallFormData('POST', '/attachments/', formData);
        }

        // Отметить сообщение как прочитанное
        await apiCall('POST', `/messages/${response.id}/mark_as_read/`, {});

        setMessages([...messages, response]);
        setNewMessage('');
        setFile(null);
        if (onChatUpdate) onChatUpdate();
      } catch (error) {
        console.error('Failed to send message:', error);
      }
    }
  };

  const handleEditMessage = async (messageId, newText) => {
    try {
      await apiCall('PATCH', `/messages/${messageId}/`, {
        encrypted_content: newText,
      });
      setMessages(
        messages.map((m) =>
          m.id === messageId ? { ...m, encrypted_content: newText, is_edited: true } : m
        )
      );
      setEditingId(null);
      setEditContent('');
    } catch (error) {
      console.error('Failed to edit message:', error);
    }
  };

  const handleDeleteMessage = async (messageId) => {
    if (window.confirm('Delete this message?')) {
      try {
        await apiCall('DELETE', `/messages/${messageId}/`, null);
        setMessages(messages.filter((m) => m.id !== messageId));
        if (onChatUpdate) onChatUpdate();
      } catch (error) {
        console.error('Failed to delete message:', error);
      }
    }
  };

  const handleCallClick = async (callType) => {
    try {
      const response = await apiCall('POST', '/calls/initiate_call/', {
        chat_id: chat.id,
        call_type: callType,
      });
      if (onInitiateCall) {
        onInitiateCall(response);
      }
    } catch (error) {
      console.error('Failed to initiate call:', error);
      alert('Failed to initiate call');
    }
  };

  const handleAddMember = async (userId) => {
    try {
      await apiCall('POST', `/chats/${chat.id}/add_member/`, {
        user_id: userId,
      });
      onChatUpdate?.();
      setShowManageMembers(false);
    } catch (error) {
      console.error('Failed to add member:', error);
      alert('Failed to add member');
    }
  };

  const handleRemoveMember = async (userId) => {
    if (window.confirm('Remove this member from the chat?')) {
      try {
        await apiCall('POST', `/chats/${chat.id}/remove_member/`, {
          user_id: userId,
        });
        onChatUpdate?.();
      } catch (error) {
        console.error('Failed to remove member:', error);
        alert('Failed to remove member');
      }
    }
  };

  if (!chat) {
    return <div className="chat-window-empty">Select a chat to start messaging</div>;
  }

  const getTitle = () => {
    if (chat.title) return chat.title;
    const members = chat.members || [];
    return members.filter((m) => m.id !== user?.id).map((m) => m.username).join(', ') || 'Chat';
  };

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-left">
          <h3>{getTitle()}</h3>
          {chat.chat_type === 'group' && (
            <p className="chat-members-count">{chat.members_count} members</p>
          )}
        </div>
        <div className="chat-actions">
          <button
            onClick={() => setShowManageMembers(!showManageMembers)}
            title="Manage members"
            className={chat.chat_type === 'group' ? '' : 'hidden'}
          >
            👥
          </button>
          <button onClick={() => handleCallClick('audio')} title="Audio call">
            ☎️
          </button>
          <button onClick={() => handleCallClick('video')} title="Video call">
            📹
          </button>
        </div>
      </div>

      {showManageMembers && chat.chat_type === 'group' && (
        <div className="manage-members-panel">
          <div className="panel-header">
            <h4>Manage Members</h4>
            <button onClick={() => setShowManageMembers(false)}>✕</button>
          </div>
          <div className="members-section">
            <h5>Current Members</h5>
            <div className="current-members">
              {chat.members?.map((member) => (
                <div key={member.id} className="member-item">
                  <span>{member.username}</span>
                  {member.id !== user?.id && (
                    <button
                      onClick={() => handleRemoveMember(member.id)}
                      className="remove-btn"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="messages">
        {loading ? (
          <div>Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="no-messages">No messages yet. Start typing!</div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender?.id === user?.id ? 'own' : 'other'}`}>
              <div className="message-header">
                <button
                  className="username-btn"
                  onClick={() => onOpenProfile?.(msg.sender?.id)}
                >
                  {msg.sender?.username || 'Unknown'}
                </button>
                {msg.is_edited && <span className="edited-tag">(edited)</span>}
              </div>
              {editingId === msg.id ? (
                <div className="edit-form">
                  <input
                    type="text"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    autoFocus
                  />
                  <button onClick={() => handleEditMessage(msg.id, editContent)}>Save</button>
                  <button onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <p>{msg.encrypted_content}</p>
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="attachments">
                      {msg.attachments.map((att) => (
                        <a
                          key={att.id}
                          href={att.file_url || att.file}
                          download
                          className="attachment-link"
                        >
                          📎 {att.file_name || 'File'} ({Math.round(att.file_size / 1024)} KB)
                        </a>
                      ))}
                    </div>
                  )}
                  {msg.sender.id === user?.id && (
                    <div className="message-footer">
                      <MessageStatusIndicator status={msg.status || 'sent'} />
                      <div className="message-actions">
                        <button
                          onClick={() => {
                            setEditingId(msg.id);
                            setEditContent(msg.encrypted_content);
                          }}
                          className="edit-btn"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="delete-btn"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
              <span className="message-time">
                {new Date(msg.created_at).toLocaleTimeString()}
              </span>
            </div>
          ))
        )}

        {typingUsers.size > 0 && (
          <TypingIndicator username={`${typingUsers.size} user${typingUsers.size > 1 ? 's' : ''}`} />
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-form">
        <div className="form-inputs">
          <input
            type="text"
            value={newMessage}
            onChange={handleMessageChange}
            placeholder="Type a message..."
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            id="file-input"
          />
          {file && <span className="file-name">📎 {file.name}</span>}
        </div>
        <button type="submit">Send</button>
      </form>
    </div>
  );
};

export default ChatWindow;
