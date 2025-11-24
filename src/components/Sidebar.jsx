import React, { useState } from 'react';
import { tools } from '../data/tools';

const Sidebar = ({ tools: filteredTools, currentToolId, onToolSelect, recentTools, favorites, onToggleFavorite }) => {
  const [expandedCategories, setExpandedCategories] = useState(new Set());

  const categories = [...new Set(tools.map(tool => tool.category))];

  const toggleCategory = (category) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getToolById = (toolId) => {
    return tools.find(tool => tool.id === toolId);
  };

  const recentToolItems = recentTools.map(toolId => getToolById(toolId)).filter(Boolean);
  const favoriteToolItems = favorites.map(toolId => getToolById(toolId)).filter(Boolean);

  return (
    <aside style={styles.sidebar}>
      <div style={styles.sidebarContent}>
        {/* 最近使用 */}
        {recentToolItems.length > 0 && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>最近使用</h3>
            <div style={styles.toolList}>
              {recentToolItems.map(tool => (
                <div
                  key={tool.id}
                  style={{ ...styles.toolItem, ...(currentToolId === tool.id ? styles.activeTool : {}) }}
                  onClick={() => onToolSelect(tool.id)}
                >
                  <span style={styles.toolName}>{tool.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(tool.id);
                    }}
                    style={styles.favoriteButton}
                    aria-label={favorites.includes(tool.id) ? '取消收藏' : '收藏'}
                  >
                    {favorites.includes(tool.id) ? '⭐' : '☆'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 收藏 */}
        {favoriteToolItems.length > 0 && (
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>收藏</h3>
            <div style={styles.toolList}>
              {favoriteToolItems.map(tool => (
                <div
                  key={tool.id}
                  style={{ ...styles.toolItem, ...(currentToolId === tool.id ? styles.activeTool : {}) }}
                  onClick={() => onToolSelect(tool.id)}
                >
                  <span style={styles.toolName}>{tool.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(tool.id);
                    }}
                    style={styles.favoriteButton}
                    aria-label={favorites.includes(tool.id) ? '取消收藏' : '收藏'}
                  >
                    {favorites.includes(tool.id) ? '⭐' : '☆'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 分类导航 */}
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>工具分类</h3>
          {categories.map(category => {
            const categoryTools = filteredTools.filter(tool => tool.category === category);
            if (categoryTools.length === 0) return null;

            return (
              <div key={category} style={styles.category}>
                <div
                  style={styles.categoryHeader}
                  onClick={() => toggleCategory(category)}
                >
                  <span style={styles.categoryName}>{category}</span>
                  <span style={styles.categoryToggle}>
                    {expandedCategories.has(category) ? '▼' : '▶'}
                  </span>
                </div>
                {expandedCategories.has(category) && (
                  <div style={styles.toolList}>
                    {categoryTools.map(tool => (
                      <div
                        key={tool.id}
                        style={{ ...styles.toolItem, ...(currentToolId === tool.id ? styles.activeTool : {}) }}
                        onClick={() => onToolSelect(tool.id)}
                      >
                        <span style={styles.toolName}>{tool.name}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(tool.id);
                          }}
                          style={styles.favoriteButton}
                          aria-label={favorites.includes(tool.id) ? '取消收藏' : '收藏'}
                        >
                          {favorites.includes(tool.id) ? '⭐' : '☆'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

const styles = {
  sidebar: {
    width: '280px',
    borderRight: '1px solid',
    overflowY: 'auto',
    transition: 'width 0.3s ease'
  },
  sidebarContent: {
    padding: '16px'
  },
  section: {
    marginBottom: '24px'
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: 600,
    marginBottom: '12px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  category: {
    marginBottom: '12px'
  },
  categoryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '4px'
  },
  categoryName: {
    fontSize: '14px',
    fontWeight: 500
  },
  categoryToggle: {
    fontSize: '12px',
    fontWeight: 400
  },
  toolList: {
    paddingLeft: '8px'
  },
  toolItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    marginBottom: '4px',
    fontSize: '13px',
    transition: 'all 0.2s ease'
  },
  activeTool: {
    fontWeight: 600
  },
  toolName: {
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  },
  favoriteButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '0',
    width: '20px',
    height: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    sidebar: {
      backgroundColor: isDark ? '#2d3748' : '#ffffff',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    sectionTitle: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    categoryHeader: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    categoryToggle: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    toolItem: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    activeTool: {
      backgroundColor: isDark ? '#4299e1' : '#bee3f8',
      color: isDark ? '#ffffff' : '#2b6cb0'
    },
    favoriteButton: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

const ThemedSidebar = (props) => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <Sidebar {...props} dynamicStyles={dynamicStyles} />;
};

export default ThemedSidebar;
