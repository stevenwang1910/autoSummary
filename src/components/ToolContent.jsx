import React from 'react';

const ToolContent = ({ tool, onToggleFavorite, isFavorite }) => {
  const ToolComponent = tool.component;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.titleSection}>
          <h2 style={styles.title}>{tool.name}</h2>
          <p style={styles.description}>{tool.description}</p>
        </div>
        <button
          onClick={onToggleFavorite}
          style={styles.favoriteButton}
          aria-label={isFavorite ? '取消收藏' : '收藏'}
        >
          {isFavorite ? '⭐' : '☆'}
        </button>
      </div>
      <div style={styles.toolContainer}>
        <ToolComponent />
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
    margin: '0 auto'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '24px',
    paddingBottom: '16px',
    borderBottom: '1px solid'
  },
  titleSection: {
    flex: 1
  },
  title: {
    fontSize: '28px',
    fontWeight: 700,
    margin: '0 0 8px 0'
  },
  description: {
    fontSize: '14px',
    lineHeight: '1.6'
  },
  favoriteButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '32px',
    padding: '0',
    width: '40px',
    height: '40px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  toolContainer: {
    backgroundColor: 'transparent',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    header: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    title: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    description: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    favoriteButton: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    toolContainer: {
      backgroundColor: isDark ? '#2d3748' : '#ffffff',
      boxShadow: isDark ? '0 4px 6px rgba(0, 0, 0, 0.3)' : '0 4px 6px rgba(0, 0, 0, 0.1)'
    }
  };
};

const ThemedToolContent = (props) => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <ToolContent {...props} dynamicStyles={dynamicStyles} />;
};

export default ThemedToolContent;
