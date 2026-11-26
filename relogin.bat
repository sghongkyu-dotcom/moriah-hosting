@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==== sghongkyu@gmail.com 계정으로 다시 로그인 후 배포 ====
echo 브라우저가 열리면 sghongkyu@gmail.com 계정을 골라 로그인하고 "허용"을 눌러 주세요.
call firebase logout
call firebase login
echo.
echo 이 계정에서 보이는 프로젝트 목록:
call firebase projects:list
echo.
echo 올리는 중...
call firebase deploy --only hosting,database --project sipuna-moriah
if errorlevel 1 (echo. & echo 배포에 실패했어요. 위 빨간 오류를 캡처해 보내 주세요.) else (echo. & echo 완료! https://sipuna-moriah.web.app 에서 열어 보세요)
pause
