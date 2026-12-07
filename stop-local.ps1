<#
.SYNOPSIS
    start-local.ps1 으로 실행한 로컬 서버(API · 웹 · 앱)를 한 번에 종료합니다.
.EXAMPLE
    .\stop-local.ps1
    .\stop-local.ps1 -ForcePorts
#>
param(
    [switch]$ForcePorts
)

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$RunDir = Join-Path $Root ".local-run"
$PidFile = Join-Path $RunDir "pids.json"

$stoppedAny = $false

if (Test-Path $PidFile) {
    $data = Get-Content $PidFile -Raw | ConvertFrom-Json
    foreach ($prop in $data.PSObject.Properties) {
        $name = $prop.Name
        $procId = [int]$prop.Value
        if (Get-Process -Id $procId -ErrorAction SilentlyContinue) {
            # 자식 프로세스(uvicorn reloader, next server 등)까지 함께 종료
            & taskkill /PID $procId /T /F 2>&1 | Out-Null
            Write-Host "[종료] $name (PID $procId)" -ForegroundColor Cyan
            $stoppedAny = $true
        } else {
            Write-Host "[이미 종료됨] $name (PID $procId)" -ForegroundColor DarkGray
        }
    }
    Remove-Item $PidFile -Force -ErrorAction SilentlyContinue
}

if ($ForcePorts -or (-not $stoppedAny)) {
    foreach ($port in @(8000, 3000)) {
        $conns = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
        foreach ($c in $conns) {
            if ($c.OwningProcess -gt 0) {
                & taskkill /PID $c.OwningProcess /T /F 2>&1 | Out-Null
                Write-Host "[포트 정리] 포트 $port 점유 프로세스 종료 (PID $($c.OwningProcess))" -ForegroundColor Yellow
                $stoppedAny = $true
            }
        }
    }
}

if ($stoppedAny) {
    Write-Host "로컬 서버를 모두 종료했습니다." -ForegroundColor Green
} else {
    Write-Host "실행 중인 로컬 서버가 없습니다." -ForegroundColor DarkGray
}
