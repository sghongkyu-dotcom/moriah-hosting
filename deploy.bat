@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==== MORIAH TOWN Firebase 배포 ====
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 가 없어요. 설치 페이지를 열게요. 설치한 뒤 이 파일을 다시 실행해 주세요.
  start https://nodejs.org/ko/download
  pause
  exit /b
)
echo [1/3] Firebase 도구 확인...
where firebase >nul 2>nul || call npm install -g firebase-tools
if not exist "%USERPROFILE%\.config\configstore" mkdir "%USERPROFILE%\.config\configstore"
if not exist "%USERPROFILE%\.config\configstore\firebase-tools.json" echo {"usage":false}> "%USERPROFILE%\.config\configstore\firebase-tools.json"
echo [2/3] 로그인 확인 (처음 한 번만 브라우저가 열려요 - 직접 구글 계정으로 로그인해 주세요)
call firebase login
echo [3/3] 올리는 중...
call firebase deploy --only hosting,database --project sipuna-moriah
echo.
echo 완료! https://sipuna-moriah.web.app 에서 열어 보세요
pause
