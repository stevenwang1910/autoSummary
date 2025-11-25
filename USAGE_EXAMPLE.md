# 使用示例

本文档提供了自动任务助手的详细使用示例，帮助用户快速上手。

## 准备工作

1. **安装Ollama服务**：
   - 下载并安装Ollama：https://ollama.com/
   - 启动Ollama服务：`ollama serve`
   - 安装qwen3:0.6b模型：`ollama pull qwen3:0.6b`

2. **安装依赖包**：
```bash
pip install -r requirements.txt
```

## 示例一：基本使用

### 1. 创建输入Excel文件

创建一个名为`tasks.xlsx`的Excel文件，包含以下内容：

| 任务名称       | 要求                                                                 | 结果 |
|----------------|----------------------------------------------------------------------|------|
| 需求分析       | 完成CRM系统的需求调研和文档编写，包括客户管理、销售管理、报表统计等模块 |      |
| 系统设计       | 完成CRM系统的架构设计、数据库设计和界面设计原型                       |      |
| 前端开发       | 实现CRM系统的客户管理模块，包括客户信息录入、查询、编辑和删除功能       |      |

### 2. 运行程序

```bash
python main.py --input tasks.xlsx --output results.xlsx
```

### 3. 查看结果

程序运行完成后，会生成一个名为`results.xlsx`的Excel文件，其中"结果"列已经填充了模型生成的评价分析。

## 示例二：带上下文参考数据

### 1. 创建上下文参考数据文件

创建一个名为`context.json`的JSON文件，包含以下内容：

```json
{
  "项目背景": "这是一个为小型企业开发的CRM系统项目，预算50万元，周期6个月",
  "开发团队": "5人团队（2前端，2后端，1测试）",
  "技术栈": "React + Spring Boot + MySQL",
  "评价标准": {
    "合理性": "任务是否符合项目目标和业务需求",
    "可行性": "任务是否在现有资源和时间范围内可完成",
    "优先级": "任务对项目进度的影响程度"
  }
}
```

### 2. 运行程序

```bash
python main.py --input tasks.xlsx --output results_with_context.xlsx --context context.json
```

### 3. 查看结果

生成的`results_with_context.xlsx`文件中的评价结果会更加准确，因为模型参考了提供的上下文信息。

## 示例三：自定义Ollama服务地址

如果Ollama服务运行在非默认地址，可以使用`--ollama-url`参数指定：

```bash
python main.py --input tasks.xlsx --output results.xlsx --ollama-url http://localhost:11434/api/generate
```

## 常见问题

### 1. Ollama服务连接失败

- 确保Ollama服务已启动：`ollama serve`
- 确保Ollama服务地址正确
- 确保防火墙允许访问Ollama服务端口（默认11434）

### 2. 模型未找到

- 确保已安装qwen3:0.6b模型：`ollama pull qwen3:0.6b`
- 可以使用`ollama list`命令查看已安装的模型

### 3. Excel文件读取失败

- 确保Excel文件格式正确（.xls或.xlsx）
- 确保Excel文件包含必要的列："任务名称"、"要求"、"结果"
- 确保文件路径正确，没有特殊字符

### 4. 模型返回结果质量不高

- 提供更详细的上下文参考数据
- 优化任务要求的描述，使其更具体、清晰
- 尝试使用更大的模型（如果可用）

## 高级用法

### 1. 批量处理多个Excel文件

可以编写一个简单的脚本来批量处理多个Excel文件：

```python
import os
from main import AutoTaskAssistant

def batch_process(input_dir, output_dir, context_file=None):
    # 创建输出目录
    os.makedirs(output_dir, exist_ok=True)
    
    # 创建助手实例
    assistant = AutoTaskAssistant()
    
    # 加载上下文数据
    if context_file:
        assistant.load_context_data(context_file)
    
    # 遍历输入目录中的所有Excel文件
    for filename in os.listdir(input_dir):
        if filename.endswith('.xlsx') or filename.endswith('.xls'):
            input_path = os.path.join(input_dir, filename)
            output_path = os.path.join(output_dir, f"result_{filename}")
            
            print(f"处理文件: {input_path}")
            
            # 处理任务
            df = assistant.process_tasks(input_path)
            
            # 保存结果
            assistant.save_results_to_excel(df, output_path)
            
            print(f"结果保存到: {output_path}")

if __name__ == "__main__":
    batch_process("input_tasks", "output_results", "context.json")
```

### 2. 自定义模型prompt

可以修改`generate_prompt`方法来定制模型的输入格式：

```python
def generate_prompt(self, task_name: str, task_requirement: str) -> str:
    prompt = f"""
    请你作为一个专业的项目管理师，对以下任务进行评价：
    
    任务名称：{task_name}
    任务要求：{task_requirement}
    
    评价维度：
    1. 任务的必要性
    2. 任务的可行性
    3. 任务的风险
    4. 任务的优先级
    
    请用简洁的语言给出评价结果。
    """
    
    return prompt
```

## 性能优化建议

1. **批量处理**：一次性处理多个任务，减少模型调用的 overhead
2. **异步处理**：可以使用异步请求库（如aiohttp）来并行调用模型
3. **模型缓存**：对相同的任务要求缓存模型结果，避免重复调用
4. **资源管理**：根据系统资源情况调整并发数，避免资源耗尽

## 结果示例

以下是模型生成的评价结果示例：

> **任务名称**：需求分析
> **评价结果**：
> 1. 合理性：该任务是CRM系统开发的基础，直接影响后续开发的方向和质量，具有很高的合理性。
> 2. 可行性：需求分析任务主要依赖人力资源，在现有5人团队的情况下可以完成。
> 3. 难度：中等，需要对业务需求有深入理解，并能将其转化为技术需求。
> 4. 优先级：高，是所有后续任务的基础，建议优先完成。

> **任务名称**：前端开发
> **评价结果**：
> 1. 合理性：客户管理模块是CRM系统的核心功能之一，具有很高的合理性。
> 2. 可行性：前端开发任务可以由2名前端工程师完成，在技术栈范围内。
> 3. 难度：中等，需要实现复杂的表单交互和数据展示功能。
> 4. 优先级：中高，在需求分析和系统设计完成后即可开始。
