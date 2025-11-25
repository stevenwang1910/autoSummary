import pandas as pd

# 创建示例任务数据
data = {
    '任务名称': ['需求分析', '系统设计', '前端开发', '后端开发', '测试'],
    '要求': [
        '完成CRM系统的需求调研和文档编写，包括客户管理、销售管理、报表统计等模块',
        '完成CRM系统的架构设计、数据库设计和界面设计原型',
        '实现CRM系统的客户管理模块，包括客户信息录入、查询、编辑和删除功能',
        '实现CRM系统的销售管理模块API接口，支持销售订单的创建、查询和统计',
        '完成CRM系统的功能测试和性能测试，编写测试报告'
    ],
    '结果': ['', '', '', '', '']
}

# 创建DataFrame并写入Excel文件
df = pd.DataFrame(data)
df.to_excel('example_tasks.xlsx', index=False, engine='openpyxl')

print('已成功创建正确格式的example_tasks.xlsx文件')