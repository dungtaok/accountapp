@echo off
title Cai dat moi truong - Accounting App
echo ========================================================
echo DANG KIEM TRA VA CAI DAT MOI TRUONG NODE.JS
echo ========================================================
echo.

:: Kiểm tra xem node đã cài chưa
node -v >nul 2>&1
IF %ERRORLEVEL% EQU 0 (
    echo [OK] May tinh nay da co san Node.js!
    echo Ban khong can cai them gi nua, chi can bam chay file AccountingApp.bat la duoc.
    echo.
    pause
    exit
)

echo May tinh nay chua co Node.js. 
echo He thong se tu dong tai va cai dat Node.js (phien ban on dinh LTS).
echo.
echo VUI LONG BAM "Y" (YES) KHI CO HOP THOAI HIEN LEN DE DONG Y CAI DAT.
echo.

:: Dùng trình quản lý gói winget có sẵn của Windows để cài đặt
winget install OpenJS.NodeJS.LTS

echo.
echo ========================================================
echo CAI DAT HOAN TAT!
echo.
echo Vui long TAT CUA SO NAY di. 
echo Sau do ban hay bam click dup vao file "AccountingApp.bat" de su dung.
echo ========================================================
pause
