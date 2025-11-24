import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ToolContent from './components/ToolContent';
import { tools } from './data/tools';

function App() {
  const [currentToolId, setCurrentToolId] = useState('code-formatter');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentTools, setRecentTools] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    document.body.className = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const savedRecent = localStorage.getItem('recentTools');
    if (savedRecent) {
      setRecentTools(JSON.parse(savedRecent));
    }

    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  const handleToolSelect = (toolId) => {
    setCurrentToolId(toolId);
    updateRecentTools(toolId);
  };

  const updateRecentTools = (toolId) => {
    const updatedRecent = [toolId, ...recentTools.filter(id => id !== toolId)].slice(0, 10);
    setRecentTools(updatedRecent);
    localStorage.setItem('recentTools', JSON.stringify(updatedRecent));
  };

  const toggleFavorite = (toolId) => {
    const updatedFavorites = favorites.includes(toolId)
      ? favorites.filter(id => id !== toolId)
      : [...favorites, toolId];
    setFavorites(updatedFavorites);
    localStorage.setItem('favorites', JSON.stringify(updatedFavorites));
  };

  const filteredTools = tools.filter(tool => 
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const currentTool = tools.find(tool => tool.id === currentToolId);

  return (
    <div className="app">
      <Header 
        theme={theme}
        setTheme={setTheme}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar 
          tools={filteredTools}
          currentToolId={currentToolId}
          onToolSelect={handleToolSelect}
          recentTools={recentTools}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
        <main style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
          {currentTool && (
            <ToolContent 
              tool={currentTool}
              onToggleFavorite={() => toggleFavorite(currentToolId)}
              isFavorite={favorites.includes(currentToolId)}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
