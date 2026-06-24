<#
.SYNOPSIS
    Set up a new Carna Course video lesson and transcribe the voiceover with whisper.cpp.
.EXAMPLE
    .\new-video.ps1
    .\new-video.ps1 -LessonId m1_4 -Title "Understanding Macros" -Mp3Path "C:\path\to\audio.mp3"
#>

param(
    [string]$LessonId,
    [string]$Title,
    [string]$Mp3Path
)

$ErrorActionPreference = 'Stop'
$Root       = Split-Path $PSScriptRoot -Parent
$ToolsDir   = Join-Path $PSScriptRoot 'tools'
$WhisperDir = Join-Path $ToolsDir 'whisper'
$ModelsDir  = Join-Path $WhisperDir 'models'
$ModelPath  = Join-Path $ModelsDir 'ggml-base.en.bin'

function Status($m) { Write-Host "  $m" -ForegroundColor Cyan }
function OK($m)     { Write-Host "  [OK] $m" -ForegroundColor Green }
function Warn($m)   { Write-Host "  [!]  $m" -ForegroundColor Yellow }
function Fail($m)   { Write-Host "  [X]  $m" -ForegroundColor Red; exit 1 }

Write-Host ""
Write-Host "  Carna Course - New Video" -ForegroundColor White
Write-Host ("  " + ("-" * 36)) -ForegroundColor DarkGray

# Collect inputs

if (-not $LessonId) { $LessonId = (Read-Host "  Lesson ID (e.g. m1_4)").Trim() }
if (-not $Title)    { $Title    = (Read-Host "  Lesson title").Trim() }
if (-not $Mp3Path)  { $Mp3Path  = (Read-Host "  Path to MP3 voiceover").Trim().Trim('"').Trim("'") }

if (-not (Test-Path $Mp3Path)) { Fail "MP3 not found: $Mp3Path" }

$LessonDir      = Join-Path $Root "lessons\$LessonId"
$AudioDest      = Join-Path $LessonDir "audio.mp3"
$SrcDir         = Join-Path $LessonDir "src"
$ScenesDir      = Join-Path $SrcDir "scenes"
$TranscriptPath = Join-Path $LessonDir "transcript.json"

# Create lesson folder

if (Test-Path $LessonDir) {
    Warn "lessons/$LessonId already exists"
    $ans = Read-Host "  Continue and overwrite audio/transcript? (y/N)"
    if ($ans -notmatch '^[yY]') { exit 0 }
}

Status "Creating lessons/$LessonId/ ..."
New-Item -ItemType Directory -Force -Path $LessonDir | Out-Null
New-Item -ItemType Directory -Force -Path $SrcDir    | Out-Null
New-Item -ItemType Directory -Force -Path $ScenesDir | Out-Null

Copy-Item $Mp3Path $AudioDest -Force
OK "Audio copied -> lessons/$LessonId/audio.mp3"

# whisper.cpp: find or install

$WhisperExe = Get-ChildItem $WhisperDir -Recurse -Filter '*.exe' -ErrorAction SilentlyContinue |
    Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
    Select-Object -First 1 -ExpandProperty FullName

if (-not $WhisperExe) {
    Status "whisper.cpp not found - downloading Windows release ..."
    New-Item -ItemType Directory -Force -Path $WhisperDir | Out-Null
    New-Item -ItemType Directory -Force -Path $ModelsDir  | Out-Null

    try {
        $api   = Invoke-RestMethod 'https://api.github.com/repos/ggerganov/whisper.cpp/releases/latest'
        $asset = $api.assets |
            Where-Object {
                $_.name -match '(?i)(whisper).*(win|windows).*(x64).*\.zip' -or
                $_.name -match '(?i)whisper-blas-bin-x64\.zip' -or
                $_.name -match '(?i)whisper-bin-x64\.zip'
            } |
            Select-Object -First 1

        if (-not $asset) {
            $asset = $api.assets |
                Where-Object { $_.name -match '(?i)x64.*\.zip' } |
                Select-Object -First 1
        }

        if (-not $asset) {
            Fail "No Windows x64 binary found. Download from github.com/ggerganov/whisper.cpp/releases and extract to $WhisperDir"
        }

        Status "Downloading $($asset.name) ..."
        $zipPath = Join-Path $ToolsDir 'whisper-download.zip'
        Invoke-WebRequest $asset.browser_download_url -OutFile $zipPath
        Expand-Archive $zipPath -DestinationPath $WhisperDir -Force
        Remove-Item $zipPath -ErrorAction SilentlyContinue

        $WhisperExe = Get-ChildItem $WhisperDir -Recurse -Filter '*.exe' |
            Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
            Select-Object -First 1 -ExpandProperty FullName

        if (-not $WhisperExe) { Fail "Could not locate whisper executable after extraction." }
        OK "whisper.cpp installed: $WhisperExe"
    }
    catch {
        Fail "Download failed: $_"
    }
} else {
    OK "whisper.cpp ready: $(Split-Path $WhisperExe -Leaf)"
}

