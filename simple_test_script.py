import subprocess
import re
from typing import List

def run_command(command: str):
    """运行命令并返回结果"""
    try:
        result = subprocess.run(command, shell=True, capture_output=True, text=True)
        return result.returncode, result.stdout, result.stderr
    except Exception as e:
        return -1, "", str(e)

def get_all_branches() -> List[str]:
    """获取所有分支列表（包括本地和远程）"""
    code, stdout, stderr = run_command("git branch -a")
    if code != 0:
        print(f"警告: 获取分支列表失败: {stderr}")
        return []
    
    branches = []
    lines = stdout.strip().split('\n')
    
    for line in lines:
        # 移除前面的空格和星号
        branch = line.strip().lstrip('* ').strip()
        
        # 过滤掉HEAD引用和主要分支
        if (not branch.startswith('remotes/HEAD ->') and 
            not branch.startswith('HEAD ->') and 
            branch != 'HEAD' and 
            branch != 'main' and 
            branch != 'master'):
            
            # 处理远程分支，移除"remotes/origin/"前缀
            if branch.startswith('remotes/origin/'):
                branch = branch[len('remotes/origin/'):]
            
            # 再次检查处理后的分支名是否符合要求
            if (not branch.startswith('HEAD ->') and 
                branch != 'HEAD' and 
                branch != 'main' and 
                branch != 'master'):
                branches.append(branch)
    
    # 去除重复的分支名，保留唯一值
    unique_branches = list(set(branches))
    return unique_branches

def find_latest_t_branch(branches: List[str]) -> int:
    """查找最新的"t"分支编号"""
    max_number = 0
    t_branch_pattern = re.compile(r'^t(\d{2})$')  # 匹配t01, t02, ..., t99格式
    
    for branch in branches:
        match = t_branch_pattern.match(branch)
        if match:
            number = int(match.group(1))
            max_number = max(max_number, number)
    
    return max_number

# 主程序
if __name__ == "__main__":
    print("获取所有分支...")
    branches = get_all_branches()
    print(f"所有分支: {branches}")
    
    latest_number = find_latest_t_branch(branches)
    print(f"最新的t分支编号: t{latest_number:02d}")
    
    new_number = latest_number + 1
    new_branch = f"t{new_number:02d}"
    print(f"下一个将要创建的分支: {new_branch}")