import subprocess
import re
import sys

def run(cmd):
    result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if result.returncode != 0:
        print(result.stdout)
        print(result.stderr)
        raise RuntimeError(f"Command failed: {cmd}")
    return result.stdout.strip()

def get_latest_t_branch():
    output = run("git branch -r")
    branches = re.findall(r"origin/(t\d{2})", output)
    if not branches:
        return None
    branches = sorted(branches)
    return branches[-1]

def next_t_branch(latest):
    if latest is None:
        return "t01"
    num = int(latest[1:])
    if num >= 99:
        raise RuntimeError("t99 已达到上限")
    return f"t{num + 1:02d}"

def detect_main_branch():
    output = run("git branch -r")
    if "origin/main" in output:
        return "main"
    if "origin/master" in output:
        return "master"
    raise RuntimeError("未发现 main 或 master")

def main():
    if len(sys.argv) < 2:
        print("用法: python auto_t_branch.py \"CN xxxx\"")
        sys.exit(1)

    title = sys.argv[1]
    if not title.startswith("CN"):
        raise RuntimeError("PR title 必须以 CN 开头")

    run("git fetch --all --prune")

    latest = get_latest_t_branch()
    new_branch = next_t_branch(latest)
    print(f"最新: {latest}, 新分支: {new_branch}")

    base_branch = detect_main_branch()

    run(f"git checkout {base_branch}")
    run(f"git pull origin {base_branch}")
    run(f"git checkout -b {new_branch}")

    run("git add .")
    run(f"git commit -m \"auto commit for {new_branch}\" || echo no changes")

    run(f"git push -u origin {new_branch}")

    run(f"gh pr create --base {base_branch} --head {new_branch} --title \"{title}\" --body \"auto PR\"")

    print("完成")

if __name__ == "__main__":
    main()
