# 自动任务助手

一个功能完整的自动任务助手应用程序，能够从Excel文件中读取任务数据，调用本地部署的Ollama服务中的qwen3:0.6b大模型对任务进行评价分析，并将结果写入Excel文件。

## 功能特性

1. **Excel文件读写**：支持.xls和.xlsx格式的Excel文件读取与写入
2. **Ollama模型调用**：与本地Ollama服务通信，调用qwen3:0.6b模型进行任务评价
3. **上下文参考**：支持加载外部上下文参考数据文件，提高评价准确性
4. **批量处理**：支持对Excel中所有任务行进行连续处理
5. **错误处理**：包含文件读写错误、API调用失败、数据格式异常等情况的处理
6. **结果校验**：对生成的评价结果质量进行基本校验，确保结果有效性

## 技术要求

- Python 3.8+
- 本地部署的Ollama服务（已安装qwen3:0.6b模型）

## 安装步骤

1. 克隆项目到本地：
```bash
git clone <repository-url>
cd autoSummary
```

2. 安装依赖包：
```bash
pip install -r requirements.txt
```

3. 配置环境变量（可选）：
   - 复制`.env.example`文件为`.env`
   - 根据实际情况修改Ollama服务地址和模型名称

## 使用方法

### 基本使用

```bash
python main.py --input example_tasks.xlsx --output results.xlsx
```

### 带上下文参考数据

```bash
python main.py --input example_tasks.xlsx --output results.xlsx --context context_example.json
```

### 自定义Ollama服务地址

```bash
python main.py --input example_tasks.xlsx --output results.xlsx --ollama-url http://localhost:11434/api/generate
```

## 参数说明

- `--input`：输入Excel文件路径（必填）
- `--output`：输出Excel文件路径（必填）
- `--context`：上下文参考数据文件路径（可选）
- `--ollama-url`：Ollama服务地址（可选，默认：http://localhost:11434/api/generate）

## 文件格式要求

### Excel文件

输入Excel文件必须包含以下三列：
- **任务名称**：任务的名称
- **要求**：任务的具体要求和描述
- **结果**：用于存储模型生成的评价结果（程序会自动填充）

### 上下文参考数据文件

上下文参考数据文件为JSON格式，用于提供模型评价时的参考信息，例如项目背景、资源情况、评价标准等。示例格式如下：

```json
{
  "项目背景": "这是一个软件开发项目...",
  "资源情况": {
    "开发团队": 5人,
    "预算": 50万元
  },
  "评价标准": {
    "合理性": "任务是否符合项目目标...",
    "可行性": "任务是否在资源范围内可完成..."
  }
}
```

## 示例文件

项目中提供了以下示例文件：
- `example_tasks.xlsx`：示例任务Excel文件
- `context_example.json`：示例上下文参考数据文件

## 注意事项

1. 确保本地Ollama服务已启动，并且已安装qwen3:0.6b模型
   - 启动Ollama服务：`ollama serve`
   - 安装模型：`ollama pull qwen3:0.6b`

2. Excel文件路径和上下文文件路径请使用绝对路径或相对路径

3. 模型调用可能需要一定时间，请耐心等待

4. 如果模型返回结果过短或为空，程序会自动标记为无效结果

## 错误处理

程序会处理以下常见错误：
- Excel文件不存在或格式错误
- 缺少必要的列（任务名称、要求、结果）
- Ollama服务连接失败
- 模型调用超时
- 上下文数据文件格式错误

## 开发说明

### 项目结构

```
autoSummary/
├── main.py              # 主程序文件
├── auto_git_workflow.py # 自动化Git工作流程脚本
├── README_GIT_WORKFLOW.md # Git工作流程脚本说明文档
├── requirements.txt     # 依赖配置文件
├── .env.example        # 环境变量示例文件
├── context_example.json # 上下文参考数据示例
├── example_tasks.xlsx  # 示例任务Excel文件
├── README.md           # 项目说明文档
├── LICENSE             # 许可证文件
└── .gitignore          # Git忽略文件
```

### 主要类和方法

- `AutoTaskAssistant`：主要的任务处理类
  - `load_context_data()`：加载上下文参考数据
  - `read_excel_file()`：读取Excel文件
  - `call_ollama_model()`：调用Ollama模型
  - `generate_prompt()`：生成模型输入prompt
  - `process_tasks()`：批量处理任务
  - `save_results_to_excel()`：保存结果到Excel

## 自动化Git工作流程

项目包含一个自动化Git工作流程脚本 `auto_git_workflow.py`，用于简化以"t"开头的分支管理。

### 功能特性

1. 自动拉取所有远程分支信息
2. 查找最新的"t"分支编号（t01-t99）
3. 自动创建新的"t"分支（编号递增）
4. 提交所有代码更改
5. 推送分支到远程仓库
6. 自动创建Pull Request到main或master分支

### 使用方法

```bash
python auto_git_workflow.py "CN-123: 添加新功能"
```

更多详细信息请查看 [README_GIT_WORKFLOW.md](README_GIT_WORKFLOW.md) 文件。

## 许可证

MIT License
