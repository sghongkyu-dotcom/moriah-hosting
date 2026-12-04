@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==== MORIAH TOWN - GitHub upload ====
where git >nul 2>nul
if errorlevel 1 (
  echo Git is not installed. Opening download page...
  start https://git-scm.com/download/win
  pause
  exit /b
)
git remote set-url origin https://sghongkyu-dotcom@github.com/sghongkyu-dotcom/moriah-hosting.git
git add -A
git commit -m "v194: street evangelism, Hoday, gift purchase, LED worship video"
git branch -M main
git push -u origin main
if errorlevel 1 (echo. & echo Upload failed. Please send a screenshot of the error above.) else (echo. & echo Done! https://github.com/sghongkyu-dotcom/moriah-hosting)
pause