# Model: download if missing

if (-not (Test-Path $ModelPath)) {
    Status "Downloading ggml-base.en model (~142 MB) ..."
    New-Item -ItemType Directory -Force -Path $ModelsDir | Out-Null
    try {
        Invoke-WebRequest `
            'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin' `
            -OutFile $ModelPath
        OK "Model downloaded"
    }
    catch { Fail "Model download failed: $_" }
} else {
    OK "Model ready"
}

# Transcribe

Status "Transcribing audio - this takes 1-3 minutes ..."
$rawPrefix = Join-Path $LessonDir "transcript_raw"

$proc = Start-Process -FilePath $WhisperExe `
    -ArgumentList "-m `"$ModelPath`" -f `"$AudioDest`" -ojf -of `"$rawPrefix`" -l en --no-prints" `
    -Wait -PassThru -WindowStyle Hidden

$rawJson = "$rawPrefix.json"
if (-not (Test-Path $rawJson)) {
    $proc = Start-Process -FilePath $WhisperExe `
        -ArgumentList "-m `"$ModelPath`" -f `"$AudioDest`" -ojf -of `"$rawPrefix`" -l en" `
        -Wait -PassThru -WindowStyle Hidden
}
if (-not (Test-Path $rawJson)) {
    Fail "Transcription produced no output. Test manually: & `"$WhisperExe`" -m `"$ModelPath`" -f `"$AudioDest`" -ojf -of `"$rawPrefix`""
}

# Parse transcript

Status "Processing transcript ..."
$raw = Get-Content $rawJson -Raw -Encoding UTF8 | ConvertFrom-Json

$rawSegments = if ($raw.transcription) { $raw.transcription } else { $raw.result.transcription }

$segments = @()
foreach ($seg in $rawSegments) {
    $startMs = if ($seg.offsets) { $seg.offsets.from } else { $seg.start * 1000 }
    $endMs   = if ($seg.offsets) { $seg.offsets.to   } else { $seg.end   * 1000 }
    $text    = $seg.text.Trim()
    if ($text) {
        $segments += [PSCustomObject]@{
            start = [math]::Round($startMs / 1000.0, 3)
            end   = [math]::Round($endMs   / 1000.0, 3)
            text  = $text
        }
    }
}

$totalDuration = if ($segments.Count -gt 0) { $segments[-1].end } else { 0 }

$transcript = [ordered]@{
    lessonId        = $LessonId
    title           = $Title
    audioFile       = "lessons/$LessonId/audio.mp3"
    durationSeconds = $totalDuration
    segments        = $segments
}

$transcript | ConvertTo-Json -Depth 10 | Set-Content $TranscriptPath -Encoding UTF8
Remove-Item $rawJson -ErrorAction SilentlyContinue

$mins = [math]::Floor($totalDuration / 60)
$secs = [math]::Round($totalDuration % 60, 0)
OK "Transcript saved ($($segments.Count) segments, ${mins}m ${secs}s)"

# Done

Write-Host ""
Write-Host ("  " + ("-" * 36)) -ForegroundColor DarkGray
Write-Host "  Setup complete. In Claude Code, say:" -ForegroundColor White
Write-Host ""
Write-Host "    generate video for lesson $LessonId" -ForegroundColor Yellow
Write-Host ""
Write-Host "  To edit a scene after generation:" -ForegroundColor White
Write-Host "    edit scene 3 in ${LessonId}: [describe your change]" -ForegroundColor Yellow
Write-Host ("  " + ("-" * 36)) -ForegroundColor DarkGray
Write-Host ""
