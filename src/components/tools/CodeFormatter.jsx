import React, { useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/themes/prism-tomorrow.css';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-sql';

const CodeFormatter = () => {
  const [code, setCode] = useState('function hello() { console.log("Hello World"); }');
  const [language, setLanguage] = useState('javascript');
  const [formattedCode, setFormattedCode] = useState('');
  const [error, setError] = useState('');

  const languages = [
    { value: 'javascript', label: 'JavaScript' },
    { value: 'python', label: 'Python' },
    { value: 'java', label: 'Java' },
    { value: 'html', label: 'HTML' },
    { value: 'css', label: 'CSS' },
    { value: 'json', label: 'JSON' },
    { value: 'markdown', label: 'Markdown' },
    { value: 'sql', label: 'SQL' }
  ];

  const formatCode = () => {
    try {
      setError('');
      let formatted = code;

      // 简单的格式化实现，实际项目中可以集成更专业的格式化库
      if (language === 'json') {
        formatted = JSON.stringify(JSON.parse(code), null, 2);
      } else if (language === 'html') {
        formatted = htmlFormat(code);
      } else if (language === 'css') {
        formatted = cssFormat(code);
      } else if (language === 'javascript') {
        formatted = jsFormat(code);
      }

      setFormattedCode(formatted);
      setTimeout(() => Prism.highlightAll(), 0);
    } catch (err) {
      setError('格式化失败：' + err.message);
    }
  };

  const htmlFormat = (html) => {
    return html
      .replace(/></g, '>\n<')
      .replace(/^\s*$/gm, '')
      .split('\n')
      .map((line, index, array) => {
        let trimmed = line.trim();
        if (!trimmed) return '';
        let depth = 0;
        const openTags = (trimmed.match(/</g) || []).length;
        const closeTags = (trimmed.match(/>/g) || []).length;
        const selfClosing = (trimmed.match(/\/>/g) || []).length;
        
        if (trimmed.startsWith('</')) {
          depth = Math.max(0, openTags - closeTags - 1);
        } else {
          depth = openTags - closeTags - selfClosing;
        }
        
        return '  '.repeat(Math.max(0, depth)) + trimmed;
      })
      .join('\n');
  };

  const cssFormat = (css) => {
    return css
      .replace(/\s*\{\s*/g, ' {\n  ')
      .replace(/;\s*/g, ';\n  ')
      .replace(/\s*}\s*/g, '\n}\n')
      .replace(/\n\s*\n/g, '\n');
  };

  const jsFormat = (js) => {
    let result = '';
    let depth = 0;
    let inString = false;
    let stringChar = '';

    for (let i = 0; i < js.length; i++) {
      const char = js[i];

      if (char === stringChar && js[i - 1] !== '\\') {
        inString = false;
        result += char;
        continue;
      }

      if ((char === "'" || char === '"') && !inString) {
        inString = true;
        stringChar = char;
        result += char;
        continue;
      }

      if (inString) {
        result += char;
        continue;
      }

      switch (char) {
        case '{':
        case '[':
        case '(': 
          depth++;
          result += char + '\n' + '  '.repeat(depth);
          break;
        case '}':
        case ']':
        case ')':
          depth--;
          result += '\n' + '  '.repeat(depth) + char;
          break;
        case ';':
          result += ';' + '\n' + '  '.repeat(depth);
          break;
        case ',':
          result += ',' + '\n' + '  '.repeat(depth);
          break;
        case ' ': 
          if (result[result.length - 1] !== ' ' && result[result.length - 1] !== '\n') {
            result += ' ';
          }
          break;
        default:
          result += char;
      }
    }

    return result
      .replace(/\n\s*\n/g, '\n')
      .trim();
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(formattedCode || code);
    alert('已复制到剪贴板');
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          style={styles.select}
        >
          {languages.map(lang => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
        <div style={styles.buttonGroup}>
          <button onClick={formatCode} style={styles.button}>
            格式化代码
          </button>
          <button onClick={copyToClipboard} style={styles.button}>
            复制结果
          </button>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.codeContainer}>
        <div style={styles.codeSection}>
          <h3 style={styles.sectionTitle}>原始代码</h3>
          <pre style={styles.pre}><code className={`language-${language}`}>{code}</code></pre>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={styles.textarea}
            placeholder="输入代码..."
          />
        </div>

        {formattedCode && (
          <div style={styles.codeSection}>
            <h3 style={styles.sectionTitle}>格式化后</h3>
            <pre style={styles.pre}><code className={`language-${language}`}>{formattedCode}</code></pre>
          </div>
        )}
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
  select: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    minWidth: '150px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '8px'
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
  codeContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '20px'
  },
  codeSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    margin: 0
  },
  pre: {
    backgroundColor: 'transparent',
    padding: '16px',
    borderRadius: '8px',
    overflowX: 'auto',
    margin: 0,
    maxHeight: '400px',
    overflowY: 'auto'
  },
  textarea: {
    width: '100%',
    minHeight: '200px',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.3s ease'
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
    pre: {
      backgroundColor: isDark ? '#1a202c' : '#f7fafc',
      border: '1px solid',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    textarea: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

const ThemedCodeFormatter = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <CodeFormatter {...dynamicStyles} />;
};

export default ThemedCodeFormatter;
