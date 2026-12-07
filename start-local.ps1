<#
.SYNOPSIS
    제주섬 설화 이야기 로컬 개발 서버(API + 웹, 선택적으로 Flutter 앱)를 한 번에 시작합니다.
.EXAMPLE
    .\start-local.ps1
    .\start-local.ps1 -WithApp
#>
param(
    [switch]$WithApp
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$RunDir = Join-Path $Root ".local-run"
$PidFile = Join-Path $RunDir "pids.json"

New-Item -ItemType Directory -Force -Path $RunDir | Out-Null

# 1. 필수 파일 확인
$ApiPython = Join-Path $Root "api\.venv\Scripts\python.exe"
$WebNodeModules = Join-Path $Root "web\node_modules"

if (-not (Test-Path $ApiPython)) {
    Write-Host "[오류] api\.venv 가 없습니다. 먼저 아래 명령으로 설치해 주세요:" -ForegroundColor Red
    Write-Host "  cd api; python -m venv .venv; .\.venv\Scripts\pip.exe install -r requirements-dev.txt"
    exit 1
}
if (-not (Test-Path $WebNodeModules)) {
    Write-Host "[오류] web\node_modules 가 없습니다. 먼저 아래 명령으로 설치해 주세요:" -ForegroundColor Red
    Write-Host "  cd web; npm install"
    exit 1
}

# 환경 변수 파일이 없으면 예시에서 자동 생성 (로컬 최소 실행용)
if (-not (Test-Path (Join-Path $Root "api\.env"))) {
    Copy-Item (Join-Path $Root "api\.env.example") (Join-Path $Root "api\.env")
    Write-Host "[안내] api\.env 가 없어 예시 파일을 복사했습니다. 필요 시 값을 채워 주세요." -ForegroundColor Yellow
}
if (-not (Test-Path (Join-Path $Root "web\.env.local"))) {
    Copy-Item (Join-Path $Root "web\.env.local.example") (Join-Path $Root "web\.env.local")
    Write-Host "[안내] web\.env.local 이 없어 예시 파일을 복사했습니다." -ForegroundColor Yellow
}

$pids = @{}
if (Test-Path $PidFile) {
    try {
        $existing = Get-Content $PidFile -Raw | ConvertFrom-Json
        foreach ($prop in $existing.PSObject.Properties) {
            if (Get-Process -Id $prop.Value -ErrorAction SilentlyContinue) {
                $pids[$prop.Name] = $prop.Value
            }
        }
    } catch { }
}

function Test-PortListening([int]$Port) {
    $conn = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue
    return $null -ne $conn
}

# 2. FastAPI 서버 시작 (포트 8000)
if (Test-PortListening 8000) {
    Write-Host "[건너뜀] 포트 8000 (API 서버)이 이미 실행 중입니다." -ForegroundColor Yellow
} else {
    $apiOut = Join-Path $RunDir "api.log"
    $apiErr = Join-Path $RunDir "api.err.log"
    $apiProc = Start-Process -FilePath $ApiPython `
        -ArgumentList @("-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000", "--reload") `
        -WorkingDirectory (Join-Path $Root "api") `
        -RedirectStandardOutput $apiOut `
        -RedirectStandardError $apiErr `
        -WindowStyle Hidden `
        -PassThru
    $pids["api"] = $apiProc.Id
    Write-Host "[시작] API 서버 (PID $($apiProc.Id)) -> http://localhost:8000/docs" -ForegroundColor Cyan
}

# 3. Next.js 웹 시작 (포트 3000)
if (Test-PortListening 3000) {
    Write-Host "[건너뜀] 포트 3000 (웹 서버)이 이미 실행 중입니다." -ForegroundColor Yellow
} else {
    $webOut = Join-Path $RunDir "web.log"
    $webErr = Join-Path $RunDir "web.err.log"
    $webProc = Start-Process -FilePath "cmd.exe" `
        -ArgumentList @("/c", "npm run dev -- --port 3000") `
        -WorkingDirectory (Join-Path $Root "web") `
        -RedirectStandardOutput $webOut `
        -RedirectStandardError $webErr `
        -WindowStyle Hidden `
        -PassThru
    $pids["web"] = $webProc.Id
    Write-Host "[시작] 웹 서버 (PID $($webProc.Id)) -> http://localhost:3000" -ForegroundColor Cyan
}

# 4. 선택: Flutter 웹(크롬) 시작
if ($WithApp) {
    $appEnv = Join-Path $Root "app\env.json"
    if (-not (Test-Path $appEnv)) {
        Copy-Item (Join-Path $Root "app\env.example.json") $appEnv
    }
    $appOut = Join-Path $RunDir "app.log"
    $appErr = Join-Path $RunDir "app.err.log"
    $appProc = Start-Process -FilePath "cmd.exe" `
        -ArgumentList @("/c", "flutter run -d chrome --dart-define-from-file=env.json") `
        -WorkingDirectory (Join-Path $Root "app") `
        -RedirectStandardOutput $appOut `
        -RedirectStandardError $appErr `
        -PassThru
    $pids["app"] = $appProc.Id
    Write-Host "[시작] Flutter 앱 (PID $($appProc.Id), 크롬 창이 곧 열립니다)" -ForegroundColor Cyan
}

$pids | ConvertTo-Json | Set-Content -Path $PidFile -Encoding UTF8

# 5. 준비 확인 (최대 30초 대기)
Write-Host "서버 준비 상태를 확인하는 중..." -ForegroundColor DarkGray
$apiReady = $false
$webReady = $false
for ($i = 0; $i -lt 30; $i++) {
    if (-not $apiReady) {
        try {
            $r = Invoke-WebRequest -Uri "http://127.0.0.1:8000/health" -TimeoutSec 2 -UseBasicParsing
            if ($r.StatusCode -eq 200) { $apiReady = $true }
        } catch { }
    }
    if (-not $webReady) {
        try {
            $r = Invoke-WebRequest -Uri "http://127.0.0.1:3000/home" -TimeoutSec 2 -UseBasicParsing
            if ($r.StatusCode -eq 200) { $webReady = $true }
        } catch { }
    }
    if ($apiReady -and $webReady) { break }
    Start-Sleep -Seconds 1
}

Write-Host ""
Write-Host "=== 제주섬 설화 이야기 로컬 실행 상태 ===" -ForegroundColor Green
Write-Host ("  API 서버 : {0}  (http://localhost:8000/docs)" -f $(if ($apiReady) { "실행 중" } else { "시작 중 — .local-run\api.err.log 확인" }))
Write-Host ("  웹 화면  : {0}  (http://localhost:3000)" -f $(if ($webReady) { "실행 중" } else { "시작 중 — .local-run\web.err.log 확인" }))
Write-Host "  종료 명령: .\stop-local.ps1" -ForegroundColor Yellow
