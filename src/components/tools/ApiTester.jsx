import React, { useState } from 'react';

const ApiTester = () => {
  const [url, setUrl] = useState('https://jsonplaceholder.typicode.com/posts/1');
  const [method, setMethod] = useState('GET');
  const [headers, setHeaders] = useState(`{
  "Content-Type": "application/json"
}`);
  const [params, setParams] = useState(`{
  "userId": 1
}`);
  const [body, setBody] = useState(`{
  "title": "foo",
  "body": "bar",
  "userId": 1
}`);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [responseTime, setResponseTime] = useState(null);

  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD', 'OPTIONS'];

  const sendRequest = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    setResponseTime(null);

    const startTime = performance.now();

    try {
      const requestUrl = new URL(url);
      
      // 添加查询参数
      if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
        try {
          const parsedParams = JSON.parse(params);
          Object.keys(parsedParams).forEach(key => {
            requestUrl.searchParams.append(key, parsedParams[key]);
          });
        } catch (e) {
          setError('参数格式错误: ' + e.message);
          setLoading(false);
          return;
        }
      }

      // 解析请求头
      let requestHeaders = {};
      try {
        requestHeaders = JSON.parse(headers);
      } catch (e) {
        setError('请求头格式错误: ' + e.message);
        setLoading(false);
        return;
      }

      // 准备请求配置
      const config = {
        method,
        headers: requestHeaders
      };

      // 添加请求体
      if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
        try {
          config.body = JSON.stringify(JSON.parse(body));
        } catch (e) {
          setError('请求体格式错误: ' + e.message);
          setLoading(false);
          return;
        }
      }

      // 发送请求
      const response = await fetch(requestUrl.toString(), config);
      const responseTime = performance.now() - startTime;

      // 解析响应
      const responseText = await response.text();
      let responseData;
      try {
        responseData = JSON.parse(responseText);
      } catch (e) {
        responseData = responseText;
      }

      setResponse({
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: responseData
      });
      setResponseTime(responseTime.toFixed(2));
    } catch (e) {
      setError('请求失败: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  const copyResponse = () => {
    if (response) {
      const responseText = JSON.stringify(response, null, 2);
      navigator.clipboard.writeText(responseText);
      alert('已复制响应结果到剪贴板');
    }
  };

  const clearAll = () => {
    setUrl('https://jsonplaceholder.typicode.com/posts/1');
    setMethod('GET');
    setHeaders(`{
  "Content-Type": "application/json"
}`);
    setParams(`{
  "userId": 1
}`);
    setBody(`{
  "title": "foo",
  "body": "bar",
  "userId": 1
}`);
    setResponse(null);
    setError(null);
    setResponseTime(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.settingsRow}>
          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>请求方法</label>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              style={styles.select}
            >
              {methods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>请求URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              style={styles.urlInput}
              placeholder="输入API URL..."
            />
          </div>
        </div>

        <div style={styles.requestSections}>
          {(method === 'GET' || method === 'HEAD' || method === 'OPTIONS') && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>查询参数</h3>
                <span style={styles.sectionHint}>(JSON格式)</span>
              </div>
              <textarea
                value={params}
                onChange={(e) => setParams(e.target.value)}
                style={styles.textarea}
                placeholder="输入查询参数..."
                rows={4}
              />
            </div>
          )}

          <div style={styles.section}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}>请求头</h3>
              <span style={styles.sectionHint}>(JSON格式)</span>
            </div>
            <textarea
              value={headers}
              onChange={(e) => setHeaders(e.target.value)}
              style={styles.textarea}
              placeholder="输入请求头..."
              rows={4}
            />
          </div>

          {(method === 'POST' || method === 'PUT' || method === 'PATCH') && (
            <div style={styles.section}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>请求体</h3>
                <span style={styles.sectionHint}>(JSON格式)</span>
              </div>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                style={styles.textarea}
                placeholder="输入请求体..."
                rows={6}
              />
            </div>
          )}
        </div>

        <div style={styles.buttonGroup}>
          <button onClick={sendRequest} style={styles.button} disabled={loading}>
            {loading ? '发送中...' : '发送请求'}
          </button>
          <button onClick={copyResponse} style={styles.button} disabled={!response}>
            复制响应
          </button>
          <button onClick={clearAll} style={styles.button}>
            清空
          </button>
        </div>
      </div>

      {error && (
        <div style={styles.errorContainer}>
          <div style={styles.errorHeader}>
            <span style={styles.errorIcon}>❌</span>
            <h3 style={styles.errorTitle}>请求错误</h3>
          </div>
          <div style={styles.errorContent}>
            <pre style={styles.errorText}>{error}</pre>
          </div>
        </div>
      )}

      {response && (
        <div style={styles.responseContainer}>
          <div style={styles.responseHeader}>
            <div style={styles.responseStatus}>
              <span style={styles.statusCode}>{response.status}</span>
              <span style={styles.statusText}>{response.statusText}</span>
            </div>
            <div style={styles.responseInfo}>
              <span style={styles.responseTime}>
                ⏱️ {responseTime}ms
              </span>
            </div>
          </div>

          <div style={styles.responseSections}>
            <div style={styles.responseSection}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>响应头</h3>
              </div>
              <div style={styles.responseContent}>
                <pre style={styles.responseText}>
                  {JSON.stringify(response.headers, null, 2)}
                </pre>
              </div>
            </div>

            <div style={styles.responseSection}>
              <div style={styles.sectionHeader}>
                <h3 style={styles.sectionTitle}>响应体</h3>
              </div>
              <div style={styles.responseContent}>
                <pre style={styles.responseText}>
                  {typeof response.body === 'string' 
                    ? response.body 
                    : JSON.stringify(response.body, null, 2)}
                </pre>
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
  settingsRow: {
    display: 'grid',
    gridTemplateColumns: '120px 1fr',
    gap: '16px',
    marginBottom: '16px',
    alignItems: 'end'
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
    fontSize: '14px',
    fontWeight: 500
  },
  urlInput: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  requestSections: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '16px',
    marginBottom: '16px'
  },
  section: {
    borderRadius: '8px',
    border: '1px solid'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    borderBottom: '1px solid'
  },
  sectionTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0
  },
  sectionHint: {
    fontSize: '12px',
    fontWeight: 400
  },
  textarea: {
    width: '100%',
    padding: '12px',
    borderRadius: '0 0 8px 8px',
    border: 'none',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    minHeight: '100px',
    backgroundColor: 'transparent'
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
  errorContainer: {
    marginBottom: '20px',
    borderRadius: '8px',
    border: '1px solid #fc8181'
  },
  errorHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 16px',
    borderBottom: '1px solid #fc8181',
    backgroundColor: '#fed7d7'
  },
  errorIcon: {
    fontSize: '18px'
  },
  errorTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0,
    color: '#c53030'
  },
  errorContent: {
    padding: '16px'
  },
  errorText: {
    margin: 0,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    fontSize: '14px',
    color: '#c53030',
    whiteSpace: 'pre-wrap'
  },
  responseContainer: {
    marginBottom: '20px',
    borderRadius: '8px',
    border: '1px solid'
  },
  responseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid'
  },
  responseStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  statusCode: {
    fontSize: '18px',
    fontWeight: 700
  },
  statusText: {
    fontSize: '14px',
    fontWeight: 500
  },
  responseInfo: {
    display: 'flex',
    gap: '16px'
  },
  responseTime: {
    fontSize: '13px',
    padding: '2px 8px',
    borderRadius: '4px',
    fontWeight: 500
  },
  responseSections: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '0'
  },
  responseSection: {
    borderTop: '1px solid'
  },
  responseContent: {
    padding: '16px'
  },
  responseText: {
    margin: 0,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    fontSize: '14px',
    wordBreak: 'break-all',
    whiteSpace: 'pre-wrap'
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
    urlInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    section: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    sectionHeader: {
      borderBottomColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    sectionHint: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    textarea: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    button: {
      backgroundColor: isDark ? '#4299e1' : '#3182ce',
      color: '#ffffff'
    },
    responseContainer: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    responseHeader: {
      borderBottomColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    statusCode: {
      color: isDark ? '#68d391' : '#38a169'
    },
    statusText: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    responseTime: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    responseSection: {
      borderTopColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    responseText: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

const ThemedApiTester = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <ApiTester {...dynamicStyles} />;
};

export default ThemedApiTester;
