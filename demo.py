#!/usr/bin/env python3
"""
演示脚本，展示自动任务助手的功能
"""

import os
import sys
import pandas as pd
from main import AutoTaskAssistant

def create_demo_data():
    """创建演示数据"""
    # 创建演示任务Excel文件
    demo_tasks = {
        "任务名称": [
            "需求分析",
            "系统设计", 
            "前端开发",
            "后端开发",
            "测试"
        ],
        "要求": [
            "完成CRM系统的需求调研和文档编写，包括客户管理、销售管理、报表统计等模块",
            "完成CRM系统的架构设计、数据库设计和界面设计原型",
            "实现CRM系统的客户管理模块，包括客户信息录入、查询、编辑和删除功能",
            "实现CRM系统的销售管理模块API接口，支持销售订单的创建、查询和统计",
            "完成CRM系统的功能测试和性能测试，编写测试报告"
        ],
        "结果": ["", "", "", "", ""]
    }
    
    df = pd.DataFrame(demo_tasks)
    df.to_excel("demo_tasks.xlsx", index=False, engine='openpyxl')
    print("创建演示任务文件: demo_tasks.xlsx")
    
    # 创建演示上下文数据文件
    demo_context = {
        "项目背景": "这是一个为小型企业开发的CRM系统项目，旨在帮助企业管理客户信息和销售流程",
        "项目周期": "预计6个月完成，分为需求分析、设计、开发、测试和上线五个阶段",
        "资源情况": {
            "开发团队": "5人（2名前端，2名后端，1名测试）",
            "预算": "50万元人民币",
            "技术栈": "前端使用React，后端使用Spring Boot，数据库使用MySQL"
        },
        "评价标准": {
            "合理性": "任务是否符合项目目标和业务需求",
            "可行性": "任务是否在现有资源和时间范围内可完成",
            "难度": "任务的技术复杂度和学习成本",
            "优先级": "任务对项目进度和质量的影响程度"
        }
    }
    
    import json
    with open("demo_context.json", 'w', encoding='utf-8') as f:
        json.dump(demo_context, f, ensure_ascii=False, indent=2)
    print("创建演示上下文文件: demo_context.json")

def run_demo():
    """运行演示"""
    print("=== 自动任务助手演示 ===\n")
    
    # 创建演示数据
    create_demo_data()
    
    print("\n=== 开始处理任务 ===\n")
    
    # 创建助手实例
    assistant = AutoTaskAssistant()
    
    # 处理任务（不带上下文）
    print("1. 不带上下文参考数据处理任务:")
    df1 = assistant.process_tasks("demo_tasks.xlsx")
    assistant.save_results_to_excel(df1, "demo_results_without_context.xlsx")
    print("结果已保存到: demo_results_without_context.xlsx")
    
    print("\n2. 带上下文参考数据处理任务:")
    df2 = assistant.process_tasks("demo_tasks.xlsx", "demo_context.json")
    assistant.save_results_to_excel(df2, "demo_results_with_context.xlsx")
    print("结果已保存到: demo_results_with_context.xlsx")
    
    print("\n=== 演示完成 ===\n")
    print("请查看生成的Excel文件，比较带上下文和不带上下文的评价结果差异。")
    print("\n注意：")
    print("- 带上下文的评价结果通常更准确，因为模型参考了项目的具体信息")
    print("- 您可以根据实际需求修改上下文数据文件")
    print("- 您可以添加更多任务到输入Excel文件中")

def show_results():
    """显示部分结果示例"""
    print("\n=== 结果示例 ===\n")
    
    # 读取带上下文的结果
    if os.path.exists("demo_results_with_context.xlsx"):
        df = pd.read_excel("demo_results_with_context.xlsx", engine='openpyxl')
        
        print("任务名称: 需求分析")
        print("要求: " + df.iloc[0]["要求"])
        print("评价结果: " + df.iloc[0]["结果"][:200] + "...")
        
        print("\n任务名称: 前端开发")
        print("要求: " + df.iloc[2]["要求"])
        print("评价结果: " + df.iloc[2]["结果"][:200] + "...")

def main():
    """主函数"""
    import argparse
    
    parser = argparse.ArgumentParser(description="自动任务助手演示")
    parser.add_argument("--create-only", action="store_true", help="仅创建演示数据，不运行处理")
    parser.add_argument("--show-results", action="store_true", help="显示已生成的结果示例")
    
    args = parser.parse_args()
    
    if args.create_only:
        create_demo_data()
        print("演示数据已创建完成！")
    elif args.show_results:
        show_results()
    else:
        run_demo()

if __name__ == "__main__":
    main()
