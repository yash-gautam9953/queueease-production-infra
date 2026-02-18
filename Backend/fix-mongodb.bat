@echo off
echo ========================================
echo   MongoDB Atlas IP Whitelist Checker
echo ========================================
echo.

echo [Step 1] Checking your current IP address...
echo.
curl -s https://api.ipify.org
echo.
echo.

echo [Step 2] Copy the IP address above
echo.
echo [Step 3] Go to: https://cloud.mongodb.com/v2#/security/network/accessList
echo.
echo [Step 4] Click "ADD IP ADDRESS" button
echo.
echo [Step 5] Paste your IP or click "ADD CURRENT IP ADDRESS"
echo.
echo [Step 6] Click "Confirm"
echo.
echo [Step 7] Wait 30-60 seconds
echo.
echo [Step 8] Press any key here to restart your server...
pause > nul

echo.
echo Starting server...
cd /d "%~dp0"
npm run dev
