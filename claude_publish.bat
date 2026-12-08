@echo off
chcp 65001 >nul
cd /d "%~dp0"
set MSG=update by Claude
if exist commit_msg.txt set /p MSG=<commit_msg.txt
echo ==== MORIAH publish (GitHub + Firebase) ==== > publish_log.txt
echo %date% %time% >> publish_log.txt
git add -A >> publish_log.txt 2>&1
git commit -m "%MSG%" >> publish_log.txt 2>&1
git pull --rebase origin main >> publish_log.txt 2>&1
git push origin main >> publish_log.txt 2>&1
if errorlevel 1 (echo GITHUB FAIL >> publish_log.txt) else (echo GITHUB OK >> publish_log.txt)
call firebase deploy --only hosting,database --project sipuna-moriah >> publish_log.txt 2>&1
if errorlevel 1 (echo HOSTING FAIL >> publish_log.txt) else (echo HOSTING OK >> publish_log.txt)
if exist commit_msg.txt del commit_msg.txt
echo DONE >> publish_log.txt
