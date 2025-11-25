import subprocess
import re
import sys


def run(cmd, allow_fail=False):
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0 and not allow_fail:
        print(result.stdout)
        print(result.stderr)
        raise RuntimeError(f"Command failed: {cmd}")
    return result.stdout.strip()


def get_all_t_branches():
    output = run("git branch -a")
    branches = re.findall(r"(?:remotes/origin/|remotes/)?(t\\d{2})", output)
    return sorted(set(branches)) if branches else []


def get_next_t_branch():
    branches = get_all_t_branches()
    if not branches:
        return "t01"
    numbers = sorted(int(b[1:]) for b in branches)
    if numbers[-1] >= 99:
        raise RuntimeError("t99 已达到上限")
    return f"t{numbers[-1] + 1:02d}"


def detect_main_branch():
    output = run("git branch -r")
    if "origin/main" in output:
        return "main"
    if "origin/master" in output:
        return "master"
    raise RuntimeError("未发现 main 或 master 分支")


def working_dir_dirty():
    """判断工作区是否干净"""
    status = run("git status --porcelain")
    return bool(status.strip())


def main():
    if len(sys.argv) < 2:
        print("用法: python auto_t_branch.py \"CN xxx\"")
        sys.exit(1)

    title = sys.argv[1]
    if not title.startswith("CN"):
        raise RuntimeError("PR 标题必须以 CN 开头")

    print("正在同步远程分支信息...")
    run("git fetch --all --prune")

    new_branch = get_next_t_branch()
    print(f"将创建新的 t 分支: {new_branch}")

    base_branch = detect_main_branch()

    print(f"切换至基础分支 {base_branch} ...")

    # 如果 main 有未提交的改动 → 自动 stash
    stashed = False
    if working_dir_dirty():
        print("检测到当前分支有未提交修改，为避免破坏文件，将自动暂存(stash)...")
        run("git stash")
        stashed = True

    run(f"git checkout {base_branch}")
    run(f"git pull origin {base_branch}")

    # 检查新分支是否存在
    existing_local = run("git branch").replace("*", "").split()
    if new_branch in existing_local:
        print(f"分支 {new_branch} 已在本地存在，直接切换。")
        run(f"git checkout {new_branch}")
    else:
        print(f"创建新分支 {new_branch} ...")
        run(f"git checkout -b {new_branch}")

    # 如果之前 stash 了 → 在新分支恢复
    if stashed:
        print("恢复先前暂存的修改(stash pop)...")
        run("git stash pop", allow_fail=True)
        print("已恢复未提交的修改。")

    print("检查代码变化...")
    diff = run("git status --porcelain")
    commit_created = False

    if diff:
        print("检测到代码变更，正在提交...")
        run("git add .")
        run(f"git commit -m \"auto commit for {new_branch}\"")
        commit_created = True
    else:
        print("没有检测到任何代码变化，将跳过提交。")

    print("推送分支到远程仓库...")
    run(f"git push -u origin {new_branch}")

    if commit_created:
        print("检测到有效提交，准备创建 PR ...")
        try:
            run(f"gh pr create --base {base_branch} --head {new_branch} --title \"{title}\" --body \"自动创建 PR\"")
            print("PR 创建成功。")
        except Exception as e:
            print("PR 创建失败，请检查错误信息：")
            print(str(e))
    else:
        print("\n没有代码变更，因此未创建 PR。")
        print(f"分支 {new_branch} 已成功推送，但与 {base_branch} 无差异。")

    print("\n操作完成。")


if __name__ == "__main__":
    main()
