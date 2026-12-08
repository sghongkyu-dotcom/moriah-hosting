@echo off
chcp 65001 >nul
cd /d "%~dp0"
call firebase database:push /board/notice notice.json --project sipuna-moriah > notice_log.txt 2>&1
if errorlevel 1 (echo NOTICE FAIL >> notice_log.txt) else (echo NOTICE OK >> notice_log.txt)
