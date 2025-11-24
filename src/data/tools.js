import CodeFormatter from '../components/tools/CodeFormatter';
import JsonXmlConverter from '../components/tools/JsonXmlConverter';
import RegexTester from '../components/tools/RegexTester';
import TimestampConverter from '../components/tools/TimestampConverter';
import UuidGenerator from '../components/tools/UuidGenerator';
import HashCalculator from '../components/tools/HashCalculator';
import ApiTester from '../components/tools/ApiTester';
import WebSocketTester from '../components/tools/WebSocketTester';
import ColorConverter from '../components/tools/ColorConverter';

export const tools = [
  {
    id: 'code-formatter',
    name: '代码格式化',
    description: '支持多种编程语言的代码格式化与美化',
    category: '代码工具',
    tags: ['代码', '格式化', '美化', '编程'],
    component: CodeFormatter
  },
  {
    id: 'json-xml-converter',
    name: 'JSON/XML转换',
    description: '支持JSON与XML之间的双向转换及格式化',
    category: '数据工具',
    tags: ['JSON', 'XML', '转换', '格式化'],
    component: JsonXmlConverter
  },
  {
    id: 'regex-tester',
    name: '正则表达式测试',
    description: '提供语法高亮、匹配结果实时预览及常用正则模板',
    category: '文本工具',
    tags: ['正则', 'regex', '测试', '匹配'],
    component: RegexTester
  },
  {
    id: 'timestamp-converter',
    name: '时间戳转换',
    description: '支持多种时间格式与时间戳之间的互转',
    category: '时间工具',
    tags: ['时间戳', '时间', '转换', '格式化'],
    component: TimestampConverter
  },
  {
    id: 'uuid-generator',
    name: 'UUID生成',
    description: '支持多种UUID版本及自定义格式',
    category: '生成工具',
    tags: ['UUID', '生成', '随机', '唯一'],
    component: UuidGenerator
  },
  {
    id: 'hash-calculator',
    name: '哈希计算',
    description: '支持MD5、SHA系列等多种加密算法',
    category: '加密工具',
    tags: ['哈希', '加密', 'MD5', 'SHA'],
    component: HashCalculator
  },
  {
    id: 'api-tester',
    name: 'API接口测试',
    description: '支持GET/POST等请求方法、请求头/参数配置及响应分析',
    category: '网络工具',
    tags: ['API', '接口', '测试', 'HTTP'],
    component: ApiTester
  },
  {
    id: 'websocket-tester',
    name: 'WebSocket测试',
    description: '支持连接管理、消息发送与接收监控',
    category: '网络工具',
    tags: ['WebSocket', 'WS', '测试', '实时'],
    component: WebSocketTester
  },
  {
    id: 'color-converter',
    name: '颜色代码转换',
    description: '支持RGB、HEX、HSL等格式互转及颜色预览',
    category: '设计工具',
    tags: ['颜色', 'RGB', 'HEX', 'HSL', '转换'],
    component: ColorConverter
  }
];
