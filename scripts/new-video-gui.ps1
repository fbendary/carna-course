Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# ── Paths ──────────────────────────────────────────────────────────────────────
$Root       = Split-Path $PSScriptRoot -Parent
$ToolsDir   = Join-Path $PSScriptRoot 'tools'
$WhisperDir = Join-Path $ToolsDir 'whisper'
$ModelsDir  = Join-Path $WhisperDir 'models'
$ModelPath  = Join-Path $ModelsDir 'ggml-base.en.bin'

# ── Colors ─────────────────────────────────────────────────────────────────────
$C_BG     = [System.Drawing.Color]::FromArgb(26,  13,  22)   # trueBlack
$C_PANEL  = [System.Drawing.Color]::FromArgb(55,  25,  49)   # aubergine
$C_INPUT  = [System.Drawing.Color]::FromArgb(37,  16,  31)   # aubergineDeep
$C_CREAM  = [System.Drawing.Color]::FromArgb(252, 243, 228)  # cream
$C_GOLD   = [System.Drawing.Color]::FromArgb(251, 222, 156)  # gold
$C_MUTED  = [System.Drawing.Color]::FromArgb(180, 160, 130)  # muted
$C_GREEN  = [System.Drawing.Color]::FromArgb(79,  122,  82)
$C_RED    = [System.Drawing.Color]::FromArgb(168,  68,  63)

# ── Form ───────────────────────────────────────────────────────────────────────
$form                  = New-Object System.Windows.Forms.Form
$form.Text             = "Carna Course - New Video"
$form.Size             = New-Object System.Drawing.Size(580, 640)
$form.StartPosition    = "CenterScreen"
$form.BackColor        = $C_BG
$form.ForeColor        = $C_CREAM
$form.FormBorderStyle  = "FixedDialog"
$form.MaximizeBox      = $false
$form.Font             = New-Object System.Drawing.Font("Segoe UI", 10)

# ── Helper: label ──────────────────────────────────────────────────────────────
function MakeLabel($text, $x, $y, $w = 120, $h = 22) {
    $l           = New-Object System.Windows.Forms.Label
    $l.Text      = $text
    $l.Location  = New-Object System.Drawing.Point($x, $y)
    $l.Size      = New-Object System.Drawing.Size($w, $h)
    $l.ForeColor = $C_MUTED
    $l.Font      = New-Object System.Drawing.Font("Segoe UI", 9)
    return $l
}

# ── Header ─────────────────────────────────────────────────────────────────────
$hdrPanel           = New-Object System.Windows.Forms.Panel
$hdrPanel.Location  = New-Object System.Drawing.Point(0, 0)
$hdrPanel.Size      = New-Object System.Drawing.Size(580, 70)
$hdrPanel.BackColor = $C_PANEL

$hdrTitle           = New-Object System.Windows.Forms.Label
$hdrTitle.Text      = "CARNA COURSE"
$hdrTitle.Font      = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$hdrTitle.ForeColor = $C_GOLD
$hdrTitle.Location  = New-Object System.Drawing.Point(24, 14)
$hdrTitle.AutoSize  = $true

$hdrSub             = New-Object System.Windows.Forms.Label
$hdrSub.Text        = "New Video Setup"
$hdrSub.Font        = New-Object System.Drawing.Font("Segoe UI", 16, [System.Drawing.FontStyle]::Bold)
$hdrSub.ForeColor   = $C_CREAM
$hdrSub.Location    = New-Object System.Drawing.Point(22, 32)
$hdrSub.AutoSize    = $true

$hdrPanel.Controls.AddRange(@($hdrTitle, $hdrSub))
$form.Controls.Add($hdrPanel)

# ── Input panel ────────────────────────────────────────────────────────────────
$inputPanel           = New-Object System.Windows.Forms.Panel
$inputPanel.Location  = New-Object System.Drawing.Point(20, 86)
$inputPanel.Size      = New-Object System.Drawing.Size(536, 175)
$inputPanel.BackColor = $C_PANEL
$inputPanel.Padding   = New-Object System.Windows.Forms.Padding(0)

# Lesson ID
$lblId = MakeLabel "Lesson ID" 16 16
$txtId              = New-Object System.Windows.Forms.TextBox
$txtId.Location     = New-Object System.Drawing.Point(16, 38)
$txtId.Size         = New-Object System.Drawing.Size(200, 28)
$txtId.BackColor    = $C_INPUT
$txtId.ForeColor    = $C_CREAM
$txtId.BorderStyle  = "FixedSingle"
$txtId.Text         = "m1_4"

# Title
$lblTitle = MakeLabel "Lesson Title" 240 16
$txtTitle              = New-Object System.Windows.Forms.TextBox
$txtTitle.Location     = New-Object System.Drawing.Point(240, 38)
$txtTitle.Size         = New-Object System.Drawing.Size(280, 28)
$txtTitle.BackColor    = $C_INPUT
$txtTitle.ForeColor    = $C_CREAM
$txtTitle.BorderStyle  = "FixedSingle"

