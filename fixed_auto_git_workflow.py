#!/usr/bin/env python3
# -*- coding: utf-8 -*-

"""
自动化Git工作流程脚本
功能：
1. 自动拉取远程分支信息
2. 查找最新的"t"分支编号（格式：t01, t02, ...）
3. 创建新的"t"分支（编号自动递增）
4. 提交所有代码更改
5. 推送新分支到远程仓库
6. 创建Pull Request到main或master分支
"""

import argparse
import subprocess
import sys
import re
from typing import List, Optional

def run_command(command: str):
    """运行命令并返回结果"""
    try:
        result = subprocess.run(command, shell=True, capture_output=True, text=True)
        return result.returncode, result.stdout, result.stderr
    except Exception as e:
        return -1, "", str(e)

def fetch_remote_branches() -> bool:
    """拉取所有远程分支信息"""
    print("正在拉取远程分支信息...")
    code, stdout, stderr = run_command("git fetch --all")
    if code != 0:
        print(f"拉取远程分支信息失败: {stderr}")
        return False
    
    print("成功拉取远程分支信息")
    return True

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

def create_new_t_branch(latest_number: int) -> Optional[str]:
    """创建新的"t"分支（编号自动递增）"""
    new_number = latest_number + 1
    
    # 检查编号是否超出范围
    if new_number > 99:
        print("错误: 分支编号已达到最大值(t99)")
        return None
    
    # 格式化新分支名
    new_branch_name = f"t{new_number:02d}"
    
    # 创建并切换到新分支
    print(f"正在创建新分支: {new_branch_name}")
    code, stdout, stderr = run_command(f"git checkout -b {new_branch_name}")
    if code != 0:
        print(f"创建分支失败: {stderr}")
        return None
    
    print(f"成功创建并切换到新分支: {new_branch_name}")
    return new_branch_name

def commit_all_changes(pr_title: str) -> bool:
    """提交所有代码更改"""
    print("正在添加所有更改...")
    code, stdout, stderr = run_command("git add .")
    if code != 0:
        print(f"添加更改失败: {stderr}")
        return False
    
    print("正在提交更改...")
    # 使用PR标题作为提交信息
    commit_message = pr_title
    code, stdout, stderr = run_command(f'git commit -m "{commit_message}"')
    if code != 0:
        # 如果没有更改需要提交，git会返回非零状态码
        if "nothing to commit" in stderr:
            print("没有更改需要提交")
            return True
        else:
            print(f"提交更改失败: {stderr}")
            return False
    
    print("成功提交所有更改")
    return True

def push_branch(branch_name: str) -> bool:
    """推送分支到远程仓库"""
    print(f"正在推送分支 {branch_name} 到远程仓库...")
    code, stdout, stderr = run_command(f"git push origin {branch_name}")
    if code != 0:
        print(f"推送分支失败: {stderr}")
        return False
    
    print(f"成功推送分支 {branch_name} 到远程仓库")
    return True

def create_pull_request(branch_name: str, pr_title: str) -> bool:
    """创建Pull Request到main或master分支"""
    # 首先检查是否存在main分支
    code, stdout, stderr = run_command("git rev-parse --verify main")
    if code == 0:
        base_branch = "main"
    else:
        # 检查是否存在master分支
        code, stdout, stderr = run_command("git rev-parse --verify master")
        if code == 0:
            base_branch = "master"
        else:
            print("错误: 未找到main或master分支")
            return False
    
    print(f"正在创建从 {branch_name} 到 {base_branch} 的Pull Request...")
    
    # 尝试使用gh命令创建PR（GitHub CLI）
    pr_command = f'gh pr create --title "{pr_title}" --body "自动创建的PR" --base {base_branch} --head {branch_name}'
    code, stdout, stderr = run_command(pr_command)
    
    if code != 0:
        # 如果gh命令不可用，提供手动创建PR的说明
        print("警告: 无法自动创建PR，请手动创建:")
        print(f"1. 访问仓库页面")
        print(f"2. 创建从 {branch_name} 到 {base_branch} 的PR")
        print(f"3. PR标题: {pr_title}")
        print(f"4. PR描述: 自动创建的PR")
        return False
    
    print("成功创建Pull Request")
    return True

def main():
    """主函数"""
    parser = argparse.ArgumentParser(description="自动化Git工作流程脚本")
    parser.add_argument("title", help="PR标题（必须以CN开头）")
    parser.add_argument("--dry-run", action="store_true", help="仅显示将要执行的操作，不实际执行")
    
    args = parser.parse_args()
    
    # 检查PR标题是否以CN开头
    if not args.title.startswith("CN"):
        print("错误: PR标题必须以CN开头")
        sys.exit(1)
    
    pr_title = args.title
    dry_run = args.dry_run
    
    if dry_run:
        print("[DRY RUN] 以下操作将被执行:")
    
    # 1. 拉取所有远程分支信息
    if not dry_run:
        if not fetch_remote_branches():
            sys.exit(1)
    else:
        print("1. 拉取所有远程分支信息")
    
    # 2. 获取所有分支列表（包括本地和远程）
    branches = get_all_branches()
    if not branches:
        print("警告: 未能获取任何分支")
        branches = []  # 使用空列表作为后备
    if dry_run:
        print("2. 获取所有分支列表（包括本地和远程）")
    
    # 3. 查找最新的"t"分支编号
    latest_number = find_latest_t_branch(branches)
    if not dry_run:
        print(f"最新的t分支编号: t{latest_number:02d}")
    else:
        print(f"3. 查找最新的t分支编号: t{latest_number:02d}")
    
    # 4. 创建新的"t"分支
    if not dry_run:
        new_branch = create_new_t_branch(latest_number)
        if not new_branch:
            sys.exit(1)
    else:
        new_number = min(latest_number + 1, 99)
        new_branch = f"t{new_number:02d}"
        print(f"4. 创建新分支: {new_branch}")
    
    # 5. 提交所有代码更改
    if not dry_run:
        if not commit_all_changes(pr_title):
            sys.exit(1)
    else:
        print("5. 提交所有代码更改")
    
    # 6. 推送分支到远程仓库
    if not dry_run:
        if not push_branch(new_branch):
            sys.exit(1)
    else:
        print(f"6. 推送分支 {new_branch} 到远程仓库")
    
    # 7. 创建Pull Request
    if not dry_run:
        if not create_pull_request(new_branch, pr_title):
            print("提示: 请手动创建PR")
    else:
        print(f"7. 创建从 {new_branch} 到main/master 的Pull Request")
    
    if not dry_run:
        print("自动化Git工作流程执行完成!")
    else:
        print("[DRY RUN] 完成")

if __name__ == "__main__":
    main()