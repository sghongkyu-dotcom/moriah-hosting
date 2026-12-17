@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==== 모리아 레코드 공지 올리기 (deploy.bat 을 먼저 실행한 뒤에 올려 주세요) ====
call firebase database:set /boardImg/v354-record notice354_img.json --project sipuna-moriah --force > notice_log.txt 2>&1
call firebase database:set /board/notice/v354-record notice354.json --project sipuna-moriah --force >> notice_log.txt 2>&1
if errorlevel 1 (echo NOTICE FAIL >> notice_log.txt & echo 실패했어요 - notice_log.txt 를 확인해 주세요) else (echo NOTICE OK >> notice_log.txt & echo 공지를 올렸어요!)
pause