# MP3 Path
$lblMp3 = MakeLabel "MP3 Voiceover" 16 80
$txtMp3              = New-Object System.Windows.Forms.TextBox
$txtMp3.Location     = New-Object System.Drawing.Point(16, 102)
$txtMp3.Size         = New-Object System.Drawing.Size(400, 28)
$txtMp3.BackColor    = $C_INPUT
$txtMp3.ForeColor    = $C_CREAM
$txtMp3.BorderStyle  = "FixedSingle"

$btnBrowse              = New-Object System.Windows.Forms.Button
$btnBrowse.Location     = New-Object System.Drawing.Point(424, 101)
$btnBrowse.Size         = New-Object System.Drawing.Size(96, 30)
$btnBrowse.Text         = "Browse..."
$btnBrowse.BackColor    = $C_INPUT
$btnBrowse.ForeColor    = $C_GOLD
$btnBrowse.FlatStyle    = "Flat"
$btnBrowse.FlatAppearance.BorderColor = $C_MUTED

$btnBrowse.Add_Click({
    $dlg = New-Object System.Windows.Forms.OpenFileDialog
    $dlg.Filter = "MP3 files (*.mp3)|*.mp3|All files (*.*)|*.*"
    $dlg.Title  = "Select voiceover MP3"
    if ($dlg.ShowDialog() -eq "OK") {
        $txtMp3.Text = $dlg.FileName
    }
})

# Generate button
$btnGo              = New-Object System.Windows.Forms.Button
$btnGo.Location     = New-Object System.Drawing.Point(16, 144)
$btnGo.Size         = New-Object System.Drawing.Size(504, 18)
$btnGo.Text         = "Set Up and Transcribe"
$btnGo.BackColor    = $C_GOLD
$btnGo.ForeColor    = $C_BG
$btnGo.FlatStyle    = "Flat"
$btnGo.FlatAppearance.BorderSize = 0
$btnGo.Font         = New-Object System.Drawing.Font("Segoe UI", 10, [System.Drawing.FontStyle]::Bold)

$inputPanel.Controls.AddRange(@($lblId, $txtId, $lblTitle, $txtTitle, $lblMp3, $txtMp3, $btnBrowse, $btnGo))
$form.Controls.Add($inputPanel)

# ── Progress bar ───────────────────────────────────────────────────────────────
$progress              = New-Object System.Windows.Forms.ProgressBar
$progress.Location     = New-Object System.Drawing.Point(20, 272)
$progress.Size         = New-Object System.Drawing.Size(536, 6)
$progress.Style        = "Marquee"
$progress.MarqueeAnimationSpeed = 0
$progress.BackColor    = $C_PANEL
$form.Controls.Add($progress)

# ── Log box ────────────────────────────────────────────────────────────────────
$lblLog           = MakeLabel "Log" 20 286 60 18
$lblLog.ForeColor = $C_MUTED
$form.Controls.Add($lblLog)

$logBox              = New-Object System.Windows.Forms.RichTextBox
$logBox.Location     = New-Object System.Drawing.Point(20, 308)
$logBox.Size         = New-Object System.Drawing.Size(536, 268)
$logBox.BackColor    = $C_PANEL
$logBox.ForeColor    = $C_CREAM
$logBox.BorderStyle  = "None"
$logBox.ReadOnly     = $true
$logBox.Font         = New-Object System.Drawing.Font("Consolas", 9)
$logBox.ScrollBars   = "Vertical"
$form.Controls.Add($logBox)

# ── Status bar ─────────────────────────────────────────────────────────────────
$statusBar              = New-Object System.Windows.Forms.Panel
$statusBar.Location     = New-Object System.Drawing.Point(0, 590)
$statusBar.Size         = New-Object System.Drawing.Size(580, 24)
$statusBar.BackColor    = $C_PANEL

$statusLabel              = New-Object System.Windows.Forms.Label
$statusLabel.Text         = "Ready"
$statusLabel.Location     = New-Object System.Drawing.Point(12, 4)
$statusLabel.AutoSize     = $true
$statusLabel.ForeColor    = $C_MUTED
$statusLabel.Font         = New-Object System.Drawing.Font("Segoe UI", 8)
$statusBar.Controls.Add($statusLabel)
$form.Controls.Add($statusBar)

