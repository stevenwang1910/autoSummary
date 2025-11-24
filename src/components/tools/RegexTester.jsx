import React, { useState, useEffect } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-regex';

const RegexTester = () => {
  const [regex, setRegex] = useState('^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$');
  const [flags, setFlags] = useState('g');
  const [testString, setTestString] = useState('test@example.com\ninvalid-email\nuser.name+tag@domain.co.uk');
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('email');

  const templates = [
    { id: 'email', name: '邮箱地址', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', flags: 'g' },
    { id: 'url', name: 'URL地址', pattern: '^(https?:\\/\\/)[\\w\\-_]+(\\.[\\w\\-_]+)+([\\w\\-\\.,@?^=%&:/~\\+#]*[\\w\\-\\@?^=%&/~\\+#])?$', flags: 'g' },
    { id: 'phone', name: '手机号码', pattern: '^1[3-9]\\d{9}$', flags: 'g' },
    { id: 'ip', name: 'IP地址', pattern: '^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$', flags: 'g' },
    { id: 'date', name: '日期格式 (YYYY-MM-DD)', pattern: '^\\d{4}-\\d{2}-\\d{2}$', flags: 'g' },
    { id: 'time', name: '时间格式 (HH:MM:SS)', pattern: '^([01]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$', flags: 'g' },
    { id: 'password', name: '强密码 (至少8位，包含字母和数字)', pattern: '^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d]{8,}$', flags: 'g' },
    { id: 'idcard', name: '身份证号码 (18位)', pattern: '^[1-9]\\d{5}(18|19|20)\\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$', flags: 'g' }
  ];

  useEffect(() => {
    testRegex();
  }, [regex, flags, testString]);

  const testRegex = () => {
    try {
      setError('');
      const regexObj = new RegExp(regex, flags);
      const results = [...testString.matchAll(regexObj)];
      setMatches(results);
    } catch (err) {
      setError('正则表达式错误：' + err.message);
      setMatches([]);
    }
  };

  const applyTemplate = (templateId) => {
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setRegex(template.pattern);
      setFlags(template.flags);
      setSelectedTemplate(templateId);
    }
  };

  const copyRegex = () => {
    navigator.clipboard.writeText(`/${regex}/${flags}`);
    alert('已复制正则表达式到剪贴板');
  };

  const highlightMatches = (text) => {
    if (!regex || !flags) return text;
    
    try {
      const regexObj = new RegExp(regex, flags.replace('g', ''));
      const parts = text.split(regexObj);
      
      return parts.map((part, index) => {
        if (index % 2 === 1) {
          return <span key={index} style={styles.matchHighlight}>{part}</span>;
        }
        return part;
      });
    } catch (err) {
      return text;
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.templateSelector}>
          <select
            value={selectedTemplate}
            onChange={(e) => applyTemplate(e.target.value)}
            style={styles.select}
          >
            {templates.map(template => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
        <button onClick={copyRegex} style={styles.button}>
          复制正则
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.inputContainer}>
        <div style={styles.regexInputSection}>
          <h3 style={styles.sectionTitle}>正则表达式</h3>
          <div style={styles.regexInputRow}>
            <span style={styles.regexDelimiter}>/</span>
            <input
              type="text"
              value={regex}
              onChange={(e) => setRegex(e.target.value)}
              style={styles.regexInput}
              placeholder="输入正则表达式..."
            />
            <span style={styles.regexDelimiter}>/</span>
            <input
              type="text"
              value={flags}
              onChange={(e) => setFlags(e.target.value)}
              style={styles.flagsInput}
              placeholder="flags"
              maxLength={3}
            />
          </div>
          <pre style={styles.regexPreview}>
            <code className="language-regex">/{regex}/{flags}</code>
          </pre>
        </div>

        <div style={styles.testStringSection}>
          <h3 style={styles.sectionTitle}>测试字符串</h3>
          <textarea
            value={testString}
            onChange={(e) => setTestString(e.target.value)}
            style={styles.textarea}
            placeholder="输入测试字符串..."
            rows={6}
          />
        </div>
      </div>

      <div style={styles.resultsSection}>
        <h3 style={styles.sectionTitle}>匹配结果 ({matches.length} 个匹配)</h3>
        {matches.length > 0 ? (
          <div style={styles.matchesList}>
            {matches.map((match, index) => (
              <div key={index} style={styles.matchItem}>
                <div style={styles.matchIndex}>#{index + 1}</div>
                <div style={styles.matchDetails}>
                  <div style={styles.matchValue}>匹配: <span style={styles.matchText}>{match[0]}</span></div>
                  <div style={styles.matchPosition}>位置: {match.index} - {match.index + match[0].length}</div>
                  {match.groups && Object.keys(match.groups).length > 0 && (
                    <div style={styles.matchGroups}>
                      分组: {JSON.stringify(match.groups, null, 2)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.noMatches}>未找到匹配项</div>
        )}
      </div>

      <div style={styles.highlightedSection}>
        <h3 style={styles.sectionTitle}>高亮显示</h3>
        <div style={styles.highlightedText}>
          {highlightMatches(testString)}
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  templateSelector: {
    flex: 1,
    minWidth: '200px'
  },
  select: {
    width: '100%',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px'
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
  error: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid #fc8181'
  },
  inputContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '20px'
  },
  regexInputSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  testStringSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    margin: 0
  },
  regexInputRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  regexDelimiter: {
    fontSize: '16px',
    fontWeight: 600,
    padding: '8px 4px'
  },
  regexInput: {
    flex: 1,
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  flagsInput: {
    width: '60px',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  regexPreview: {
    backgroundColor: 'transparent',
    padding: '12px',
    borderRadius: '8px',
    overflowX: 'auto',
    margin: 0,
    border: '1px solid'
  },
  textarea: {
    width: '100%',
    minHeight: '120px',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  resultsSection: {
    marginBottom: '20px'
  },
  matchesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  matchItem: {
    display: 'flex',
    gap: '12px',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid'
  },
  matchIndex: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 600,
    flexShrink: 0
  },
  matchDetails: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  matchValue: {
    fontSize: '14px'
  },
  matchText: {
    fontWeight: 600,
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '2px 6px',
    borderRadius: '4px'
  },
  matchPosition: {
    fontSize: '12px',
    color: '#718096'
  },
  matchGroups: {
    fontSize: '12px',
    padding: '8px',
    borderRadius: '6px',
    backgroundColor: '#f7fafc',
    overflowX: 'auto',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  noMatches: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px dashed',
    textAlign: 'center',
    color: '#718096'
  },
  highlightedSection: {
    marginBottom: '20px'
  },
  highlightedText: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    backgroundColor: 'transparent',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all'
  },
  matchHighlight: {
    backgroundColor: '#fed7d7',
    color: '#c53030',
    padding: '2px 4px',
    borderRadius: '4px'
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
    button: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    regexInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    flagsInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    regexPreview: {
      backgroundColor: isDark ? '#1a202c' : '#f7fafc',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    textarea: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    matchItem: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    matchIndex: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    matchGroups: {
      backgroundColor: isDark ? '#1a202c' : '#f7fafc'
    },
    noMatches: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#a0aec0' : '#718096'
    },
    highlightedText: {
      backgroundColor: isDark ? '#1a202c' : '#f7fafc',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    matchHighlight: {
      backgroundColor: isDark ? '#742a2a' : '#fed7d7',
      color: isDark ? '#fc8181' : '#c53030'
    }
  };
};

const ThemedRegexTester = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <RegexTester {...dynamicStyles} />;
};

export default ThemedRegexTester;
