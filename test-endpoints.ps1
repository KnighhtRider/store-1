$BASE = "http://localhost:3001"
$pass = 0
$fail = 0
$results = @()

function Test-Endpoint {
    param(
        [string]$Label,
        [string]$Method,
        [string]$Uri,
        [hashtable]$Body = $null,
        [int]$ExpectStatus,
        [string]$ExpectKey = $null
    )

    try {
        $params = @{
            Uri             = $Uri
            Method          = $Method
            UseBasicParsing = $true
            ErrorAction     = "SilentlyContinue"
            Headers         = @{ "Content-Type" = "application/json" }
        }

        if ($Body) {
            $params["Body"] = ($Body | ConvertTo-Json)
        }

        $resp = Invoke-WebRequest @params

        $status = $resp.StatusCode
        $ok = ($status -eq $ExpectStatus)

        $note = ""
        if ($ok -and $ExpectKey) {
            $json = $resp.Content | ConvertFrom-Json
            # Check if key exists at top level or in first element of array
            if ($json -is [array]) {
                if ($json.Count -gt 0 -and $json[0].PSObject.Properties.Name -contains $ExpectKey) {
                    $note = "key '$ExpectKey' found in array[0]"
                } else {
                    $note = "array returned (count=$($json.Count))"
                }
            } elseif ($json.PSObject.Properties.Name -contains $ExpectKey) {
                $note = "key '$ExpectKey' = $($json.$ExpectKey)"
            } else {
                $note = "WARNING: key '$ExpectKey' not found in response"
            }
        }

        $icon = if ($ok) { "[PASS]" } else { "[FAIL]" }
        if ($ok) { $script:pass++ } else { $script:fail++ }

        $results += [PSCustomObject]@{
            Result   = $icon
            Label    = $Label
            Method   = $Method
            Status   = $status
            Expected = $ExpectStatus
            Note     = $note
        }
    }
    catch {
        $script:fail++
        $results += [PSCustomObject]@{
            Result   = "[FAIL]"
            Label    = $Label
            Method   = $Method
            Status   = "ERR"
            Expected = $ExpectStatus
            Note     = $_.Exception.Message.Substring(0, [Math]::Min(80, $_.Exception.Message.Length))
        }
    }
}

# ── First: get a real gym ID from the DB ──────────────────────────────────────
Write-Host "`n=== wtf-livepulse Endpoint Test Suite ===" -ForegroundColor Cyan

$gymId = $null
try {
    $gymsResp = Invoke-WebRequest -Uri "$BASE/api/gyms" -UseBasicParsing
    $gyms = $gymsResp.Content | ConvertFrom-Json
    if ($gyms.Count -gt 0) { $gymId = $gyms[0].id }
} catch {}

if ($gymId) {
    Write-Host "  Using gym ID: $gymId" -ForegroundColor DarkGray
} else {
    Write-Host "  WARNING: No gym ID found - gym-specific tests will use ID=1" -ForegroundColor Yellow
    $gymId = 1
}

# ── Tests ──────────────────────────────────────────────────────────────────────

# 1. Health
Test-Endpoint -Label "GET /api/health"              -Method GET  -Uri "$BASE/api/health"                           -ExpectStatus 200 -ExpectKey "status"

# 2. Gyms
Test-Endpoint -Label "GET /api/gyms"                -Method GET  -Uri "$BASE/api/gyms"                             -ExpectStatus 200 -ExpectKey "id"
Test-Endpoint -Label "GET /api/gyms/:id/live"        -Method GET  -Uri "$BASE/api/gyms/$gymId/live"                -ExpectStatus 200 -ExpectKey "id"
Test-Endpoint -Label "GET /api/gyms/999/live (404)"  -Method GET  -Uri "$BASE/api/gyms/999999/live"                -ExpectStatus 404 -ExpectKey "error"

# 3. Analytics
Test-Endpoint -Label "GET /api/analytics/gyms/:id/analytics (7d)"  -Method GET -Uri "$BASE/api/analytics/gyms/$gymId/analytics?dateRange=7d"  -ExpectStatus 200 -ExpectKey "dateRange"
Test-Endpoint -Label "GET /api/analytics/gyms/:id/analytics (30d)" -Method GET -Uri "$BASE/api/analytics/gyms/$gymId/analytics?dateRange=30d" -ExpectStatus 200 -ExpectKey "dateRange"
Test-Endpoint -Label "GET /api/analytics/gyms/:id/analytics (bad)" -Method GET -Uri "$BASE/api/analytics/gyms/$gymId/analytics?dateRange=bad" -ExpectStatus 400 -ExpectKey "error"
Test-Endpoint -Label "GET /api/analytics/cross-gym"                 -Method GET -Uri "$BASE/api/analytics/cross-gym"                          -ExpectStatus 200 -ExpectKey "id"

# 4. Anomalies
Test-Endpoint -Label "GET /api/anomalies"                           -Method GET  -Uri "$BASE/api/anomalies"                              -ExpectStatus 200
Test-Endpoint -Label "GET /api/anomalies?severity=warning"          -Method GET  -Uri "$BASE/api/anomalies?severity=warning"             -ExpectStatus 200
Test-Endpoint -Label "GET /api/anomalies?gym_id=:id"                -Method GET  -Uri "$BASE/api/anomalies?gym_id=$gymId"                -ExpectStatus 200
Test-Endpoint -Label "PATCH /api/anomalies/999/dismiss (404)"       -Method PATCH -Uri "$BASE/api/anomalies/999999/dismiss"             -ExpectStatus 404 -ExpectKey "error"

# 5. Simulator
Test-Endpoint -Label "POST /api/simulator/start (speed=1)"         -Method POST -Uri "$BASE/api/simulator/start"   -Body @{ speed = 1 }   -ExpectStatus 200 -ExpectKey "status"
Test-Endpoint -Label "POST /api/simulator/start (invalid speed)"   -Method POST -Uri "$BASE/api/simulator/start"   -Body @{ speed = 99 }  -ExpectStatus 400 -ExpectKey "error"
Test-Endpoint -Label "POST /api/simulator/stop"                    -Method POST -Uri "$BASE/api/simulator/stop"                           -ExpectStatus 200 -ExpectKey "status"
Test-Endpoint -Label "POST /api/simulator/reset"                   -Method POST -Uri "$BASE/api/simulator/reset"                          -ExpectStatus 200 -ExpectKey "status"

# ── Summary ───────────────────────────────────────────────────────────────────
Write-Host "`n=== Results ===" -ForegroundColor Cyan
$results | ForEach-Object {
    $color = if ($_.Result -eq "[PASS]") { "Green" } else { "Red" }
    Write-Host ("{0} {1,-55} HTTP {2,-4}  {3}" -f $_.Result, $_.Label, $_.Status, $_.Note) -ForegroundColor $color
}

Write-Host "`n=== Summary ===" -ForegroundColor Cyan
Write-Host "  PASSED : $pass" -ForegroundColor Green
Write-Host "  FAILED : $fail" -ForegroundColor $(if ($fail -eq 0) { "Green" } else { "Red" })
Write-Host "  TOTAL  : $($pass + $fail)"
