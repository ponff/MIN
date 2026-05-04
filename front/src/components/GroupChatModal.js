import React, { useState } from 'react';
import { apiCall } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import '../styles/GroupChatModal.css';

const GroupChatModal = ({ users, onClose, onChatCreated }) => {
  const [chatName, setChatName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleMemberToggle = (userId) => {
    setSelectedMembers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateChat = async () => {
    if (!chatName.trim() || selectedMembers.length === 0) {
      alert('Please enter chat name and select at least one member');
      return;
    }

    setLoading(true);
    try {
      const response = await apiCall('POST', '/chats/', {
        chat_type: 'group',
        title: chatName,
        members: selectedMembers,
      });

      onChatCreated(response);
      onClose();
    } catch (error) {
      console.error('Failed to create chat:', error);
      alert('Failed to create chat');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal group-chat-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Create Group Chat</h2>

        <div className="form-group">
          <label>Chat Name</label>
          <input
            type="text"
            value={chatName}
            onChange={(e) => setChatName(e.target.value)}
            placeholder="Enter group chat name..."
            className="input-field"
          />
        </div>

        <div className="form-group">
          <label>Select Members</label>
          <div className="members-list">
            {users
              .filter((u) => u.id !== user?.id)
              .map((u) => (
                <label key={u.id} className="member-item">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(u.id)}
                    onChange={() => handleMemberToggle(u.id)}
                  />
                  <span>{u.username}</span>
                </label>
              ))}
          </div>
        </div>

        <div className="modal-actions">
          <button
            onClick={handleCreateChat}
            disabled={loading}
            className="btn-primary"
          >
            {loading ? 'Creating...' : 'Create Chat'}
          </button>
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default GroupChatModal;
