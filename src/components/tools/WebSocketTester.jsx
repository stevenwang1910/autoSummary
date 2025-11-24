import React, { useState, useRef, useEffect } from 'react';

const WebSocketTester = () => {
  const [url, setUrl] = useState('wss://echo.websocket.org');
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('Hello, WebSocket!');
  const [connectionStatus, setConnectionStatus] = useState('未连接');
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const connect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      alert('已经连接到WebSocket服务器');
      return;
    }

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setConnectionStatus('已连接');
        addMessage('系统', '连接成功', 'info');
      };

      ws.onmessage = (event) => {
        addMessage('服务器', event.data, 'received');
      };

      ws.onerror = (error) => {
        addMessage('系统', '连接错误: ' + error.message, 'error');
        setConnectionStatus('连接错误');
      };

      ws.onclose = (event) => {
        setIsConnected(false);
        setConnectionStatus('已断开');
        addMessage('系统', `连接已断开 (代码: ${event.code}, 原因: ${event.reason})`, 'info');
      };
    } catch (error) {
      addMessage('系统', '连接失败: ' + error.message, 'error');
    }
  };

  const disconnect = () => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.close();
    }
  };

  const sendMessage = () => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      alert('请先连接到WebSocket服务器');
      return;
    }

    if (!inputMessage.trim()) {
      alert('请输入要发送的消息');
      return;
    }

    try {
      wsRef.current.send(inputMessage);
      addMessage('客户端', inputMessage, 'sent');
      setInputMessage('');
    } catch (error) {
      addMessage('系统', '发送失败: ' + error.message, 'error');
    }
  };

  const addMessage = (sender, content, type) => {
    const timestamp = new Date().toLocaleTimeString();
    setMessages(prev => [...prev, { sender, content, type, timestamp }]);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  const sendTestMessage = () => {
    const testMessages = [
      'Hello WebSocket!',
      'This is a test message',
      'Another message with some data: {"name": "test", "value": 123}',
      'Testing WebSocket functionality'
    ];
    const randomMessage = testMessages[Math.floor(Math.random() * testMessages.length)];
    setInputMessage(randomMessage);
    sendMessage();
  };

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.settingsRow}>
          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>WebSocket URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              style={styles.urlInput}
              placeholder="输入WebSocket URL..."
              disabled={isConnected}
            />
          </div>

          <div style={styles.settingGroup}>
            <label style={styles.settingLabel}>连接状态</label>
            <div style={styles.statusContainer}>
              <div
                style={{ ...styles.statusIndicator, backgroundColor: isConnected ? '#68d391' : '#fc8181' }}
              />
              <span style={styles.statusText}>{connectionStatus}</span>
            </div>
          </div>

          <div style={styles.buttonGroup}>
            <button
              onClick={isConnected ? disconnect : connect}
              style={{ ...styles.button, backgroundColor: isConnected ? '#e53e3e' : '#4299e1' }}
            >
              {isConnected ? '断开连接' : '连接'}
            </button>
          </div>
        </div>
      </div>

      <div style={styles.messagesContainer}>
        <div style={styles.messagesHeader}>
          <h3 style={styles.messagesTitle}>消息记录</h3>
          <button onClick={clearMessages} style={styles.clearButton} disabled={messages.length === 0}>
            清空消息
          </button>
        </div>
        <div style={styles.messagesList}>
          {messages.length === 0 ? (
            <div style={styles.emptyMessages}>
              等待连接或发送消息...
            </div>
          ) : (
            messages.map((message, index) => (
              <div
                key={index}
                style={{ ...styles.messageItem, alignSelf: message.type === 'sent' ? 'flex-end' : 'flex-start' }}
              >
                <div
                  style={{ ...styles.messageBubble, backgroundColor: getMessageColor(message.type) }}
                >
                  <div style={styles.messageSender}>{message.sender}</div>
                  <div style={styles.messageContent}>
                    {message.type === 'received' && isJson(message.content) ? (
                      <pre style={styles.jsonContent}>
                        {JSON.stringify(JSON.parse(message.content), null, 2)}
                      </pre>
                    ) : (
                      message.content
                    )}
                  </div>
                  <div style={styles.messageTime}>{message.timestamp}</div>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <div style={styles.inputContainer}>
        <div style={styles.inputRow}>
          <textarea
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            style={styles.messageInput}
            placeholder="输入要发送的消息..."
            disabled={!isConnected}
            rows={2}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
          />
        </div>
        <div style={styles.inputButtons}>
          <button onClick={sendTestMessage} style={styles.testButton} disabled={!isConnected}>
            发送测试消息
          </button>
          <button onClick={sendMessage} style={styles.sendButton} disabled={!isConnected || !inputMessage.trim()}>
            发送消息
          </button>
        </div>
      </div>

      <div style={styles.infoSection}>
        <h3 style={styles.infoTitle}>WebSocket测试说明</h3>
        <div style={styles.infoContent}>
          <p style={styles.infoParagraph}>
            WebSocket测试工具允许您连接到WebSocket服务器并发送/接收消息。
            您可以使用默认的测试服务器 `wss://echo.websocket.org` 进行测试，
            它会将您发送的消息原样返回。
          </p>
          <p style={styles.infoParagraph}>
            <strong>快捷键：</strong>
            按 Enter 发送消息，按 Shift+Enter 换行。
          </p>
        </div>
      </div>
    </div>
  );
};

const isJson = (str) => {
  try {
    JSON.parse(str);
    return true;
  } catch (e) {
    return false;
  }
};

const getMessageColor = (type) => {
  switch (type) {
    case 'sent':
      return '#4299e1';
    case 'received':
      return '#68d391';
    case 'info':
      return '#a0aec0';
    case 'error':
      return '#e53e3e';
    default:
      return '#cbd5e0';
  }
};

const styles = {
  container: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  toolbar: {
    marginBottom: '0'
  },
  settingsRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 200px auto',
    gap: '16px',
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
  urlInput: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  statusContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid'
  },
  statusIndicator: {
    width: '10px',
    height: '10px',
    borderRadius: '50%'
  },
  statusText: {
    fontSize: '14px',
    fontWeight: 500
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
    transition: 'all 0.2s ease',
    color: '#ffffff'
  },
  messagesContainer: {
    flex: 1,
    minHeight: '300px',
    borderRadius: '8px',
    border: '1px solid',
    display: 'flex',
    flexDirection: 'column'
  },
  messagesHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    borderBottom: '1px solid'
  },
  messagesTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0
  },
  clearButton: {
    padding: '4px 12px',
    borderRadius: '6px',
    border: '1px solid',
    cursor: 'pointer',
    fontSize: '13px',
    backgroundColor: 'transparent'
  },
  messagesList: {
    flex: 1,
    padding: '16px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  emptyMessages: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#718096',
    fontStyle: 'italic'
  },
  messageItem: {
    maxWidth: '80%',
    display: 'flex'
  },
  messageBubble: {
    padding: '12px',
    borderRadius: '16px',
    color: '#ffffff',
    position: 'relative'
  },
  messageSender: {
    fontSize: '12px',
    fontWeight: 600,
    marginBottom: '4px',
    opacity: 0.9
  },
  messageContent: {
    fontSize: '14px',
    lineHeight: '1.5',
    wordBreak: 'break-word'
  },
  jsonContent: {
    margin: 0,
    fontSize: '13px',
    whiteSpace: 'pre-wrap',
    overflowX: 'auto'
  },
  messageTime: {
    fontSize: '11px',
    opacity: 0.8,
    textAlign: 'right',
    marginTop: '4px'
  },
  inputContainer: {
    borderRadius: '8px',
    border: '1px solid'
  },
  inputRow: {
    padding: '12px'
  },
  messageInput: {
    width: '100%',
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    resize: 'vertical',
    minHeight: '60px',
    backgroundColor: 'transparent'
  },
  inputButtons: {
    display: 'flex',
    gap: '8px',
    padding: '0 12px 12px 12px',
    justifyContent: 'flex-end'
  },
  testButton: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: 'transparent'
  },
  sendButton: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: '#4299e1',
    color: '#ffffff'
  },
  infoSection: {
    marginBottom: '0'
  },
  infoTitle: {
    fontSize: '16px',
    fontWeight: 600,
    marginBottom: '12px'
  },
  infoContent: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid'
  },
  infoParagraph: {
    fontSize: '13px',
    lineHeight: '1.5',
    margin: '0 0 12px 0'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    urlInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    statusContainer: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0'
    },
    statusText: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    messagesContainer: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    messagesHeader: {
      borderBottomColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    clearButton: {
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    emptyMessages: {
      color: isDark ? '#a0aec0' : '#718096'
    },
    inputContainer: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    messageInput: {
      backgroundColor: isDark ? '#4a5568' : '#f7fafc',
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    testButton: {
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    infoContent: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    infoParagraph: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    }
  };
};

const ThemedWebSocketTester = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <WebSocketTester {...dynamicStyles} />;
};

export default ThemedWebSocketTester;
