#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import subprocess
import re
from typing import List, Optional

def run_command(command: str, cwd: Optional[str] = None) -> tuple[int, str, str]:
    """执行shell命令并返回结果"""
    try:
        result = subprocess.run(
            command, 
            shell=True, 
            capture_output=True, 
            text=True, 
            cwd=cwd,
            encoding='utf-8'
        )
        return result.returncode, result.stdout.strip(), result.stderr.strip()
    except Exception as e:
        return -1, "", str(e)

def get_all_branches() -> List[str]:
    """获取所有分支列表（包括本地和远程）"""
    code, stdout, stderr = run_command("git branch -a")
    if code != 0:
        print(f"获取分支列表失败: {stderr}")
        return []
    
    branches = []
    for line in stdout.split('\n'):
        branch = line.strip()
        print(f"原始分支名: '{branch}'")  # 调试信息
        # 移除星号和空格
        if branch.startswith('*'):
            branch = branch[1:].strip()
        
        # 处理远程分支，移除origin/前缀
        if branch.startswith('remotes/origin/'):
            branch = branch[15:]  # 移除"remotes/origin/"前缀
        elif branch.startswith('origin/'):
            branch = branch[7:]  # 兼容只显示origin/的情况
        
        # 跳过HEAD引用
        if branch != 'HEAD -> main' and branch != 'HEAD -> master' and branch != 'HEAD':
            if branch:  # 确保不是空字符串
                branches.append(branch)
                print(f"处理后分支名: '{branch}'")  # 调试信息
    
    return branches

def find_latest_t_branch(branches: List[str]) -> int:
    """查找最新的"t"分支编号"""
    max_number = 0
    t_branch_pattern = re.compile(r'^t(\d{2})$')  # 匹配t01, t02, ..., t99格式
    
    print("所有分支:", branches)  # 调试信息
    
    for branch in branches:
        match = t_branch_pattern.match(branch)
        if match:
            number = int(match.group(1))
            print(f"匹配到t分支: {branch}, 编号: {number}")  # 调试信息
            max_number = max(max_number, number)
    
    return max_number

# 主程序
if __name__ == "__main__":
    branches = get_all_branches()
    print("\n最终分支列表:", branches)
    latest_number = find_latest_t_branch(branches)
    print(f"\n最新的t分支编号: t{latest_number:02d}")