# ── Log helper ─────────────────────────────────────────────────────────────────
function Log($msg, $color = "White") {
    if ($logBox.InvokeRequired) {
        $logBox.Invoke([Action]{
            $logBox.SelectionStart  = $logBox.TextLength
            $logBox.SelectionLength = 0
            $logBox.SelectionColor  = [System.Drawing.Color]::$color
            $logBox.AppendText($msg + "`r`n")
            $logBox.ScrollToCaret()
        })
    } else {
        $logBox.SelectionStart  = $logBox.TextLength
        $logBox.SelectionLength = 0
        $logBox.SelectionColor  = [System.Drawing.Color]::$color
        $logBox.AppendText($msg + "`r`n")
        $logBox.ScrollToCaret()
    }
}

function SetStatus($msg) {
    if ($statusLabel.InvokeRequired) {
        $statusLabel.Invoke([Action]{ $statusLabel.Text = $msg })
    } else {
        $statusLabel.Text = $msg
    }
}

# ── Generate button click ───────────────────────────────────────────────────────
$btnGo.Add_Click({
    $lessonId = $txtId.Text.Trim()
    $title    = $txtTitle.Text.Trim()
    $mp3Path  = $txtMp3.Text.Trim().Trim('"').Trim("'")

    if (-not $lessonId) { [System.Windows.Forms.MessageBox]::Show("Enter a Lesson ID.", "Missing Field"); return }
    if (-not $title)    { [System.Windows.Forms.MessageBox]::Show("Enter a Lesson Title.", "Missing Field"); return }
    if (-not $mp3Path)  { [System.Windows.Forms.MessageBox]::Show("Select an MP3 file.", "Missing Field"); return }
    if (-not (Test-Path $mp3Path)) { [System.Windows.Forms.MessageBox]::Show("MP3 not found:`n$mp3Path", "File Not Found"); return }

    # Disable inputs during run
    $btnGo.Enabled    = $false
    $btnBrowse.Enabled = $false
    $txtId.Enabled    = $false
    $txtTitle.Enabled = $false
    $txtMp3.Enabled   = $false
    $logBox.Clear()
    $progress.MarqueeAnimationSpeed = 30

    # Capture values for the thread
    $lid   = $lessonId
    $ttl   = $title
    $mp3   = $mp3Path
    $root  = $Root
    $tDir  = $ToolsDir
    $wDir  = $WhisperDir
    $mDir  = $ModelsDir
    $mPath = $ModelPath

    # Background thread
    $thread = [System.Threading.Thread]::new([System.Threading.ThreadStart]{
        try {
            $lessonDir  = Join-Path $root "lessons\$lid"
            $audioDest  = Join-Path $lessonDir "audio.mp3"
            $srcDir     = Join-Path $lessonDir "src"
            $scenesDir  = Join-Path $srcDir "scenes"
            $txPath     = Join-Path $lessonDir "transcript.json"

            Log "Creating lessons/$lid/ ..." "Cyan"
            SetStatus "Creating folder..."
            New-Item -ItemType Directory -Force -Path $lessonDir | Out-Null
            New-Item -ItemType Directory -Force -Path $srcDir    | Out-Null
            New-Item -ItemType Directory -Force -Path $scenesDir | Out-Null
            Copy-Item $mp3 $audioDest -Force
            Log "[OK] Audio copied -> lessons/$lid/audio.mp3" "Green"

            # Find whisper binary
            $wExe = Get-ChildItem $wDir -Recurse -Filter '*.exe' -ErrorAction SilentlyContinue |
                Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
                Select-Object -First 1 -ExpandProperty FullName

            if (-not $wExe) {
                Log "whisper.cpp not found - downloading..." "Cyan"
                SetStatus "Downloading whisper.cpp..."
                New-Item -ItemType Directory -Force -Path $wDir | Out-Null
                New-Item -ItemType Directory -Force -Path $mDir | Out-Null

                $api   = Invoke-RestMethod 'https://api.github.com/repos/ggerganov/whisper.cpp/releases/latest'
                $asset = $api.assets |
                    Where-Object {
                        $_.name -match '(?i)(whisper).*(win|windows).*(x64).*\.zip' -or
                        $_.name -match '(?i)whisper-blas-bin-x64\.zip' -or
                        $_.name -match '(?i)whisper-bin-x64\.zip'
                    } | Select-Object -First 1

                if (-not $asset) {
                    $asset = $api.assets |
                        Where-Object { $_.name -match '(?i)x64.*\.zip' } |
                        Select-Object -First 1
                }
                if (-not $asset) { throw "No Windows x64 binary found in whisper.cpp release." }

                Log "Downloading $($asset.name) ..." "Cyan"
                $zipPath = Join-Path $tDir 'whisper-download.zip'
                Invoke-WebRequest $asset.browser_download_url -OutFile $zipPath
                Expand-Archive $zipPath -DestinationPath $wDir -Force
                Remove-Item $zipPath -ErrorAction SilentlyContinue

                $wExe = Get-ChildItem $wDir -Recurse -Filter '*.exe' |
                    Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
                    Select-Object -First 1 -ExpandProperty FullName

                if (-not $wExe) { throw "Could not locate whisper executable after extraction." }
                Log "[OK] whisper.cpp installed" "Green"
            } else {
                Log "[OK] whisper.cpp ready: $(Split-Path $wExe -Leaf)" "Green"
            }

            # Model
            if (-not (Test-Path $mPath)) {
                Log "Downloading ggml-base.en model (~142 MB) ..." "Cyan"
                SetStatus "Downloading model..."
                New-Item -ItemType Directory -Force -Path $mDir | Out-Null
                Invoke-WebRequest `
                    'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin' `
                    -OutFile $mPath
                Log "[OK] Model downloaded" "Green"
            } else {
                Log "[OK] Model ready" "Green"
            }

            # Transcribe
            Log "Transcribing audio - this takes 1-3 minutes ..." "Cyan"
            SetStatus "Transcribing..."
            $rawPrefix = Join-Path $lessonDir "transcript_raw"

            Start-Process -FilePath $wExe `
                -ArgumentList "-m `"$mPath`" -f `"$audioDest`" -ojf -of `"$rawPrefix`" -l en --no-prints" `
                -Wait -WindowStyle Hidden

            $rawJson = "$rawPrefix.json"
            if (-not (Test-Path $rawJson)) {
                Start-Process -FilePath $wExe `
                    -ArgumentList "-m `"$mPath`" -f `"$audioDest`" -ojf -of `"$rawPrefix`" -l en" `
                    -Wait -WindowStyle Hidden
            }
            if (-not (Test-Path $rawJson)) {
                throw "Transcription produced no output file."
            }

            # Parse
            Log "Processing transcript ..." "Cyan"
            SetStatus "Processing..."
            $raw = Get-Content $rawJson -Raw -Encoding UTF8 | ConvertFrom-Json
            $rawSegs = if ($raw.transcription) { $raw.transcription } else { $raw.result.transcription }

            $segments = @()
            foreach ($seg in $rawSegs) {
                $startMs = if ($seg.offsets) { $seg.offsets.from } else { $seg.start * 1000 }
                $endMs   = if ($seg.offsets) { $seg.offsets.to   } else { $seg.end   * 1000 }
                $txt     = $seg.text.Trim()
                if ($txt) {
                    $segments += [PSCustomObject]@{
                        start = [math]::Round($startMs / 1000.0, 3)
                        end   = [math]::Round($endMs   / 1000.0, 3)
                        text  = $txt
                    }
                }
            }

            $totalDur = if ($segments.Count -gt 0) { $segments[-1].end } else { 0 }
            $tx = [ordered]@{
                lessonId        = $lid
                title           = $ttl
                audioFile       = "lessons/$lid/audio.mp3"
                durationSeconds = $totalDur
                segments        = $segments
            }
            $tx | ConvertTo-Json -Depth 10 | Set-Content $txPath -Encoding UTF8
            Remove-Item $rawJson -ErrorAction SilentlyContinue

            $mins = [math]::Floor($totalDur / 60)
            $secs = [math]::Round($totalDur % 60)
            Log "[OK] Transcript saved ($($segments.Count) segments, ${mins}m ${secs}s)" "Green"
            Log "" "White"
            Log "Done! In Claude Code, say:" "White"
            Log "  generate video for lesson $lid" "Yellow"
            SetStatus "Complete"

            # Re-enable UI
            $form.Invoke([Action]{
                $btnGo.Enabled     = $true
                $btnBrowse.Enabled = $true
                $txtId.Enabled     = $true
                $txtTitle.Enabled  = $true
                $txtMp3.Enabled    = $true
                $progress.MarqueeAnimationSpeed = 0
            })

            [System.Windows.Forms.MessageBox]::Show(
                "Transcription complete!`n`nLesson: $lid`nDuration: ${mins}m ${secs}s`nSegments: $($segments.Count)`n`nNow go to Claude Code and say:`n  generate video for lesson $lid",
                "Setup Complete",
                [System.Windows.Forms.MessageBoxButtons]::OK,
                [System.Windows.Forms.MessageBoxIcon]::Information
            ) | Out-Null
        }
        catch {
            Log "[X] Error: $_" "Red"
            SetStatus "Error"
            $form.Invoke([Action]{
                $btnGo.Enabled     = $true
                $btnBrowse.Enabled = $true
                $txtId.Enabled     = $true
                $txtTitle.Enabled  = $true
                $txtMp3.Enabled    = $true
                $progress.MarqueeAnimationSpeed = 0
            })
        }
    })

    $thread.IsBackground = $true
    $thread.Start()
})

# ── Launch ─────────────────────────────────────────────────────────────────────
[System.Windows.Forms.Application]::EnableVisualStyles()
$form.Add_Shown({ $form.Activate() })
[void]$form.ShowDialog()
