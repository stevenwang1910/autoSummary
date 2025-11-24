import React, { useState, useEffect } from 'react';

const TimestampConverter = () => {
  const [timestamp, setTimestamp] = useState(Date.now().toString());
  const [dateTime, setDateTime] = useState(new Date().toISOString().slice(0, 19).replace('T', ' '));
  const [timezone, setTimezone] = useState('local');
  const [format, setFormat] = useState('YYYY-MM-DD HH:mm:ss');
  const [outputs, setOutputs] = useState({});

  const formats = [
    { value: 'YYYY-MM-DD HH:mm:ss', label: 'YYYY-MM-DD HH:mm:ss' },
    { value: 'MM/DD/YYYY HH:mm:ss', label: 'MM/DD/YYYY HH:mm:ss' },
    { value: 'DD/MM/YYYY HH:mm:ss', label: 'DD/MM/YYYY HH:mm:ss' },
    { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD' },
    { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY' },
    { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY' },
    { value: 'HH:mm:ss', label: 'HH:mm:ss' },
    { value: 'YYYY-MM-DDTHH:mm:ssZ', label: 'ISO 8601 (UTC)' },
    { value: 'dddd, MMMM D, YYYY HH:mm:ss', label: 'Full Date' }
  ];

  useEffect(() => {
    convertTimestamp();
  }, [timestamp, timezone]);

  useEffect(() => {
    convertDateTime();
  }, [dateTime, format]);

  const convertTimestamp = () => {
    try {
      const ts = parseInt(timestamp);
      const date = new Date(ts);
      
      if (isNaN(date.getTime())) {
        throw new Error('无效的时间戳');
      }

      const results = {
        local: formatDate(date, format),
        utc: formatDate(new Date(date.toUTCString()), format),
        iso: date.toISOString(),
        rfc2822: date.toUTCString(),
        relative: getRelativeTime(date)
      };

      setOutputs(results);
      setDateTime(results.local);
    } catch (error) {
      setOutputs({ error: '转换失败：' + error.message });
    }
  };

  const convertDateTime = () => {
    try {
      const date = parseDate(dateTime);
      
      if (isNaN(date.getTime())) {
        throw new Error('无效的日期时间格式');
      }

      const results = {
        timestamp: date.getTime().toString(),
        timestampMs: date.getTime().toString(),
        timestampS: Math.floor(date.getTime() / 1000).toString(),
        utc: formatDate(new Date(date.toUTCString()), format),
        iso: date.toISOString(),
        rfc2822: date.toUTCString(),
        relative: getRelativeTime(date)
      };

      setOutputs(results);
      setTimestamp(results.timestamp);
    } catch (error) {
      setOutputs({ error: '转换失败：' + error.message });
    }
  };

  const parseDate = (dateString) => {
    // 尝试多种日期格式解析
    const formats = [
      'YYYY-MM-DD HH:mm:ss',
      'MM/DD/YYYY HH:mm:ss',
      'DD/MM/YYYY HH:mm:ss',
      'YYYY-MM-DD',
      'MM/DD/YYYY',
      'DD/MM/YYYY',
      'YYYY-MM-DDTHH:mm:ss',
      'YYYY-MM-DDTHH:mm:ssZ'
    ];

    for (const fmt of formats) {
      const date = parseWithFormat(dateString, fmt);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    return new Date(dateString);
  };

  const parseWithFormat = (dateString, format) => {
    const parts = dateString.match(/\\d+/g);
    if (!parts) return new Date(NaN);

    const year = parseInt(parts[0]);
    const month = parseInt(parts[1]) - 1;
    const day = parseInt(parts[2]);
    const hour = parts[3] ? parseInt(parts[3]) : 0;
    const minute = parts[4] ? parseInt(parts[4]) : 0;
    const second = parts[5] ? parseInt(parts[5]) : 0;

    return new Date(year, month, day, hour, minute, second);
  };

  const formatDate = (date, format) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
    const second = String(date.getSeconds()).padStart(2, '0');
    const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()];
    const monthName = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][date.getMonth()];

    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hour)
      .replace('mm', minute)
      .replace('ss', second)
      .replace('dddd', weekday)
      .replace('MMMM', monthName)
      .replace('D', day.replace(/^0/, ''));
  };

  const getRelativeTime = (date) => {
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);

    if (diffInSeconds < 60) return diffInSeconds + ' 秒前';
    if (diffInSeconds < 3600) return Math.floor(diffInSeconds / 60) + ' 分钟前';
    if (diffInSeconds < 86400) return Math.floor(diffInSeconds / 3600) + ' 小时前';
    if (diffInSeconds < 604800) return Math.floor(diffInSeconds / 86400) + ' 天前';
    if (diffInSeconds < 2592000) return Math.floor(diffInSeconds / 604800) + ' 周前';
    if (diffInSeconds < 31536000) return Math.floor(diffInSeconds / 2592000) + ' 个月前';
    return Math.floor(diffInSeconds / 31536000) + ' 年前';
  };

  const setCurrentTime = () => {
    const now = new Date();
    setTimestamp(now.getTime().toString());
    setDateTime(formatDate(now, 'YYYY-MM-DD HH:mm:ss'));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <button onClick={setCurrentTime} style={styles.button}>
          当前时间
        </button>
      </div>

      <div style={styles.inputContainer}>
        <div style={styles.inputSection}>
          <h3 style={styles.sectionTitle}>时间戳</h3>
          <div style={styles.inputRow}>
            <input
              type="text"
              value={timestamp}
              onChange={(e) => setTimestamp(e.target.value)}
              style={styles.input}
              placeholder="输入时间戳 (毫秒)..."
            />
            <select
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              style={styles.select}
            >
              <option value="local">本地时间</option>
              <option value="utc">UTC时间</option>
            </select>
          </div>
        </div>

        <div style={styles.inputSection}>
          <h3 style={styles.sectionTitle}>日期时间</h3>
          <div style={styles.inputRow}>
            <input
              type="text"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              style={styles.input}
              placeholder="输入日期时间..."
            />
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              style={styles.select}
            >
              {formats.map(fmt => (
                <option key={fmt.value} value={fmt.value}>
                  {fmt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {outputs.error ? (
        <div style={styles.error}>{outputs.error}</div>
      ) : (
        <div style={styles.outputContainer}>
          <div style={styles.outputGrid}>
            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>时间戳 (毫秒)</label>
              <div style={styles.outputValue}>
                <span>{outputs.timestampMs || outputs.local}</span>
                <button
                  onClick={() => copyToClipboard(outputs.timestampMs || outputs.local)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>时间戳 (秒)</label>
              <div style={styles.outputValue}>
                <span>{outputs.timestampS}</span>
                <button
                  onClick={() => copyToClipboard(outputs.timestampS)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>本地时间</label>
              <div style={styles.outputValue}>
                <span>{outputs.local}</span>
                <button
                  onClick={() => copyToClipboard(outputs.local)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>UTC时间</label>
              <div style={styles.outputValue}>
                <span>{outputs.utc}</span>
                <button
                  onClick={() => copyToClipboard(outputs.utc)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>ISO 8601</label>
              <div style={styles.outputValue}>
                <span>{outputs.iso}</span>
                <button
                  onClick={() => copyToClipboard(outputs.iso)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>RFC 2822</label>
              <div style={styles.outputValue}>
                <span>{outputs.rfc2822}</span>
                <button
                  onClick={() => copyToClipboard(outputs.rfc2822)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>

            <div style={styles.outputItem}>
              <label style={styles.outputLabel}>相对时间</label>
              <div style={styles.outputValue}>
                <span>{outputs.relative}</span>
                <button
                  onClick={() => copyToClipboard(outputs.relative)}
                  style={styles.copyButton}
                >
                  复制
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
  button: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  },
  inputContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '20px'
  },
  inputSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    margin: 0
  },
  inputRow: {
    display: 'flex',
    gap: '12px'
  },
  input: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    minWidth: '150px'
  },
  error: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #fc8181'
  },
  outputContainer: {
    marginBottom: '20px'
  },
  outputGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px'
  },
  outputItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid'
  },
  outputLabel: {
    fontSize: '13px',
    fontWeight: 500
  },
  outputValue: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    wordBreak: 'break-all'
  },
  copyButton: {
    padding: '4px 8px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 500,
    transition: 'all 0.2s ease'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    button: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    input: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    select: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    outputItem: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    outputLabel: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    copyButton: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

const ThemedTimestampConverter = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <TimestampConverter {...dynamicStyles} />;
};

export default ThemedTimestampConverter;
