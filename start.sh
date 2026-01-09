#!/bin/bash

echo "===================================="
echo " 闪卡学习应用 - 本地部署脚本"
echo "===================================="
echo ""

echo "[1/3] 检查 Node.js 安装..."
if ! command -v node &> /dev/null; then
    echo "错误: 未检测到 Node.js，请先安装"
    echo "访问 https://nodejs.org/ 下载安装"
    exit 1
fi
node --version
echo "Node.js 已安装"
echo ""

echo "[2/3] 安装项目依赖..."
npm install
echo ""

echo "[3/3] 启动开发服务器..."
echo "访问地址: http://localhost:3000"
echo "按 Ctrl+C 停止服务器"
echo ""
npm run dev
