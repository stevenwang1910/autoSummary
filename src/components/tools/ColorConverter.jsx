import React, { useState } from 'react';

const ColorConverter = () => {
  const [color, setColor] = useState('#3182ce');
  const [format, setFormat] = useState('hex');
  const [alpha, setAlpha] = useState(1);
  const [rgb, setRgb] = useState({ r: 49, g: 130, b: 206 });
  const [hsl, setHsl] = useState({ h: 207, s: 64, l: 50 });
  const [hex, setHex] = useState('#3182ce');

  const colorFormats = [
    { id: 'hex', name: 'HEX', placeholder: '#RRGGBB' },
    { id: 'rgb', name: 'RGB', placeholder: 'R, G, B' },
    { id: 'hsl', name: 'HSL', placeholder: 'H, S%, L%' },
    { id: 'rgba', name: 'RGBA', placeholder: 'R, G, B, A' },
    { id: 'hsla', name: 'HSLA', placeholder: 'H, S%, L%, A' }
  ];

  // 初始化颜色
  React.useEffect(() => {
    updateColor(color, format);
  }, []);

  const updateColor = (value, inputFormat) => {
    try {
      let newRgb, newHsl, newHex;

      switch (inputFormat) {
        case 'hex':
          newRgb = hexToRgb(value);
          newHsl = rgbToHsl(newRgb.r, newRgb.g, newRgb.b);
          newHex = value;
          break;
        case 'rgb':
        case 'rgba':
          newRgb = parseRgb(value);
          newHsl = rgbToHsl(newRgb.r, newRgb.g, newRgb.b);
          newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
          setAlpha(newRgb.a || 1);
          break;
        case 'hsl':
        case 'hsla':
          newHsl = parseHsl(value);
          newRgb = hslToRgb(newHsl.h, newHsl.s, newHsl.l);
          newHex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
          setAlpha(newHsl.a || 1);
          break;
        default:
          throw new Error('无效的颜色格式');
      }

      setRgb(newRgb);
      setHsl(newHsl);
      setHex(newHex);
      setColor(value);
      setFormat(inputFormat);
    } catch (error) {
      console.error('颜色转换错误:', error);
    }
  };

  const hexToRgb = (hex) => {
    hex = hex.replace(/^#/, '');
    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    const bigint = parseInt(hex, 16);
    return {
      r: (bigint >> 16) & 255,
      g: (bigint >> 8) & 255,
      b: bigint & 255
    };
  };

  const rgbToHex = (r, g, b) => {
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  const rgbToHsl = (r, g, b) => {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r:
          h = (g - b) / d + (g < b ? 6 : 0);
          break;
        case g:
          h = (b - r) / d + 2;
          break;
        case b:
          h = (r - g) / d + 4;
          break;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100)
    };
  };

  const hslToRgb = (h, s, l) => {
    s /= 100;
    l /= 100;
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;
    let r, g, b;

    if (h >= 0 && h < 60) {
      r = c; g = x; b = 0;
    } else if (h >= 60 && h < 120) {
      r = x; g = c; b = 0;
    } else if (h >= 120 && h < 180) {
      r = 0; g = c; b = x;
    } else if (h >= 180 && h < 240) {
      r = 0; g = x; b = c;
    } else if (h >= 240 && h < 300) {
      r = x; g = 0; b = c;
    } else {
      r = c; g = 0; b = x;
    }

    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255)
    };
  };

  const parseRgb = (rgbStr) => {
    const match = rgbStr.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d+(?:\.\d+)?))?\)$/);
    if (!match) throw new Error('无效的RGB格式');
    return {
      r: parseInt(match[1]),
      g: parseInt(match[2]),
      b: parseInt(match[3]),
      a: match[4] ? parseFloat(match[4]) : 1
    };
  };

  const parseHsl = (hslStr) => {
    const match = hslStr.match(/^hsla?\((\d+),\s*(\d+)%,\s*(\d+)%(?:,\s*(\d+(?:\.\d+)?))?\)$/);
    if (!match) throw new Error('无效的HSL格式');
    return {
      h: parseInt(match[1]),
      s: parseInt(match[2]),
      l: parseInt(match[3]),
      a: match[4] ? parseFloat(match[4]) : 1
    };
  };

  const handleInputChange = (e, inputFormat) => {
    updateColor(e.target.value, inputFormat);
  };

  const handleAlphaChange = (e) => {
    setAlpha(parseFloat(e.target.value));
  };

  const copyColor = (colorValue) => {
    navigator.clipboard.writeText(colorValue);
    alert('已复制颜色代码到剪贴板');
  };

  const getColorValue = (formatType) => {
    switch (formatType) {
      case 'hex':
        return hex;
      case 'rgb':
        return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
      case 'rgba':
        return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
      case 'hsl':
        return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
      case 'hsla':
        return `hsla(${hsl.h}, ${hsl.s}%, ${hsl.l}%, ${alpha})`;
      default:
        return hex;
    }
  };

  const generateRandomColor = () => {
    const randomHex = '#' + Math.floor(Math.random() * 16777215).toString(16);
    updateColor(randomHex, 'hex');
  };

  return (
    <div style={styles.container}>
      <div style={styles.previewSection}>
        <div style={styles.colorPreview}>
          <div
            style={{ ...styles.colorBox, backgroundColor: getColorValue('rgba') }}
          />
          <div style={styles.colorInfo}>
            <h3 style={styles.colorTitle}>颜色预览</h3>
            <div style={styles.colorValue}>
              {getColorValue('hex')}
            </div>
          </div>
        </div>
        <div style={styles.previewButtons}>
          <button onClick={generateRandomColor} style={styles.randomButton}>
            随机颜色
          </button>
        </div>
      </div>

      <div style={styles.conversionSection}>
        <div style={styles.formatGrid}>
          {colorFormats.map((formatItem) => (
            <div key={formatItem.id} style={styles.formatCard}>
              <div style={styles.formatHeader}>
                <h4 style={styles.formatTitle}>{formatItem.name}</h4>
                <button
                  onClick={() => copyColor(getColorValue(formatItem.id))}
                  style={styles.copyButton}
                  title="复制"
                >
                  📋
                </button>
              </div>
              <input
                type="text"
                value={getColorValue(formatItem.id)}
                onChange={(e) => handleInputChange(e, formatItem.id)}
                style={styles.formatInput}
                placeholder={formatItem.placeholder}
              />
            </div>
          ))}
        </div>

        {(format === 'rgba' || format === 'hsla' || alpha < 1) && (
          <div style={styles.alphaSection}>
            <label style={styles.alphaLabel}>透明度: {alpha.toFixed(2)}</label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={alpha}
              onChange={handleAlphaChange}
              style={styles.alphaSlider}
            />
          </div>
        )}
      </div>

      <div style={styles.colorDetails}>
        <div style={styles.detailGrid}>
          <div style={styles.detailCard}>
            <h4 style={styles.detailTitle}>RGB值</h4>
            <div style={styles.detailValue}>{rgb.r}, {rgb.g}, {rgb.b}</div>
          </div>
          <div style={styles.detailCard}>
            <h4 style={styles.detailTitle}>HSL值</h4>
            <div style={styles.detailValue}>{hsl.h}°, {hsl.s}%, {hsl.l}%</div>
          </div>
          <div style={styles.detailCard}>
            <h4 style={styles.detailTitle}>十六进制</h4>
            <div style={styles.detailValue}>{hex}</div>
          </div>
          <div style={styles.detailCard}>
            <h4 style={styles.detailTitle}>CSS变量</h4>
            <div style={styles.detailValue}>--color: {hex};</div>
          </div>
        </div>
      </div>

      <div style={styles.infoSection}>
        <h3 style={styles.infoTitle}>颜色格式说明</h3>
        <div style={styles.infoGrid}>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>HEX</h4>
            <p style={styles.infoCardDescription}>十六进制颜色代码，格式为 #RRGGBB 或 #RGB</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>RGB</h4>
            <p style={styles.infoCardDescription}>红绿蓝颜色模型，格式为 rgb(R, G, B)</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>HSL</h4>
            <p style={styles.infoCardDescription}>色相饱和度亮度模型，格式为 hsl(H, S%, L%)</p>
          </div>
          <div style={styles.infoCard}>
            <h4 style={styles.infoCardTitle}>RGBA/HSLA</h4>
            <p style={styles.infoCardDescription}>带透明度的颜色格式，A 值范围 0-1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  previewSection: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    padding: '20px',
    borderRadius: '12px',
    border: '1px solid'
  },
  colorPreview: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flex: 1
  },
  colorBox: {
    width: '120px',
    height: '120px',
    borderRadius: '12px',
    border: '2px solid',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
  },
  colorInfo: {
    flex: 1
  },
  colorTitle: {
    fontSize: '18px',
    fontWeight: 600,
    margin: '0 0 8px 0'
  },
  colorValue: {
    fontSize: '24px',
    fontWeight: 700,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  previewButtons: {
    display: 'flex',
    gap: '8px'
  },
  randomButton: {
    padding: '10px 20px',
    borderRadius: '8px',
    border: '1px solid',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    backgroundColor: 'transparent'
  },
  conversionSection: {
    borderRadius: '12px',
    border: '1px solid',
    padding: '20px'
  },
  formatGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginBottom: '20px'
  },
  formatCard: {
    borderRadius: '8px',
    border: '1px solid'
  },
  formatHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '8px 12px',
    borderBottom: '1px solid'
  },
  formatTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: 0
  },
  copyButton: {
    width: '32px',
    height: '32px',
    borderRadius: '6px',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent'
  },
  formatInput: {
    width: '100%',
    padding: '12px',
    borderRadius: '0 0 8px 8px',
    border: 'none',
    fontSize: '14px',
    fontFamily: 'Consolas, Monaco, "Courier New", monospace',
    backgroundColor: 'transparent'
  },
  alphaSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  alphaLabel: {
    fontSize: '14px',
    fontWeight: 500
  },
  alphaSlider: {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    outline: 'none',
    cursor: 'pointer'
  },
  colorDetails: {
    borderRadius: '12px',
    border: '1px solid',
    padding: '20px'
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px'
  },
  detailCard: {
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid'
  },
  detailTitle: {
    fontSize: '14px',
    fontWeight: 600,
    margin: '0 0 8px 0'
  },
  detailValue: {
    fontSize: '16px',
    fontWeight: 500,
    fontFamily: 'Consolas, Monaco, "Courier New", monospace'
  },
  infoSection: {
    borderRadius: '12px',
    border: '1px solid',
    padding: '20px'
  },
  infoTitle: {
    fontSize: '16px',
    fontWeight: 600,
    margin: '0 0 16px 0'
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
    margin: '0 0 8px 0'
  },
  infoCardDescription: {
    fontSize: '13px',
    lineHeight: '1.5'
  }
};

const getDynamicStyles = (theme) => {
  const isDark = theme === 'dark';
  return {
    previewSection: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    colorBox: {
      borderColor: isDark ? '#718096' : '#cbd5e0'
    },
    randomButton: {
      borderColor: isDark ? '#718096' : '#cbd5e0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    conversionSection: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    formatCard: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    formatHeader: {
      borderBottomColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    copyButton: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0',
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    formatInput: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    alphaSlider: {
      backgroundColor: isDark ? '#4a5568' : '#e2e8f0'
    },
    colorDetails: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    detailCard: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    detailValue: {
      color: isDark ? '#e2e8f0' : '#1a202c'
    },
    infoSection: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#2d3748' : '#ffffff'
    },
    infoCard: {
      borderColor: isDark ? '#4a5568' : '#e2e8f0',
      backgroundColor: isDark ? '#343f50' : '#f7fafc'
    },
    infoCardDescription: {
      color: isDark ? '#a0aec0' : '#718096'
    }
  };
};

const ThemedColorConverter = () => {
  const theme = localStorage.getItem('theme') || 'light';
  const dynamicStyles = getDynamicStyles(theme);
  return <ColorConverter {...dynamicStyles} />;
};

export default ThemedColorConverter;
