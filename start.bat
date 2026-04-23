@echo off
echo ========================================
echo PDF to Image Converter
echo ========================================
echo.
echo Choose an option:
echo.
echo 1. Open in browser directly (client-side only)
echo 2. Start Python server (requires Python)
echo 3. Install dependencies and start server
echo.
set /p choice="Enter choice (1-3): "

if "%choice%"=="1" (
    echo.
    echo Opening index.html in default browser...
    start index.html
) else if "%choice%"=="2" (
    echo.
    echo Starting Python server on port 8000...
    echo Open http://localhost:8000 in your browser
    echo Press Ctrl+C to stop the server
    echo.
    python server.py
) else if "%choice%"=="3" (
    echo.
    echo Installing dependencies...
    pip install -r requirements.txt
    echo.
    echo Starting Python server on port 8000...
    echo Open http://localhost:8000 in your browser
    echo Press Ctrl+C to stop the server
    echo.
    python server.py
) else (
    echo Invalid choice. Please run again and select 1-3.
    pause
)