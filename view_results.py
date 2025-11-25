import pandas as pd

def view_excel_results(file_path):
    """
    读取并显示Excel文件的内容
    """
    try:
        # 读取Excel文件
        if file_path.endswith('.xlsx'):
            df = pd.read_excel(file_path, engine='openpyxl')
        elif file_path.endswith('.xls'):
            df = pd.read_excel(file_path, engine='xlrd')
        else:
            raise ValueError("不支持的文件格式，仅支持.xls和.xlsx")
        
        print(f"成功读取Excel文件: {file_path}")
        print(f"文件包含 {len(df)} 行数据")
        print("\n文件内容:")
        print(df)
        
        # 显示每个任务的结果
        print("\n任务结果详情:")
        for index, row in df.iterrows():
            print(f"\n任务 {index + 1}: {row['任务名称']}")
            print(f"要求: {row['要求']}")
            print(f"结果: {row['结果']}")
            
    except Exception as e:
        print(f"读取Excel文件失败: {str(e)}")

if __name__ == "__main__":
    view_excel_results('results.xlsx')