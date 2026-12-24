@echo off
setlocal
cd /d "%~dp0"
if not defined CODEX_BIN (
  for /f "usebackq delims=" %%P in (`powershell.exe -NoProfile -Command "$app=Get-AppxPackage OpenAI.Codex; if ($app) {Join-Path $app.InstallLocation 'app\resources\codex.exe'}"`) do set "CODEX_BIN=%%P"
)
set "PORT=8787"
set "CHATBOT_OPEN=1"
powershell.exe -NoProfile -Command "try { $info=Invoke-RestMethod -Uri 'http://127.0.0.1:8787/api/info' -TimeoutSec 2; if ($info.backend -eq 'codex' -and $info.lectures) { Start-Process -FilePath 'http://127.0.0.1:8787/'; exit 0 } } catch {} exit 1"
if not errorlevel 1 exit /b 0
node personal.mjs
if errorlevel 1 pause
