import React, { useState, useEffect } from 'react';
import '../styles/SearchBar.css';

const SearchBar = ({ chats, onSearchResults }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const filtered = chats.filter((chat) => {
        const chatTitle = (chat.title || '').toLowerCase();
        const members = chat.members || [];
        const memberNames = members
          .map((m) => (m.username || '').toLowerCase())
          .join(' ');
        return chatTitle.includes(query) || memberNames.includes(query);
      });
      setResults(filtered);
      setShowResults(true);
    } else {
      setResults([]);
      setShowResults(false);
    }
  }, [searchQuery, chats]);

  const handleSelect = (chat) => {
    onSearchResults(chat);
    setSearchQuery('');
    setShowResults(false);
  };

  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery && setShowResults(true)}
          placeholder="🔍 Search chats..."
          className="search-input"
        />
        {searchQuery && (
          <button
            className="search-clear"
            onClick={() => {
              setSearchQuery('');
              setShowResults(false);
            }}
          >
            ✕
          </button>
        )}
      </div>

      {showResults && results.length > 0 && (
        <div className="search-results">
          {results.map((chat) => (
            <div
              key={chat.id}
              className="search-result-item"
              onClick={() => handleSelect(chat)}
            >
              <div className="result-title">
                {chat.title || chat.members?.map((m) => m.username).join(', ') || 'Chat'}
              </div>
              <div className="result-meta">
                {chat.members_count} members
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
