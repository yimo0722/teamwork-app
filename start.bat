@echo off
echo ====================================
echo  闪卡学习应用 - 本地部署脚本
echo ====================================
echo.

echo [1/3] 检查 Node.js 安装...
node --version
if %errorlevel% neq 0 (
    echo 错误: 未检测到 Node.js，请先安装
    echo 访问 https://nodejs.org/ 下载安装
    pause
    exit /b 1
)
echo Node.js 已安装
echo.

echo [2/3] 安装项目依赖...
call npm install
if %errorlevel% neq 0 (
    echo 警告: npm install 遇到问题，尝试继续...
)
echo.

echo [3/3] 启动开发服务器...
echo 访问地址: http://localhost:3000
echo 按 Ctrl+C 停止服务器
echo.
call npm run dev

pause
