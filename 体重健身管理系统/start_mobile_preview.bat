@echo off
setlocal
cd /d "%~dp0"
echo Starting FitMind mobile preview server...
echo.
echo Computer IPv4 addresses:
ipconfig | findstr /R /C:"IPv4"
echo.
echo Open this address on your phone if it is on the same Wi-Fi:
echo   http://YOUR_IPV4_ADDRESS:4173
echo.
echo For your current Wi-Fi, it is probably:
echo   http://192.168.31.26:4173
echo.
echo Keep this window open while using the app on your phone.
echo If Windows Firewall asks, allow access on Private networks.
echo.
"C:\ProgramData\Anaconda3\python.exe" -m http.server 4173 --bind 0.0.0.0
pause
