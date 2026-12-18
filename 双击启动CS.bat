@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist "node_modules" (
  echo 首次运行，正在自动安装依赖...
  call npm install
)
echo 正在启动 SWJTU CS 实战原型，浏览器将自动打开...
call npx vite --host 127.0.0.1 --open "/?cs"
pause
