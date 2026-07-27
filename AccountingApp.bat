@echo off
:: Đảm bảo chạy đúng thư mục hiện tại
cd /d "%~dp0"
title Phan Mem Ke Toan
echo Dang khoi dong Phan Mem Ke Toan...

IF NOT EXIST "node_modules" (
    echo Lan dau khoi dong hoac ban vua chuyen may sang cho khac...
    echo He thong dang cai dat cac thu vien can thiet, vui long doi vai phut...
    call npm install
)

echo.
echo Vui long cho trong giay lat, trinh duyet se tu dong mo...

:: Mở trình duyệt web sau 3 giây
timeout /t 3 /nobreak > NUL
start http://localhost:3000

:: Chạy server Next.js ở chế độ dev
call npm run dev
