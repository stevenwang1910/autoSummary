import pandas as pd
import requests
import json
import os
from dotenv import load_dotenv
from typing import Dict, List, Any

# 加载环境变量
load_dotenv()

class AutoTaskAssistant:
    def __init__(self, ollama_url: str = "http://localhost:11434/api/generate"):
        self.ollama_url = ollama_url
        self.context_data = None
        self.headers = {"Content-Type": "application/json"}
        
    def load_context_data(self, context_file_path: str) -> None:
        """
        加载上下文参考数据文件
        """
        try:
            with open(context_file_path, 'r', encoding='utf-8') as f:
                self.context_data = json.load(f)
            print(f"成功加载上下文数据: {context_file_path}")
        except Exception as e:
            print(f"加载上下文数据失败: {str(e)}")
            raise
    
    def read_excel_file(self, file_path: str) -> pd.DataFrame:
        """
        读取Excel文件，支持.xls和.xlsx格式
        """
        try:
            # 自动检测文件格式
            if file_path.endswith('.xlsx'):
                df = pd.read_excel(file_path, engine='openpyxl')
            elif file_path.endswith('.xls'):
                df = pd.read_excel(file_path, engine='xlrd')
            else:
                raise ValueError("不支持的文件格式，仅支持.xls和.xlsx")
            
            # 验证必要列是否存在
            required_columns = ["任务名称", "要求", "结果"]
            for col in required_columns:
                if col not in df.columns:
                    raise ValueError(f"Excel文件缺少必要列: {col}")
            
            print(f"成功读取Excel文件: {file_path}")
            print(f"共发现 {len(df)} 个任务")
            return df
        except Exception as e:
            print(f"读取Excel文件失败: {str(e)}")
            raise
    
    def call_ollama_model(self, prompt: str, model: str = "qwen3:0.6b") -> str:
        """
        调用本地Ollama服务中的模型生成评价结果
        """
        try:
            print(f"正在调用Ollama模型: {model}")
            print(f"请求URL: {self.ollama_url}")
            
            payload = {
                "model": model,
                "prompt": prompt,
                "stream": False,
                "temperature": 0.7,
                "max_tokens": 1024
            }
            
            response = requests.post(self.ollama_url, json=payload, timeout=120)
            response.raise_for_status()
            
            print(f"模型响应状态码: {response.status_code}")
            
            result = response.json()
            print(f"模型返回结果长度: {len(result.get('response', ''))}")
            
            return result.get("response", "").strip()
        except requests.exceptions.Timeout:
            print("模型调用超时，请检查网络连接或Ollama服务状态")
            print("建议尝试以下解决方法:")
            print("1. 检查Ollama服务是否正常运行")
            print("2. 尝试使用更小的模型")
            print("3. 增加超时时间设置")
            return "模型调用超时"
        except requests.exceptions.ConnectionError:
            print("无法连接到Ollama服务，请检查服务是否启动或网络连接是否正常")
            return "无法连接到Ollama服务"
        except requests.exceptions.RequestException as e:
            print(f"调用Ollama模型失败: {str(e)}")
            if hasattr(e, 'response') and e.response is not None:
                print(f"响应内容: {e.response.text}")
            return f"模型调用失败: {str(e)}"
        except json.JSONDecodeError as e:
            print(f"解析模型响应失败: {str(e)}")
            return f"解析模型响应失败: {str(e)}" 
    
    def generate_prompt(self, task_name: str, task_requirement: str) -> str:
        """
        根据任务信息和上下文数据生成模型输入 prompt
        """
        if self.context_data:
            context_str = json.dumps(self.context_data, ensure_ascii=False, indent=2)
        else:
            context_str = "无额外上下文参考数据"
        
        prompt = f"""
        请你作为一个任务评价助手，根据以下提供的任务信息和上下文参考数据，对任务进行评价分析。
        
        上下文参考数据：
        {context_str}
        
        任务名称：{task_name}
        任务要求：{task_requirement}
        
        请你基于上述信息，对该任务进行全面、客观的评价分析，评价内容应包括但不限于：
        1. 任务的合理性和可行性分析
        2. 任务的难度和复杂度评估
        3. 任务的潜在风险和挑战
        4. 任务的优先级建议
        
        请确保评价结果准确、清晰、有条理，语言简洁明了。
        """
        
        return prompt
    
    def process_tasks(self, excel_file_path: str, context_file_path: str = None, test_mode: bool = False) -> pd.DataFrame:
        """
        批量处理Excel中的所有任务
        """
        # 加载上下文数据（如果提供）
        if context_file_path:
            self.load_context_data(context_file_path)
        
        # 读取Excel文件
        df = self.read_excel_file(excel_file_path)
        
        # 处理每个任务
        results = []
        max_tasks = 1 if test_mode else len(df)
        
        for index, row in df.iterrows():
            if index >= max_tasks:
                results.append("测试模式下未处理该任务")
                continue
                
            print(f"正在处理任务 {index + 1}/{max_tasks}: {row['任务名称']}")
            
            # 生成prompt
            prompt = self.generate_prompt(row['任务名称'], row['要求'])
            
            # 调用模型
            result = self.call_ollama_model(prompt)
            
            # 简单校验结果质量
            if not result:
                result = "模型未返回有效结果"
            elif len(result) < 50:
                result = f"模型返回结果过短，可能存在问题：{result}"
            
            results.append(result)
            print(f"任务 {index + 1} 处理完成")
        
        # 将结果写入DataFrame
        df['结果'] = results
        
        return df
    
    def save_results_to_excel(self, df: pd.DataFrame, output_file_path: str) -> None:
        """
        将处理结果保存到Excel文件
        """
        try:
            # 检查输出目录是否存在，如果不存在则创建
            import os
            output_dir = os.path.dirname(output_file_path)
            if output_dir and not os.path.exists(output_dir):
                os.makedirs(output_dir, exist_ok=True)
                print(f"已创建输出目录: {output_dir}")
            
            # 保存文件，保持原始格式
            if output_file_path.endswith('.xlsx'):
                df.to_excel(output_file_path, index=False, engine='openpyxl')
            elif output_file_path.endswith('.xls'):
                df.to_excel(output_file_path, index=False, engine='xlrd')
            else:
                raise ValueError("不支持的文件格式，仅支持.xls和.xlsx")
            
            print(f"结果已成功保存到: {output_file_path}")
        except PermissionError as e:
            print(f"保存结果到Excel失败: 权限拒绝 - {str(e)}")
            print("建议尝试以下解决方法:")
            print("1. 确保当前用户有写入输出目录的权限")
            print("2. 检查输出文件是否被其他程序占用")
            print("3. 尝试将输出文件保存到其他目录")
            raise
        except Exception as e:
            print(f"保存结果到Excel失败: {str(e)}")
            raise

def main():
    """
    主函数
    """
    import argparse
    
    parser = argparse.ArgumentParser(description="自动任务助手 - 从Excel读取任务，调用Ollama模型进行评价分析")
    parser.add_argument("--input", required=True, help="输入Excel文件路径")
    parser.add_argument("--output", required=True, help="输出Excel文件路径")
    parser.add_argument("--context", help="上下文参考数据文件路径（可选）")
    parser.add_argument("--ollama-url", default="http://localhost:11434/api/generate", help="Ollama服务地址")
    parser.add_argument("--test", action="store_true", help="测试模式，只处理第一个任务")
    
    args = parser.parse_args()
    
    try:
        # 创建助手实例
        assistant = AutoTaskAssistant(ollama_url=args.ollama_url)
        
        # 处理任务
        df = assistant.process_tasks(args.input, args.context, test_mode=args.test)
        
        # 保存结果
        assistant.save_results_to_excel(df, args.output)
        
        print("\n所有任务处理完成！")
    except Exception as e:
        print(f"程序运行失败: {str(e)}")
        exit(1)

if __name__ == "__main__":
    main()
