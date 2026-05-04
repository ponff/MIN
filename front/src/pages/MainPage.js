import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ChatList from '../components/ChatList';
import ChatWindow from '../components/ChatWindow';
import CallWindow from '../components/CallWindow';
import UserProfile from '../components/UserProfile';
import GroupChatModal from '../components/GroupChatModal';
import SearchBar from '../components/SearchBar';
import { apiCall } from '../utils/api';
import '../styles/Main.css';

const MainPage = () => {
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [users, setUsers] = useState([]);
  const [showCreateChatModal, setShowCreateChatModal] = useState(false);
  const [showGroupChatModal, setShowGroupChatModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeCall, setActiveCall] = useState(null);
  const [showUserProfile, setShowUserProfile] = useState(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    loadChats();
    loadUsers();
  }, []);

  const loadChats = useCallback(async () => {
    try {
      const response = await apiCall('GET', '/chats/');
      setChats(response);
      if (!selectedChat && response.length > 0) {
        setSelectedChat(response[0]);
      }
      setLoading(false);
    } catch (error) {
      console.error('Failed to load chats:', error);
      setLoading(false);
    }
  }, [selectedChat]);

  const loadUsers = useCallback(async () => {
    try {
      const response = await apiCall('GET', '/users/');
      setUsers(response);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  }, []);

  const handleCreateChat = async () => {
    if (!selectedUserId) return;
    try {
      const response = await apiCall('POST', '/chats/create_private_chat/', {
        user_id: parseInt(selectedUserId),
      });
      setChats([...chats, response]);
      setSelectedChat(response);
      setShowCreateChatModal(false);
      setSelectedUserId('');
    } catch (error) {
      console.error('Failed to create chat:', error);
    }
  };

  const handleCreateGroupChat = async (newChat) => {
    setChats([...chats, newChat]);
    setSelectedChat(newChat);
  };

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  if (loading) {
    return <div className="main-container">Loading...</div>;
  }

  return (
    <div className="main-container">
      <div className="header">
        <h1>Chats</h1>
        <div className="header-actions">
          <button
            className="create-chat-btn"
            onClick={() => setShowCreateChatModal(!showCreateChatModal)}
          >
            + Private Chat
          </button>
          <button
            className="create-chat-btn"
            onClick={() => setShowGroupChatModal(true)}
          >
            + Group Chat
          </button>
          <span className="user-name">{user?.username}</span>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {showCreateChatModal && (
        <div className="modal-overlay" onClick={() => setShowCreateChatModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Create Private Chat</h2>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">Select user...</option>
              {users
                .filter((u) => u.id !== user?.id)
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
            </select>
            <button onClick={handleCreateChat}>Create Chat</button>
            <button onClick={() => setShowCreateChatModal(false)}>Cancel</button>
          </div>
        </div>
      )}

      {showGroupChatModal && (
        <GroupChatModal
          users={users}
          onClose={() => setShowGroupChatModal(false)}
          onChatCreated={handleCreateGroupChat}
        />
      )}

      {showUserProfile && (
        <UserProfile
          userId={showUserProfile}
          onClose={() => setShowUserProfile(null)}
          isOwn={showUserProfile === user?.id}
        />
      )}

      <div className="main-content">
        <div className="chat-list-section">
          <SearchBar chats={chats} onSearchResults={setSelectedChat} />
          <ChatList chats={chats} selectedChat={selectedChat} onSelectChat={setSelectedChat} />
        </div>
        {selectedChat && (
          <ChatWindow
            chat={selectedChat}
            onChatUpdate={loadChats}
            onInitiateCall={setActiveCall}
            onOpenProfile={setShowUserProfile}
          />
        )}
      </div>

      {activeCall && (
        <CallWindow
          chat={selectedChat}
          callData={activeCall}
          onEndCall={() => setActiveCall(null)}
        />
      )}
    </div>
  );
};

export default MainPage;
