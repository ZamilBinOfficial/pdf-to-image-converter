Write-Host "========================================" -ForegroundColor Cyan
Write-Host "PDF to Image Converter" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Choose an option:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Open in browser directly (client-side only)" -ForegroundColor Green
Write-Host "2. Start Python server (requires Python)" -ForegroundColor Green
Write-Host "3. Install dependencies and start server" -ForegroundColor Green
Write-Host ""

$choice = Read-Host "Enter choice (1-3)"

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "Opening index.html in default browser..." -ForegroundColor Green
    Start-Process "index.html"
} elseif ($choice -eq "2") {
    Write-Host ""
    Write-Host "Starting Python server on port 8000..." -ForegroundColor Green
    Write-Host "Open http://localhost:8000 in your browser" -ForegroundColor Yellow
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    python server.py
} elseif ($choice -eq "3") {
    Write-Host ""
    Write-Host "Installing dependencies..." -ForegroundColor Green
    pip install -r requirements.txt
    Write-Host ""
    Write-Host "Starting Python server on port 8000..." -ForegroundColor Green
    Write-Host "Open http://localhost:8000 in your browser" -ForegroundColor Yellow
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    Write-Host ""
    python server.py
} else {
    Write-Host "Invalid choice. Please run again and select 1-3." -ForegroundColor Red
    pause
}