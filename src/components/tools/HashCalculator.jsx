import React, { useState } from 'react';

const HashCalculator = () => {
  const [input, setInput] = useState('');
  const [algorithm, setAlgorithm] = useState('SHA-256');
  const [result, setResult] = useState('');
  const [isFile, setIsFile] = useState(false);
  const [file, setFile] = useState(null);
  const [encoding, setEncoding] = useState('hex');

  // 浏览器crypto.subtle.digest支持的算法
  const algorithms = [
    { name: 'SHA-1', value: 'sha1' },
    { name: 'SHA-256', value: 'sha256' },
    { name: 'SHA-512', value: 'sha512' },
    { name: 'SHA-224', value: 'sha224' },
    { name: 'SHA-384', value: 'sha384' }
  ];

  const encodings = ['hex', 'base64', 'utf8', 'binary'];

  const calculateHash = async () => {
    if (isFile) {
      if (!file) {
        alert('请选择一个文件');
        return;
      }
      await calculateFileHash();
    } else {
      if (!input.trim()) {
        alert('请输入要计算哈希的值');
        return;
      }
      await calculateTextHash();
    }
  };

  const calculateTextHash = async () => {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      const hashBuffer = await crypto.subtle.digest(algorithm, data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      let hashResult = '';
      
      switch (encoding) {
        case 'hex':
          hashResult = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
          break;
        case 'base64':
          hashResult = btoa(String.fromCharCode(...hashArray));
          break;
        case 'utf8':
          hashResult = new TextDecoder().decode(hashBuffer);
          break;
        case 'binary':
          hashResult = String.fromCharCode(...hashArray);
          break;
        default:
          hashResult = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
      }
      
      setResult(hashResult);
    } catch (error) {
      alert('计算哈希时出错: ' + error.message);
    }
  };

  const calculateFileHash = async () => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest(algorithm, arrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      let hashResult = '';
      
      switch (encoding) {
        case 'hex':
          hashResult = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
          break;
        case 'base64':
          hashResult = btoa(String.fromCharCode(...hashArray));
          break;
        case 'utf8':
          hashResult = new TextDecoder().decode(hashBuffer);
          break;
        case 'binary':
          hashResult = String.fromCharCode(...hashArray);
          break;
        default:
          hashResult = hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
      }
      
      setResult(hashResult);
    } catch (error) {
      alert('计算文件哈希时出错: ' + error.message);
    }
  };

  const copyResult = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      alert('已复制哈希结果到剪贴板');
    }
  };

  const clearAll = () => {
    setInput('');
    setResult('');
    setFile(null);
    setIsFile(false);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setInput(selectedFile.name);
    }
  };

  // 自动计算哈希
  React.useEffect(() => {
    if ((!isFile && input.trim()) || (isFile && file)) {
      calculateHash();
    }
  }, [input, algorithm, encoding, isFile, file]);

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.settingsRow}>
          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>输入类型</label>
            <div style={styles.radioGroup}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  value="text"
                  checked={!isFile}
                  onChange={() => setIsFile(false)}
                  style={styles.radioInput}
                />
                文本
              </label>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  value="file"
                  checked={isFile}
                  onChange={() => setIsFile(true)}
                  style={styles.radioInput}
                />
                文件
              </label>
            </div>
          </div>

          {!isFile ? (
            <div style={styles.settingGroup}>
              <label style={styles.settingLabel}>输入文本</label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                style={styles.textarea}
                placeholder="输入要计算哈希的文本..."
                rows={4}
              />
            </div>
          ) : (
            <div style={styles.settingGroup}>
              <label style={styles.settingLabel}>选择文件</label>
              <div style={styles.fileInputContainer}>
                <input
                  type="file"
                  onChange={handleFileChange}
                  style={styles.fileInput}
                />
                <label style={styles.fileInputLabel}>
                  {file ? file.name : '点击选择文件'}
                </label>
              </div>
            </div>
          )}

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>算法</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              style={styles.select}
            >
              {algorithms.map((alg) => (
                <option key={alg.value} value={alg.name}>
                  {alg.name}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>编码</label>
            <select
              value={encoding}
              onChange={(e) => setEncoding(e.target.value)}
              style={styles.select}
            >
              {encodings.map((enc) => (
                <option key={enc} value={enc}>
                  {enc.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={styles.buttonGroup}>
          <button onClick={calculateHash} style={styles.button}>
            计算哈希
          </button>
          <button onClick={copyResult} style={styles.button} disabled={!result}>
            复制结果
          </button>
          <button onClick={clearAll} style={styles.button}>
            清空
          </button>
        </div>
      </div>

      {result && (
        <div style={styles.resultContainer}>
          <div style={styles.resultHeader}>
            <h3 style={styles.resultTitle}>哈希结果</h3>
            <span style={styles.resultAlgorithm}>{algorithm.toUpperCase()}</span>
          </div>
          <div style={styles.resultContent}>
            <pre style={styles.resultText}>{result}</pre>
          </div>
        </div>
      )}

      <div style={styles.infoSection}>
        <h3 style={styles.infoTitle}>哈希算法说明</h3>
        <div style={styles.infoGrid}>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>MD5</h4>
            <p style={styles.infoCardDescription}>128位哈希值，速度快但安全性较低，不适合加密</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>SHA-1</h4>
            <p style={styles.infoCardDescription}>160位哈希值，已被证实存在碰撞漏洞，不建议使用</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>SHA-256</h4>
            <p style={styles.infoCardDescription}>256位哈希值，安全性高，广泛用于加密和验证</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>SHA-512</h4>
            <p style={styles.infoCardDescription}>512位哈希值，更高的安全性，适合对安全性要求高的场景</p>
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
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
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
  radioGroup: {
    display: 'flex',
    gap: '16px'
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '14px'
  },
  radioInput: {
    cursor: 'pointer'
  },
  textarea: {
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    minHeight: '100px'
  },
  fileInputContainer: {
    position: 'relative',
    display: 'inline-block'
  },
  fileInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
    cursor: 'pointer'
  },
  fileInputLabel: {
    display: 'inline-block',
    padding: '12px 20px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    cursor: 'pointer',
    backgroundColor: 'transparent'
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px'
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
  resultContainer: {
    marginBottom: '20px',
    borderRadius: '8px',
    border: '1px solid'
  },
  resultHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid'
  },
  resultTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0
  },
  resultAlgorithm: {
    fontSize: '12px',
    padding: '2px 8px',
    borderRadius: '4px',
    fontWeight: 500
  },
  resultContent: {
    padding: '16px'
  },
  resultText: {
    margin: 0,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    fontSize: '14px',
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap'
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
    textarea: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    fileInputLabel: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    select: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    button: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    resultContainer: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    resultHeader: {
      borderBottomColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    resultAlgorithm: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    resultText: {
      color: isDark ? '#e2e8f0' : '#1a202c'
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

const ThemedHashCalculator = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <HashCalculator {...dynamicStyles} />;
};

export default ThemedHashCalculator;
