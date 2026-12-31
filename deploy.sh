#!/bin/bash
# 用法: ./deploy.sh https://github.com/<用户名>/<仓库名>.git
set -e
REPO="$1"
if [ -z "$REPO" ]; then
  echo "请传入 GitHub 仓库地址，例如：./deploy.sh https://github.com/yourname/cat4-bank.git"
  exit 1
fi
cd "$(dirname "$0")"
git init -q
git add -A
git commit -q -m "CAT4 分类题库（按文件夹浏览）"
git branch -M main
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO"
else
  git remote add origin "$REPO"
fi
git push -u origin main
echo "推送完成。接下来在 GitHub 仓库 Settings → Pages 中把 Branch 设为 main / (root) 即可。"
