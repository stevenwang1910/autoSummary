import React from 'react';

const Header = ({ theme, setTheme, searchQuery, setSearchQuery }) => {
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  return (
    <header style={styles.header}>
      <div className="container" style={styles.container}>
        <h1 style={styles.title}>程序员工具集合</h1>
        <div style={styles.rightSection}>
          <div style={styles.searchContainer}>
            <input
              type="text"
              placeholder="搜索工具..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button
            onClick={toggleTheme}
            style={styles.themeButton}
            aria-label="切换主题"
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </div>
      </div>
    </header>
  );
};

const styles = {
  header: {
    padding: '16px 0',
    borderBottom: '1px solid',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    position: 'sticky',
    top: 0,
    zIndex: 1000
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    fontSize: '24px',
    fontWeight: 700,
    margin: 0
  },
  rightSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  searchContainer: {
    position: 'relative',
    minWidth: '250px'
  },
  searchInput: {
    width: '100%',
    padding: '8px 12px 8px 36px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  themeButton: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    cursor: 'pointer',
    fontSize: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.3s ease'
  }
};

// 主题样式
const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    header: {
      backgroundColor: isDark ? '#2d3748' : '#ffffff',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    title: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    searchInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    themeButton: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

// 使用高阶组件包装以支持主题样式
const ThemedHeader = (props) => {
  const dynamicStyles = getDynamicStyles(props.theme);
  return <Header {...props} dynamicStyles={dynamicStyles} />;
};

export default ThemedHeader;
