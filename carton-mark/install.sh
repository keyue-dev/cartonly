#!/bin/sh
# Cartonly · 在软路由（iStoreOS / OpenWrt）上安装或更新
# 用法：在 carton-mark 文件夹里执行  sh install.sh
# 可选：PORT=8088 sh install.sh   （改访问端口）
set -e
cd "$(dirname "$0")"
PORT="${PORT:-8088}"
NAME=carton-mark

if ! command -v docker >/dev/null 2>&1; then
  echo "没有找到 docker 命令。请先在 iStoreOS 的 iStore 里安装 Docker。"
  exit 1
fi

mkdir -p data/backup
if [ -f data/db.json ]; then
  # 更新前先留一份（程序会自动只保留最近 10 份）
  BK="data/backup/pre-update-$(date +%Y%m%d-%H%M%S).json"
  cp data/db.json "$BK"
  echo "==> 已备份当前数据：$BK"
fi
echo "==> 构建镜像（第一次需要下载 node 基础镜像，约 1–3 分钟）"
docker build -t $NAME:latest .

echo "==> 替换旧容器（数据在 $(pwd)/data，不受影响）"
docker rm -f $NAME >/dev/null 2>&1 || true
docker run -d --name $NAME --restart unless-stopped \
  -p "$PORT:8080" -v "$(pwd)/data:/data" -e HOST_DATA_DIR="$(pwd)/data" $NAME:latest

IP=$(uci get network.lan.ipaddr 2>/dev/null || echo 软路由IP)
echo
echo "完成。浏览器打开：http://$IP:$PORT"
echo "数据目录：$(pwd)/data"
