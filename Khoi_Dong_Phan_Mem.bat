@echo off
title EMR Ngoai tru v4.0 - Benh vien Phoi Thanh Hoa (SQLite)
cd /d "%~dp0"

echo ==============================================================
echo   KHOI DONG PHAN MEM QUAN LY NGUOI BENH NGOAI TRU (SQLite)
echo   BENH VIEN PHOI THANH HOA
echo ==============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [LOI] May tinh chua cai Node.js.
    echo Vui long cai Node.js (ban 22 tro len) tai: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Dang cai dat thu vien lan dau, vui long cho trong giay lat...
    call npm install
    if %errorlevel% neq 0 (
        echo [LOI] Cai dat thu vien that bai.
        pause
        exit /b 1
    )
)

echo Dang mo trinh duyet tai http://localhost:5173/ ...
echo (De cac may khac trong cung mang Wifi/LAN truy cap, xem dia chi "Mang LAN/Wifi" ben duoi)
echo.

start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:5173/"
call npm run dev
pause
