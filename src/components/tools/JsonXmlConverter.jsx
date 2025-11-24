import React, { useState } from 'react';
import Prism from 'prismjs';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-markup';

const JsonXmlConverter = () => {
  const [input, setInput] = useState('{"name":"John","age":30,"city":"New York"}');
  const [output, setOutput] = useState('');
  const [inputFormat, setInputFormat] = useState('json');
  const [error, setError] = useState('');

  const convert = () => {
    try {
      setError('');
      let result = '';

      if (inputFormat === 'json') {
        result = jsonToXml(JSON.parse(input));
      } else {
        result = JSON.stringify(xmlToJson(input), null, 2);
      }

      setOutput(result);
      setTimeout(() => Prism.highlightAll(), 0);
    } catch (err) {
      setError('转换失败：' + err.message);
    }
  };

  const jsonToXml = (obj, indent = 0) => {
    const indentStr = '  '.repeat(indent);
    let xml = '';

    if (Array.isArray(obj)) {
      obj.forEach(item => {
        xml += jsonToXml(item, indent);
      });
    } else if (typeof obj === 'object' && obj !== null) {
      Object.keys(obj).forEach(key => {
        const value = obj[key];
        if (Array.isArray(value)) {
          value.forEach(item => {
            xml += `${indentStr}<${key}>`;
            xml += jsonToXml(item, indent + 1);
            xml += `${indentStr}</${key}>`;
          });
        } else if (typeof value === 'object' && value !== null) {
          xml += `${indentStr}<${key}>`;
          xml += jsonToXml(value, indent + 1);
          xml += `${indentStr}</${key}>`;
        } else {
          xml += `${indentStr}<${key}>${escapeXml(value)}</${key}>`;
        }
      });
    } else {
      xml += escapeXml(obj);
    }

    return xml;
  };

  const xmlToJson = (xml) => {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xml, 'text/xml');
    return xmlNodeToJson(xmlDoc.documentElement);
  };

  const xmlNodeToJson = (node) => {
    const obj = {};

    if (node.nodeType === 3) {
      return node.nodeValue.trim() || null;
    }

    if (node.attributes.length > 0) {
      obj['@attributes'] = {};
      for (let i = 0; i < node.attributes.length; i++) {
        const attr = node.attributes[i];
        obj['@attributes'][attr.name] = attr.value;
      }
    }

    if (node.childNodes.length > 0) {
      const children = [];
      for (let i = 0; i < node.childNodes.length; i++) {
        const child = node.childNodes[i];
        const childJson = xmlNodeToJson(child);
        if (childJson !== null) {
          children.push(childJson);
        }
      }

      if (children.length === 1) {
        obj[node.nodeName] = children[0];
      } else if (children.length > 1) {
        obj[node.nodeName] = children;
      }
    }

    return obj;
  };

  const escapeXml = (str) => {
    if (typeof str !== 'string') return str;
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(output);
    alert('已复制到剪贴板');
  };

  const swapFormats = () => {
    setInputFormat(inputFormat === 'json' ? 'xml' : 'json');
    setInput(output);
    setOutput('');
    setError('');
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.formatSelector}>
          <select
            value={inputFormat}
            onChange={(e) => setInputFormat(e.target.value)}
            style={styles.select}
          >
            <option value="json">JSON → XML</option>
            <option value="xml">XML → JSON</option>
          </select>
        </div>
        <div style={styles.buttonGroup}>
          <button onClick={swapFormats} style={styles.button}>
            ↺ 交换格式
          </button>
          <button onClick={convert} style={styles.button}>
            转换
          </button>
          <button onClick={copyToClipboard} style={styles.button} disabled={!output}>
            复制结果
          </button>
        </div>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.converterContainer}>
        <div style={styles.inputSection}>
          <h3 style={styles.sectionTitle}>
            {inputFormat === 'json' ? 'JSON输入' : 'XML输入'}
          </h3>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={styles.textarea}
            placeholder={inputFormat === 'json' ? '输入JSON...' : '输入XML...'}
          />
        </div>

        {output && (
          <div style={styles.outputSection}>
            <h3 style={styles.sectionTitle}>
              {inputFormat === 'json' ? 'XML输出' : 'JSON输出'}
            </h3>
            <pre style={styles.pre}>
              <code className={`language-${inputFormat === 'json' ? 'xml' : 'json'}`}>
                {output}
              </code>
            </pre>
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
  formatSelector: {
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
  converterContainer: {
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
  outputSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  sectionTitle: {
    fontSize: '16px',
    fontWeight: 600,
    margin: 0
  },
  textarea: {
    width: '100%',
    minHeight: '300px',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    outline: 'none',
    transition: 'border-color 0.3s ease'
  },
  pre: {
    backgroundColor: 'transparent',
    padding: '16px',
    borderRadius: '8px',
    overflowX: 'auto',
    margin: 0,
    maxHeight: '400px',
    overflowY: 'auto',
    border: '1px solid'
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
    textarea: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    pre: {
      backgroundColor: isDark ? '#1a202c' : '#f7fafc',
      borderColor: isDark ? '#4a5568' : '#e2e8f0'
    }
  };
};

const ThemedJsonXmlConverter = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <JsonXmlConverter {...dynamicStyles} />;
};

export default ThemedJsonXmlConverter;
