import React, { useState } from 'react';
import { v1, v3, v4, v5 } from 'uuid';

const UuidGenerator = () => {
  const [version, setVersion] = useState('v4');
  const [namespace, setNamespace] = useState('6ba7b810-9dad-11d1-80b4-00c04fd430c8'); // DNS namespace
  const [name, setName] = useState('example.com');
  const [count, setCount] = useState(1);
  const [uuids, setUuids] = useState([]);
  const [format, setFormat] = useState('standard');

  const generateUuids = () => {
    const generated = [];
    
    for (let i = 0; i < count; i++) {
      let uuid;
      
      switch (version) {
        case 'v1':
          uuid = v1();
          break;
        case 'v3':
          uuid = v3(name, namespace);
          break;
        case 'v4':
          uuid = v4();
          break;
        case 'v5':
          uuid = v5(name, namespace);
          break;
        default:
          uuid = v4();
      }

      generated.push(formatUuid(uuid, format));
    }

    setUuids(generated);
  };

  const formatUuid = (uuid, formatType) => {
    switch (formatType) {
      case 'standard':
        return uuid;
      case 'uppercase':
        return uuid.toUpperCase();
      case 'lowercase':
        return uuid.toLowerCase();
      case 'no-dashes':
        return uuid.replace(/-/g, '');
      case 'braces':
        return `{${uuid}}`;
      case 'parentheses':
        return `(${uuid})`;
      case 'hyphens-removed':
        return uuid.replace(/-/g, '');
      default:
        return uuid;
    }
  };

  const copyAll = () => {
    navigator.clipboard.writeText(uuids.join('\n'));
    alert('已复制所有UUID到剪贴板');
  };

  const copySingle = (uuid) => {
    navigator.clipboard.writeText(uuid);
    alert('已复制UUID到剪贴板');
  };

  const clearAll = () => {
    setUuids([]);
  };

  // 初始生成
  React.useEffect(() => {
    generateUuids();
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.settingsRow}>
          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>版本</label>
            <select
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              style={styles.select}
            >
              <option value="v1">v1 (时间戳)</option>
              <option value="v3">v3 (命名空间)</option>
              <option value="v4">v4 (随机)</option>
              <option value="v5">v5 (命名空间)</option>
            </select>
          </div>

          {(version === 'v3' || version === 'v5') && (
            <>
              <div style={styles.settingGroup}>
                <label style={styles.settingLabel}>命名空间</label>
                <input
                  type="text"
                  value={namespace}
                  onChange={(e) => setNamespace(e.target.value)}
                  style={styles.input}
                  placeholder="输入UUID命名空间..."
                />
              </div>
              <div style={styles.settingGroup}>
                <label style={styles.settingLabel}>名称</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={styles.input}
                  placeholder="输入名称..."
                />
              </div>
            </>
          )}

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>数量</label>
            <input
              type="number"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value) || 1)}
              style={styles.input}
              min="1"
              max="100"
            />
          </div>

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>格式</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              style={styles.select}
            >
              <option value="standard">标准格式</option>
              <option value="uppercase">大写</option>
              <option value="lowercase">小写</option>
              <option value="no-dashes">无连字符</option>
              <option value="braces">带大括号</option>
              <option value="parentheses">带括号</option>
            </select>
          </div>
        </div>

        <div style={styles.buttonGroup}>
          <button onClick={generateUuids} style={styles.button}>
            生成UUID
          </button>
          <button onClick={copyAll} style={styles.button} disabled={uuids.length === 0}>
            复制所有
          </button>
          <button onClick={clearAll} style={styles.button} disabled={uuids.length === 0}>
            清空
          </button>
        </div>
      </div>

      <div style={styles.outputContainer}>
        {uuids.length > 0 ? (
          <div style={styles.uuidList}>
            {uuids.map((uuid, index) => (
              <div key={index} style={styles.uuidItem}>
                <span style={styles.uuidText}>{uuid}</span>
                <button
                  onClick={() => copySingle(uuid)}
                  style={styles.copyButton}
                  title="复制"
                >
                  📋
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            点击"生成UUID"按钮开始生成
          </div>
        )}
      </div>

      <div style={styles.infoSection}>
        <h3 style={styles.infoTitle}>UUID版本说明</h3>
        <div style={styles.infoGrid}>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>v1</h4>
            <p style={styles.infoCardDescription}>基于时间戳和MAC地址生成，保证唯一性但可能暴露设备信息</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>v3</h4>
            <p style={styles.infoCardDescription}>基于命名空间和名称的MD5哈希，可重复性和唯一性</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>v4</h4>
            <p style={styles.infoCardDescription}>完全随机生成，最常用的版本</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>v5</h4>
            <p style={styles.infoCardDescription}>基于命名空间和名称的SHA-1哈希，比v3更安全</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%'
  },
  toolbar: {
    marginBottom: '20px'
  },
  settingsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '16px'
  },
  settingGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  settingLabel: {
    fontSize: '13px',
    fontWeight: 500
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px'
  },
  input: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  buttonGroup: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  button: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  },
  outputContainer: {
    marginBottom: '20px'
  },
  uuidList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  uuidItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    fontSize: '14px',
    wordBreak: 'break-all'
  },
  uuidText: {
    flex: 1
  },
  copyButton: {
    width: '36px',
    height: '36px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.2s ease'
  },
  emptyState: {
    padding: '32px',
    borderRadius: '8px',
    border: '1px dashed',
    textAlign: 'center',
    color: '#718096'
  },
  infoSection: {
    marginBottom: '20px'
  },
  infoTitle: {
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '16px'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px'
  },
  infoCard: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid'
  },
  infoCardTitle: {
    fontSize: '14px',
    fontWeight: 600,
    marginBottom: '8px'
  },
  infoCardDescription: {
    fontSize: '13px',
    lineHeight: '1.5'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    select: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    input: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    button: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    uuidItem: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    copyButton: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    emptyState: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#a0aec0' : '#718096'
    },
    infoCard: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    infoCardDescription: {
      color: isDark ? '#a0aec0' : '#718096'
    }
  };
};

const ThemedUuidGenerator = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <UuidGenerator {...dynamicStyles} />;
};

export default ThemedUuidGenerator;
