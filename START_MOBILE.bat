@echo off
chcp 65001 >nul
color 0B
cls

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║                                                                ║
echo ║   🏥 রোগী স্বাস্থ্য নির্ণয় সিস্টেম                          ║
echo ║   Patient Health Diagnosis System                             ║
echo ║                                                                ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Get the local IP address
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /i "IPv4"') do (
    set "IP=%%A"
)

REM Clean up IP (remove leading spaces)
for /f "tokens=* delims= " %%A in ("%IP%") do (
    set "IP=%%A"
)

echo.
echo 📋 সিস্টেম তথ্য:
echo ════════════════════════════════════════════════════════════════
echo.
echo   কম্পিউটার IP: %IP%
echo.
echo   ডেস্কটপে অ্যাক্সেস করুন:
echo   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   🔗 http://localhost:3000/
echo.
echo   মোবাইলে অ্যাক্সেস করুন:
echo   ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo   🔗 http://%IP%:3000/
echo.
echo ════════════════════════════════════════════════════════════════
echo.

echo ⚙️  সার্ভার শুরু করা হচ্ছে...
echo.

cd /d "e:\HAPPY Project\patient-health-system"

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js ইনস্টল করা নেই!
    echo.
    echo Node.js ডাউনলোড করুন: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if npm packages are installed
if not exist "node_modules\" (
    echo 📦 npm প্যাকেজ ইনস্টল করা হচ্ছে...
    call npm install
    if %errorlevel% neq 0 (
        echo ❌ npm ইনস্টলেশন ব্যর্থ!
        pause
        exit /b 1
    )
)

echo.
echo ✅ সার্ভার চলছে...
echo.
echo   ⏱️  Ctrl+C চাপলে বন্ধ হবে
echo.

node server.js

pause
