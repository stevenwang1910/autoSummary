#!/usr/bin/env python3
"""
测试脚本，用于验证自动任务助手的基本功能
"""

import os
import sys
import pandas as pd
from main import AutoTaskAssistant

def test_excel_read_write():
    """测试Excel文件读写功能"""
    print("测试Excel文件读写功能...")
    
    # 创建测试数据
    test_data = {
        "任务名称": ["测试任务1", "测试任务2"],
        "要求": ["这是第一个测试任务的要求", "这是第二个测试任务的要求"],
        "结果": ["", ""]
    }
    
    df = pd.DataFrame(test_data)
    
    # 保存到Excel
    test_file = "test_excel.xlsx"
    df.to_excel(test_file, index=False, engine='openpyxl')
    print(f"创建测试Excel文件: {test_file}")
    
    # 读取Excel
    assistant = AutoTaskAssistant()
    read_df = assistant.read_excel_file(test_file)
    print(f"读取到 {len(read_df)} 行数据")
    
    # 验证数据
    assert len(read_df) == 2
    assert list(read_df.columns) == ["任务名称", "要求", "结果"]
    assert read_df.iloc[0]["任务名称"] == "测试任务1"
    
    # 删除测试文件
    os.remove(test_file)
    print("Excel文件读写测试通过!")

def test_context_loading():
    """测试上下文数据加载功能"""
    print("\n测试上下文数据加载功能...")
    
    # 创建测试上下文文件
    test_context = {
        "项目背景": "这是一个测试项目",
        "资源情况": {"团队规模": "3人"}
    }
    
    import json
    context_file = "test_context.json"
    with open(context_file, 'w', encoding='utf-8') as f:
        json.dump(test_context, f)
    
    # 加载上下文
    assistant = AutoTaskAssistant()
    assistant.load_context_data(context_file)
    
    # 验证加载结果
    assert assistant.context_data == test_context
    print("上下文数据加载测试通过!")
    
    # 删除测试文件
    os.remove(context_file)

def test_prompt_generation():
    """测试prompt生成功能"""
    print("\n测试prompt生成功能...")
    
    assistant = AutoTaskAssistant()
    
    # 测试无上下文的情况
    prompt1 = assistant.generate_prompt("测试任务", "测试要求")
    assert "测试任务" in prompt1
    assert "测试要求" in prompt1
    assert "无额外上下文参考数据" in prompt1
    print("无上下文prompt生成测试通过!")
    
    # 测试有上下文的情况
    assistant.context_data = {"项目背景": "测试项目"}
    prompt2 = assistant.generate_prompt("测试任务", "测试要求")
    assert "测试项目" in prompt2
    print("有上下文prompt生成测试通过!")

def test_ollama_connection():
    """测试Ollama服务连接（可选，需要Ollama服务已启动）"""
    print("\n测试Ollama服务连接...")
    
    assistant = AutoTaskAssistant()
    
    try:
        # 尝试调用模型（使用简单prompt）
        result = assistant.call_ollama_model("你好", model="qwen3:0.6b")
        if result:
            print(f"Ollama服务连接成功，模型返回: {result[:50]}...")
            print("Ollama服务连接测试通过!")
        else:
            print("Ollama服务连接失败，模型未返回结果")
    except Exception as e:
        print(f"Ollama服务连接失败: {str(e)}")
        print("注意：如果Ollama服务未启动或未安装qwen3:0.6b模型，此测试会失败")

def main():
    """运行所有测试"""
    print("开始运行自动任务助手测试...\n")
    
    try:
        test_excel_read_write()
        test_context_loading()
        test_prompt_generation()
        
        # 询问是否测试Ollama连接
        response = input("\n是否测试Ollama服务连接？(y/n): ")
        if response.lower() == 'y':
            test_ollama_connection()
        
        print("\n所有测试完成!")
    except Exception as e:
        print(f"\n测试失败: {str(e)}")
        sys.exit(1)

if __name__ == "__main__":
    main()
