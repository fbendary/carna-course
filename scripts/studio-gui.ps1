Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# ── Paths ──────────────────────────────────────────────────────────────────────
$Root       = Split-Path $PSScriptRoot -Parent
$ToolsDir   = Join-Path $PSScriptRoot 'tools'
$WhisperDir = Join-Path $ToolsDir 'whisper'
$ModelsDir  = Join-Path $WhisperDir 'models'
$ModelPath  = Join-Path $ModelsDir 'ggml-base.en.bin'
$LessonsDir = Join-Path $Root 'lessons'

# ── Brand colors ───────────────────────────────────────────────────────────────
$C_BG    = [System.Drawing.Color]::FromArgb(26,  13,  22)
$C_PANEL = [System.Drawing.Color]::FromArgb(55,  25,  49)
$C_INPUT = [System.Drawing.Color]::FromArgb(37,  16,  31)
$C_CREAM = [System.Drawing.Color]::FromArgb(252, 243, 228)
$C_GOLD  = [System.Drawing.Color]::FromArgb(251, 222, 156)
$C_MUTED = [System.Drawing.Color]::FromArgb(150, 120, 110)
$C_GREEN = [System.Drawing.Color]::FromArgb(79,  122,  82)
$C_RED   = [System.Drawing.Color]::FromArgb(168,  68,  63)

# ── Shared state (script-scope so threads can read) ────────────────────────────
$script:pollTimer   = $null
$script:claudeProc  = $null
$script:watchPath   = $null

# ══════════════════════════════════════════════════════════════════════════════
# FORM
# ══════════════════════════════════════════════════════════════════════════════

$form               = New-Object System.Windows.Forms.Form
$form.Text          = "Carna Studio"
$form.Size          = New-Object System.Drawing.Size(720, 760)
$form.StartPosition = "CenterScreen"
$form.BackColor     = $C_BG
$form.ForeColor     = $C_CREAM
$form.FormBorderStyle = "FixedDialog"
$form.MaximizeBox   = $false
$form.Font          = New-Object System.Drawing.Font("Segoe UI", 10)

# Header
$hdr           = New-Object System.Windows.Forms.Panel
$hdr.Location  = New-Object System.Drawing.Point(0, 0)
$hdr.Size      = New-Object System.Drawing.Size(720, 64)
$hdr.BackColor = $C_PANEL

$lBrand = New-Object System.Windows.Forms.Label
$lBrand.Text = "CARNA COURSE"; $lBrand.ForeColor = $C_GOLD
$lBrand.Font = New-Object System.Drawing.Font("Segoe UI", 8, [System.Drawing.FontStyle]::Bold)
$lBrand.Location = New-Object System.Drawing.Point(20, 10); $lBrand.AutoSize = $true

$lTitle = New-Object System.Windows.Forms.Label
$lTitle.Text = "Video Studio"; $lTitle.ForeColor = $C_CREAM
$lTitle.Font = New-Object System.Drawing.Font("Segoe UI", 18, [System.Drawing.FontStyle]::Bold)
$lTitle.Location = New-Object System.Drawing.Point(18, 26); $lTitle.AutoSize = $true

$hdr.Controls.AddRange(@($lBrand, $lTitle))
$form.Controls.Add($hdr)

# Tab bar
$tabBar = New-Object System.Windows.Forms.Panel
$tabBar.Location = New-Object System.Drawing.Point(0, 64)
$tabBar.Size     = New-Object System.Drawing.Size(720, 38)
$tabBar.BackColor = $C_INPUT

function NewTabBtn($text, $x, $active) {
    $b = New-Object System.Windows.Forms.Button
    $b.Text = $text; $b.Location = New-Object System.Drawing.Point($x, 0)
    $b.Size = New-Object System.Drawing.Size(160, 38); $b.FlatStyle = "Flat"
    $b.FlatAppearance.BorderSize = 0
    $b.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
    $b.BackColor = if ($active) { $C_PANEL } else { $C_INPUT }
    $b.ForeColor = if ($active) { $C_GOLD  } else { $C_MUTED }
    return $b
}
$btnTabGen  = NewTabBtn "  New Video"  0   $true
$btnTabEdit = NewTabBtn "  Edit Scene" 160 $false
$tabBar.Controls.AddRange(@($btnTabGen, $btnTabEdit))
$form.Controls.Add($tabBar)

# ══════════════════════════════════════════════════════════════════════════════
# UI HELPERS
# ══════════════════════════════════════════════════════════════════════════════

function NewLbl($txt, $x, $y, $parent) {
    $l = New-Object System.Windows.Forms.Label
    $l.Text = $txt; $l.ForeColor = $C_MUTED
    $l.Font = New-Object System.Drawing.Font("Segoe UI", 8)
    $l.Location = New-Object System.Drawing.Point($x, $y); $l.AutoSize = $true
    $parent.Controls.Add($l)
}

function NewTxt($x, $y, $w, $parent, $default = "") {
    $t = New-Object System.Windows.Forms.TextBox
    $t.Location = New-Object System.Drawing.Point($x, $y)
    $t.Size = New-Object System.Drawing.Size($w, 26)
    $t.BackColor = $C_INPUT; $t.ForeColor = $C_CREAM
    $t.BorderStyle = "FixedSingle"; $t.Text = $default
    $parent.Controls.Add($t); return $t
}

function NewBtn($txt, $x, $y, $w, $h, $parent, $gold = $false) {
    $b = New-Object System.Windows.Forms.Button
    $b.Text = $txt; $b.Location = New-Object System.Drawing.Point($x, $y)
    $b.Size = New-Object System.Drawing.Size($w, $h); $b.FlatStyle = "Flat"
    if ($gold) {
        $b.FlatAppearance.BorderSize = 0
        $b.BackColor = $C_GOLD; $b.ForeColor = $C_BG
        $b.Font = New-Object System.Drawing.Font("Segoe UI", 10, [System.Drawing.FontStyle]::Bold)
    } else {
        $b.FlatAppearance.BorderSize = 1; $b.FlatAppearance.BorderColor = $C_MUTED
        $b.BackColor = $C_INPUT; $b.ForeColor = $C_GOLD
    }
    $parent.Controls.Add($b); return $b
}

function NewCombo($x, $y, $w, $parent) {
    $c = New-Object System.Windows.Forms.ComboBox
    $c.Location = New-Object System.Drawing.Point($x, $y)
    $c.Size = New-Object System.Drawing.Size($w, 26)
    $c.BackColor = $C_INPUT; $c.ForeColor = $C_CREAM
    $c.FlatStyle = "Flat"; $c.DropDownStyle = "DropDownList"
    $parent.Controls.Add($c); return $c
}

function NewPanel {
    $p = New-Object System.Windows.Forms.Panel
    $p.Location  = New-Object System.Drawing.Point(0, 102)
    $p.Size      = New-Object System.Drawing.Size(720, 200)
    $p.BackColor = $C_PANEL
    return $p
}

# ══════════════════════════════════════════════════════════════════════════════
# TAB 1 — NEW VIDEO
# ══════════════════════════════════════════════════════════════════════════════

$panelGen = NewPanel
$form.Controls.Add($panelGen)

NewLbl "Lesson ID"    18 14 $panelGen
NewLbl "Lesson Title" 150 14 $panelGen
$txtId    = NewTxt  18 34 120 $panelGen "m1_4"
$txtTitle = NewTxt 150 34 390 $panelGen ""

NewLbl "MP3 Voiceover" 18 76 $panelGen
$txtMp3      = NewTxt  18  96 530 $panelGen ""
$btnBrowse   = NewBtn "Browse" 556 95 126 28 $panelGen $false

$btnBrowse.Add_Click({
    $dlg = New-Object System.Windows.Forms.OpenFileDialog
    $dlg.Filter = "MP3 files (*.mp3)|*.mp3|All files (*.*)|*.*"
    if ($dlg.ShowDialog() -eq "OK") { $txtMp3.Text = $dlg.FileName }
})

$btnGenerate = NewBtn "Generate Video" 18 146 664 42 $panelGen $true

# ══════════════════════════════════════════════════════════════════════════════
# TAB 2 — EDIT SCENE
# ══════════════════════════════════════════════════════════════════════════════

$panelEdit = NewPanel
$panelEdit.Visible = $false
$form.Controls.Add($panelEdit)

NewLbl "Lesson" 18 14 $panelEdit
NewLbl "Scene"  260 14 $panelEdit
$cmbLesson = NewCombo  18 34 230 $panelEdit
$cmbScene  = NewCombo 260 34 422 $panelEdit

NewLbl "Describe the change" 18 76 $panelEdit
$txtChange = New-Object System.Windows.Forms.RichTextBox
$txtChange.Location = New-Object System.Drawing.Point(18, 96)
$txtChange.Size     = New-Object System.Drawing.Size(664, 58)
$txtChange.BackColor = $C_INPUT; $txtChange.ForeColor = $C_CREAM
$txtChange.BorderStyle = "None"
$txtChange.Font = New-Object System.Drawing.Font("Segoe UI", 10)
$panelEdit.Controls.Add($txtChange)

$btnApplyEdit = NewBtn "Apply Edit" 18 164 664 28 $panelEdit $true

function RefreshLessons {
    $cmbLesson.Items.Clear()
    if (Test-Path $LessonsDir) {
        Get-ChildItem $LessonsDir -Directory |
            Where-Object { $_.Name -ne '_TEMPLATE' } |
            ForEach-Object { [void]$cmbLesson.Items.Add($_.Name) }
    }
    if ($cmbLesson.Items.Count -gt 0) { $cmbLesson.SelectedIndex = 0 }
}

$cmbLesson.Add_SelectedIndexChanged({
    $cmbScene.Items.Clear()
    $lid = $cmbLesson.SelectedItem; if (-not $lid) { return }
    $f = Join-Path $LessonsDir "$lid\src\timing.ts"
    if (-not (Test-Path $f)) { return }
    [regex]::Matches((Get-Content $f -Raw), "key:\s*'(s\d+)',\s*name:\s*'([^']+)'") |
        ForEach-Object { [void]$cmbScene.Items.Add("$($_.Groups[1].Value) | $($_.Groups[2].Value)") }
    if ($cmbScene.Items.Count -gt 0) { $cmbScene.SelectedIndex = 0 }
})

# Tab switching
$btnTabGen.Add_Click({
    $panelGen.Visible = $true; $panelEdit.Visible = $false
    $btnTabGen.BackColor = $C_PANEL; $btnTabGen.ForeColor = $C_GOLD
    $btnTabEdit.BackColor = $C_INPUT; $btnTabEdit.ForeColor = $C_MUTED
})
$btnTabEdit.Add_Click({
    RefreshLessons
    $panelGen.Visible = $false; $panelEdit.Visible = $true
    $btnTabGen.BackColor = $C_INPUT; $btnTabGen.ForeColor = $C_MUTED
    $btnTabEdit.BackColor = $C_PANEL; $btnTabEdit.ForeColor = $C_GOLD
})

# ══════════════════════════════════════════════════════════════════════════════
# LOG + STATUS
# ══════════════════════════════════════════════════════════════════════════════

$lActivity = New-Object System.Windows.Forms.Label
$lActivity.Text = "Activity"; $lActivity.ForeColor = $C_MUTED
$lActivity.Font = New-Object System.Drawing.Font("Segoe UI", 8)
$lActivity.Location = New-Object System.Drawing.Point(20, 312); $lActivity.AutoSize = $true
$form.Controls.Add($lActivity)

$prog = New-Object System.Windows.Forms.ProgressBar
$prog.Location = New-Object System.Drawing.Point(20, 308)
$prog.Size     = New-Object System.Drawing.Size(676, 4)
$prog.Style    = "Marquee"; $prog.MarqueeAnimationSpeed = 0
$form.Controls.Add($prog)

$logBox = New-Object System.Windows.Forms.RichTextBox
$logBox.Location    = New-Object System.Drawing.Point(20, 330)
$logBox.Size        = New-Object System.Drawing.Size(676, 320)
$logBox.BackColor   = $C_PANEL; $logBox.ForeColor = $C_CREAM
$logBox.BorderStyle = "None"; $logBox.ReadOnly = $true
$logBox.Font        = New-Object System.Drawing.Font("Consolas", 8.5)
$logBox.ScrollBars  = "Vertical"
$form.Controls.Add($logBox)

$statusBar = New-Object System.Windows.Forms.Panel
$statusBar.Location = New-Object System.Drawing.Point(0, 664)
$statusBar.Size     = New-Object System.Drawing.Size(720, 52)
$statusBar.BackColor = $C_PANEL

$statusLbl = New-Object System.Windows.Forms.Label
$statusLbl.Text = "Ready"; $statusLbl.ForeColor = $C_MUTED
$statusLbl.Font = New-Object System.Drawing.Font("Segoe UI", 9)
$statusLbl.Location = New-Object System.Drawing.Point(16, 16); $statusLbl.AutoSize = $true
$statusBar.Controls.Add($statusLbl)

$btnAction = New-Object System.Windows.Forms.Button
$btnAction.Visible   = $false
$btnAction.Location  = New-Object System.Drawing.Point(490, 10)
$btnAction.Size      = New-Object System.Drawing.Size(206, 34)
$btnAction.FlatStyle = "Flat"; $btnAction.FlatAppearance.BorderSize = 0
$btnAction.BackColor = $C_GREEN; $btnAction.ForeColor = $C_CREAM
$btnAction.Font = New-Object System.Drawing.Font("Segoe UI", 9, [System.Drawing.FontStyle]::Bold)
$btnAction.Add_Click({ if ($btnAction.Tag -and (Test-Path $btnAction.Tag)) { Start-Process $btnAction.Tag } })
$statusBar.Controls.Add($btnAction)
$form.Controls.Add($statusBar)

# ══════════════════════════════════════════════════════════════════════════════
# THREAD-SAFE HELPERS  (all UI updates go through these)
# ══════════════════════════════════════════════════════════════════════════════

function LogLine($msg, $col = "White") {
    $act = [Action]{
        $logBox.SelectionStart  = $logBox.TextLength
        $logBox.SelectionLength = 0
        try   { $logBox.SelectionColor = [System.Drawing.Color]::$col }
        catch { $logBox.SelectionColor = $C_CREAM }
        $logBox.AppendText($msg + "`r`n")
        $logBox.ScrollToCaret()
    }
    if ($logBox.InvokeRequired) { $logBox.Invoke($act) } else { $act.Invoke() }
}

function SetStatus($msg, $col = "Silver") {
    $act = [Action]{
        $statusLbl.Text = $msg
        try   { $statusLbl.ForeColor = [System.Drawing.Color]::$col }
        catch { $statusLbl.ForeColor = $C_MUTED }
    }
    if ($statusLbl.InvokeRequired) { $statusLbl.Invoke($act) } else { $act.Invoke() }
}

function SetBusy($on) {
    $act = [Action]{
        $prog.MarqueeAnimationSpeed = if ($on) { 25 } else { 0 }
        foreach ($c in @($btnGenerate, $btnApplyEdit, $btnTabGen, $btnTabEdit)) { $c.Enabled = -not $on }
    }
    if ($form.InvokeRequired) { $form.Invoke($act) } else { $act.Invoke() }
}

# Poll on the UI thread (Forms.Timer must live on UI thread)
function StartPolling($path, $label) {
    $script:watchPath = $path
    if ($script:pollTimer) { $script:pollTimer.Stop(); $script:pollTimer.Dispose() }
    $t = New-Object System.Windows.Forms.Timer
    $t.Interval = 5000
    $t.Add_Tick({
        if (Test-Path $script:watchPath) {
            $script:pollTimer.Stop()
            $btnAction.Text    = $label
            $btnAction.Tag     = $script:watchPath
            $btnAction.Visible = $true
            LogLine ""
            LogLine "[OK] Ready: $(Split-Path $script:watchPath -Leaf)" "Green"
            SetStatus "Complete" "Green"
            SetBusy $false
        }
    })
    $script:pollTimer = $t
    $t.Start()
}

# ══════════════════════════════════════════════════════════════════════════════
# WHISPER HELPERS
# ══════════════════════════════════════════════════════════════════════════════

function EnsureWhisper {
    $wExe = Get-ChildItem $WhisperDir -Recurse -Filter '*.exe' -ErrorAction SilentlyContinue |
        Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
        Select-Object -First 1 -ExpandProperty FullName
    if (-not $wExe) {
        LogLine "Downloading whisper.cpp..." "Cyan"
        New-Item -ItemType Directory -Force -Path $WhisperDir | Out-Null
        New-Item -ItemType Directory -Force -Path $ModelsDir  | Out-Null
        $api   = Invoke-RestMethod 'https://api.github.com/repos/ggerganov/whisper.cpp/releases/latest'
        $asset = $api.assets | Where-Object {
            $_.name -match '(?i)(whisper).*(win|windows).*(x64).*\.zip' -or
            $_.name -match '(?i)whisper-blas-bin-x64\.zip' -or
            $_.name -match '(?i)whisper-bin-x64\.zip'
        } | Select-Object -First 1
        if (-not $asset) {
            $asset = $api.assets | Where-Object { $_.name -match '(?i)x64.*\.zip' } | Select-Object -First 1
        }
        if (-not $asset) { throw "Could not find Windows whisper.cpp binary." }
        $zip = Join-Path $ToolsDir 'w.zip'
        LogLine "Downloading $($asset.name)..." "Cyan"
        Invoke-WebRequest $asset.browser_download_url -OutFile $zip
        Expand-Archive $zip -DestinationPath $WhisperDir -Force
        Remove-Item $zip -ErrorAction SilentlyContinue
        $wExe = Get-ChildItem $WhisperDir -Recurse -Filter '*.exe' |
            Where-Object { $_.Name -match 'whisper|main' -and $_.Name -notmatch 'test|bench|quantize' } |
            Select-Object -First 1 -ExpandProperty FullName
        if (-not $wExe) { throw "Whisper exe not found after extraction." }
        LogLine "[OK] whisper.cpp installed" "Green"
    } else { LogLine "[OK] whisper.cpp ready" "Green" }

    if (-not (Test-Path $ModelPath)) {
        LogLine "Downloading ggml-base.en model (~142 MB)..." "Cyan"
        New-Item -ItemType Directory -Force -Path $ModelsDir | Out-Null
        Invoke-WebRequest 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.en.bin' -OutFile $ModelPath
        LogLine "[OK] Model downloaded" "Green"
    } else { LogLine "[OK] Model ready" "Green" }
    return $wExe
}

function Transcribe($wExe, $mp3, $lessonDir, $lid, $title) {
    $audioDest = Join-Path $lessonDir "audio.mp3"
    Copy-Item $mp3 $audioDest -Force
    LogLine "[OK] Audio copied" "Green"
    LogLine "Transcribing (1-3 min)..." "Cyan"
    $pre = Join-Path $lessonDir "transcript_raw"
    Start-Process $wExe -ArgumentList "-m `"$ModelPath`" -f `"$audioDest`" -ojf -of `"$pre`" -l en --no-prints" -Wait -WindowStyle Hidden
    if (-not (Test-Path "$pre.json")) {
        Start-Process $wExe -ArgumentList "-m `"$ModelPath`" -f `"$audioDest`" -ojf -of `"$pre`" -l en" -Wait -WindowStyle Hidden
    }
    if (-not (Test-Path "$pre.json")) { throw "Transcription produced no output." }
    $raw  = Get-Content "$pre.json" -Raw -Encoding UTF8 | ConvertFrom-Json
    $segs = if ($raw.transcription) { $raw.transcription } else { $raw.result.transcription }
    $out  = @()
    foreach ($s in $segs) {
        $sm = if ($s.offsets) { $s.offsets.from } else { $s.start * 1000 }
        $em = if ($s.offsets) { $s.offsets.to   } else { $s.end   * 1000 }
        $t  = $s.text.Trim()
        if ($t) { $out += [PSCustomObject]@{ start=[math]::Round($sm/1000,3); end=[math]::Round($em/1000,3); text=$t } }
    }
    $dur = if ($out.Count -gt 0) { $out[-1].end } else { 0 }
    [ordered]@{ lessonId=$lid; title=$title; audioFile="lessons/$lid/audio.mp3"; durationSeconds=$dur; segments=$out } |
        ConvertTo-Json -Depth 10 | Set-Content (Join-Path $lessonDir "transcript.json") -Encoding UTF8
    Remove-Item "$pre.json" -ErrorAction SilentlyContinue
    $m = [math]::Floor($dur/60); $s = [math]::Round($dur%60)
    LogLine "[OK] Transcript: $($out.Count) segments, ${m}m ${s}s" "Green"
}

# ══════════════════════════════════════════════════════════════════════════════
# CLAUDE INVOCATION  (starts subprocess, streams output to log)
# ══════════════════════════════════════════════════════════════════════════════

function RunClaude($prompt) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName         = "claude"
    $psi.Arguments        = "-p --dangerously-skip-permissions --output-format stream-json --add-dir `"$Root`""
    $psi.WorkingDirectory = $Root
    $psi.UseShellExecute  = $false
    $psi.RedirectStandardInput  = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError  = $true
    $psi.CreateNoWindow   = $true

    $script:claudeProc = New-Object System.Diagnostics.Process
    $script:claudeProc.StartInfo = $psi
    $script:claudeProc.EnableRaisingEvents = $true

    $script:claudeProc.add_OutputDataReceived({
        param($s, $e)
        if (-not $e.Data) { return }
        try {
            $j = $e.Data | ConvertFrom-Json
            if ($j.type -eq 'assistant' -and $j.message.content) {
                foreach ($blk in $j.message.content) {
                    if ($blk.type -eq 'text' -and $blk.text.Trim()) {
                        $blk.text.Trim() -split "`n" | Where-Object { $_.Trim() } |
                            ForEach-Object { LogLine $_.Trim() "LightGray" }
                    }
                    if ($blk.type -eq 'tool_use') {
                        $detail = switch ($blk.name) {
                            'Write' { "Writing  $(Split-Path $blk.input.file_path -Leaf)" }
                            'Edit'  { "Editing  $(Split-Path $blk.input.file_path -Leaf)" }
                            'Read'  { "Reading  $(Split-Path $blk.input.file_path -Leaf)" }
                            'Bash'  { "Running: $($blk.input.command.Substring(0,[Math]::Min(72,$blk.input.command.Length)))" }
                            default { $blk.name }
                        }
                        LogLine "  -> $detail" "DarkGray"
                    }
                }
            }
            if ($j.type -eq 'result') {
                $col = if ($j.subtype -eq 'error') { "Red" } else { "Green" }
                LogLine ""; LogLine "Claude finished ($($j.subtype))" $col
                # If polling hasn't found the file yet, update status
                if ($j.subtype -ne 'success' -and -not (Test-Path $script:watchPath)) {
                    SetStatus "Claude reported an error - check the log" "Red"
                    SetBusy $false
                }
            }
        } catch {
            $raw = $e.Data.Trim()
            if ($raw) { LogLine $raw "DarkGray" }
        }
    })

    $script:claudeProc.add_ErrorDataReceived({
        param($s, $e)
        if ($e.Data -and $e.Data.Trim()) { LogLine $e.Data.Trim() "DarkGray" }
    })

    [void]$script:claudeProc.Start()
    $script:claudeProc.StandardInput.WriteLine($prompt)
    $script:claudeProc.StandardInput.Close()
    $script:claudeProc.BeginOutputReadLine()
    $script:claudeProc.BeginErrorReadLine()
}

# ══════════════════════════════════════════════════════════════════════════════
# PROMPTS
# ══════════════════════════════════════════════════════════════════════════════

function BuildGeneratePrompt($lid, $title) {
    $compId = $lid.Replace("_","-")
    $mp4    = "$Root\lessons\$lid\$($lid.ToUpper())_Video.mp4"
    return @"
You are a senior Remotion engineer and motion designer. Your task is to generate a complete, production-quality Carna Course health/nutrition explainer video and render it to an MP4.

PROJECT ROOT: $Root
LESSON ID: $lid
TRANSCRIPT FILE: $Root\lessons\$lid\transcript.json
AUDIO FILE:      $Root\lessons\$lid\audio.mp3
OUTPUT MP4:      $mp4

QUALITY REFERENCE (read these before writing any scenes):
  $Root\lessons\m1_3\src\scenes\Scene09_Cycle.tsx
  $Root\lessons\m1_3\src\scenes\Scene01_Hook.tsx
That is the exact visual and code quality standard you must meet.

DESIGN SYSTEM (available via import from '../ds' in each scene file):
Colors: cream #FCF3E4, aubergine #371931, aubergineDeep #25101F, plum #57345E,
        plumSubtle #6B4172, gold #FBDE9C, goldRich #C79A3F, ink #2A1C27, white #FFFFFF
Fonts: fonts.headline='Plus Jakarta Sans', fonts.body='Inter', fonts.mono='DM Mono'
fontStacks.headline="'Plus Jakarta Sans', sans-serif", fontStacks.body="'Inter', sans-serif"
Layout: SceneFrame (variant='light'|'dark', bleed?: boolean), Stage
Assets: GoldGlow (cx,cy,rx,ry,mode,peakOpacity)
Icons (all accept size and color props):
  IconArrowUp, IconArrowDown, IconArrowLeft, IconArrowRight,
  IconShield, IconRefreshLoop, IconCheck, IconX, IconStar, IconHeart,
  IconActivity, IconZap, IconTarget, IconTrendingUp, IconBarChart, IconCircle
Canvas: 1920x1080 at 60fps. SAFE_MARGIN=96px applied by SceneFrame. Use bleed for full-bleed SVG.

ANIMATION UTILITIES (import from '../anim' in each scene):
  kf(f, frames, values, easing?)  -- eased + clamped. Use for ALL entrances, exits, transforms.
  lin(f, frames, values)          -- linear + clamped. Use for draw-on effects, progress bars.
  breathe(f, period=90, amp=0.012)-- continuous scale oscillation. Apply to EVERY held element.
  wiggle(f, period=60, amp=4)     -- continuous positional oscillation.
  sec(s)                          -- converts seconds (relative to scene start) to frames at 60fps.
  seeded(n)                       -- deterministic pseudo-random. NEVER use Math.random().

QUALITY RULES (all non-negotiable):
1. SYNC      -- every animation beat maps to sec(beatSecond - sceneStartSecond). Hard requirement.
2. ALIVE     -- breathe() on every element held on screen for more than 30 frames. Nothing frozen.
3. SVG-FIRST -- complex visuals inside <svg viewBox="0 0 1920 1080"> on a bleed SceneFrame.
4. EASING    -- all entrances/exits via kf(). No raw CSS transitions or linear movement.
5. MINIMAL TEXT -- 2-3 short labels per scene maximum. Visuals carry the meaning.
6. CREATIVE  -- abstract geometric metaphor, not a literal illustration of the spoken words.
7. LAYERING  -- background enters first, mid-ground next, foreground last. Min 12 frame stagger.
8. EXIT      -- scenes over 300 frames fade or scale out in the final 30 frames.
9. COLOR     -- dark variant: cream/gold on aubergine. light variant: ink/plum on cream + gold accents.

EXECUTE THESE STEPS:

STEP 1 -- READ TRANSCRIPT
Read $Root\lessons\$lid\transcript.json
Note the total duration, all segments with timestamps, and the full narration content.

STEP 2 -- PLAN SCENES
Break the audio into 8-20 scenes (more for longer audio). For each:
- key: s01, s02, s03 ...
- name: "01 . ConceptName"
- startSeconds / endSeconds (must sum exactly to total audio duration)
- variant: light or dark (alternate; start dark for impact hooks)
- concept: what the VIEWER SEES -- a geometric or abstract visual metaphor
- beats: 3-6 animation events with absolute audio timestamps

STEP 3 -- WRITE ALL SCENE FILES
For each scene write a complete .tsx file to:
  $Root\lessons\$lid\src\scenes\Scene{NN}_{Name}.tsx

File pattern:
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { SceneFrame, colors, fonts, fontStacks, GoldGlow } from '../ds';
import { kf, lin, breathe, wiggle, sec, seeded } from '../anim';

export const Scene{NN}_{Name}: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <SceneFrame variant="{variant}">
      {/* SVG-first visuals, all beats synced, breathe() on held elements */}
    </SceneFrame>
  );
};

Write ALL scene files before moving to Step 4.

STEP 4 -- WRITE SCAFFOLDING
Create these files exactly:

$Root\lessons\$lid\src\ds.ts
  export * from '../../../videos/src/design-system';

$Root\lessons\$lid\src\anim.ts
  Copy the exact content of $Root\lessons\m1_3\src\anim.ts

$Root\lessons\$lid\src\timing.ts
  export const FPS = 60;
  export type SceneEntry = { key: string; name: string; durationInFrames: number };
  export const SCENES: SceneEntry[] = [ ...one entry per scene... ];
  export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.durationInFrames, 0);

$Root\lessons\$lid\src\scenes\index.ts
  import React from 'react';
  import { Scene01_Name } from './Scene01_Name';
  ... all scenes ...
  export const SCENE_COMPONENTS: Record<string, React.FC> = { s01: Scene01_Name, ... };

$Root\lessons\$lid\src\{VideoComponent}.tsx
  Same pattern as $Root\lessons\m1_3\src\BarriersVideo.tsx
  Audio src must be: staticFile('$lid/audio.mp3')

$Root\lessons\$lid\src\index.ts
  Export the video component and a meta object with:
    id: '$compId', component, durationInFrames: TOTAL_FRAMES, fps: FPS, width: 1920, height: 1080

UPDATE $Root\videos\src\registry.ts
  Read the current file, add the new import and add the new meta to the VIDEOS array.
  Do not remove existing entries.

STEP 5 -- RENDER
Run this command (from the videos directory):
  cd "$Root\videos" && npx remotion render src/index.ts $compId "$mp4"

If there are TypeScript errors, read the error, fix the file, and re-render.
Keep fixing and re-rendering until the MP4 is successfully written to disk.
"@
}

function BuildEditPrompt($lid, $sceneKey, $sceneName, $change) {
    $compId = $lid.Replace("_","-")
    $proof  = "$Root\lessons\$lid\proof_${sceneKey}.png"
    return @"
You are a senior Remotion engineer making a targeted scene edit for the Carna Course video series.

PROJECT: $Root
LESSON:  $lid
SCENE:   $sceneKey ($sceneName)
CHANGE REQUESTED: $change

STEPS:
1. Read $Root\lessons\$lid\src\timing.ts to find scene $sceneKey and note its durationInFrames and position.
2. List $Root\lessons\$lid\src\scenes\ and find the .tsx file for $sceneKey.
3. Read that scene file fully.
4. Read $Root\lessons\$lid\transcript.json to understand the narration for this scene's time range.
5. Apply ONLY this change: $change
   Rules:
   - Do not refactor or clean up unrelated code.
   - Keep breathe() on all held elements.
   - Preserve the component name exactly.
   - No Math.random() -- use seeded(n) from '../anim'.
6. Write the updated file back.
7. Run a proof render:
   cd "$Root\videos" && npx remotion still src/index.ts $compId --frame=0 "$proof"
   Fix any TypeScript errors and re-run until the PNG is written.
"@
}

# ══════════════════════════════════════════════════════════════════════════════
# GENERATE BUTTON
# ══════════════════════════════════════════════════════════════════════════════

$btnGenerate.Add_Click({
    $lid   = $txtId.Text.Trim()
    $title = $txtTitle.Text.Trim()
    $mp3   = $txtMp3.Text.Trim().Trim('"').Trim("'")

    if (-not $lid)               { [void][System.Windows.Forms.MessageBox]::Show("Enter a Lesson ID."); return }
    if (-not $title)             { [void][System.Windows.Forms.MessageBox]::Show("Enter a Lesson Title."); return }
    if (-not $mp3)               { [void][System.Windows.Forms.MessageBox]::Show("Select an MP3 file."); return }
    if (-not (Test-Path $mp3))   { [void][System.Windows.Forms.MessageBox]::Show("MP3 file not found."); return }

    $logBox.Clear(); $btnAction.Visible = $false
    SetBusy $true; SetStatus "Starting..."

    $targetMp4 = Join-Path $LessonsDir "$lid\$($lid.ToUpper())_Video.mp4"
    $prompt    = BuildGeneratePrompt $lid $title  # build on UI thread (access to form vars)

    # Start polling on UI thread before spawning background work
    StartPolling $targetMp4 "Open Video"

    $thread = [System.Threading.Thread]::new([System.Threading.ThreadStart]{
        try {
            $lessonDir = Join-Path $LessonsDir $lid
            New-Item -ItemType Directory -Force -Path $lessonDir               | Out-Null
            New-Item -ItemType Directory -Force -Path (Join-Path $lessonDir 'src')        | Out-Null
            New-Item -ItemType Directory -Force -Path (Join-Path $lessonDir 'src\scenes') | Out-Null

            SetStatus "Setting up whisper..."
            $wExe = EnsureWhisper
            SetStatus "Transcribing audio..."
            Transcribe $wExe $mp3 $lessonDir $lid $title

            LogLine ""
            LogLine "Starting AI generation. Claude will plan scenes, write all components, and render." "Cyan"
            LogLine "This takes 10-20 minutes. Watch the log for live progress." "Yellow"
            LogLine ""
            SetStatus "Claude is generating..."

            RunClaude $prompt
        }
        catch {
            LogLine "[X] $_" "Red"
            SetStatus "Error" "Red"
            SetBusy $false
        }
    })
    $thread.IsBackground = $true
    $thread.Start()
})

# ══════════════════════════════════════════════════════════════════════════════
# EDIT BUTTON
# ══════════════════════════════════════════════════════════════════════════════

$btnApplyEdit.Add_Click({
    $lid    = $cmbLesson.SelectedItem
    $scene  = $cmbScene.SelectedItem
    $change = $txtChange.Text.Trim()

    if (-not $lid)    { [void][System.Windows.Forms.MessageBox]::Show("Select a lesson."); return }
    if (-not $scene)  { [void][System.Windows.Forms.MessageBox]::Show("Select a scene."); return }
    if (-not $change) { [void][System.Windows.Forms.MessageBox]::Show("Describe the change."); return }

    $parts    = $scene -split ' \| '
    $sceneKey = $parts[0].Trim()
    $sceneName= if ($parts.Count -gt 1) { $parts[1].Trim() } else { $scene }
    $proofPng = Join-Path $LessonsDir "$lid\proof_${sceneKey}.png"

    # Remove old proof so polling can detect the new one
    Remove-Item $proofPng -ErrorAction SilentlyContinue

    $logBox.Clear(); $btnAction.Visible = $false
    SetBusy $true; SetStatus "Applying edit..."

    $prompt = BuildEditPrompt $lid $sceneKey $sceneName $change

    StartPolling $proofPng "View Proof"

    $thread = [System.Threading.Thread]::new([System.Threading.ThreadStart]{
        try {
            LogLine "Editing $sceneName in lesson $lid..." "Cyan"
            LogLine "Change: $change" "Yellow"
            LogLine ""
            RunClaude $prompt
        }
        catch {
            LogLine "[X] $_" "Red"
            SetStatus "Error" "Red"
            SetBusy $false
        }
    })
    $thread.IsBackground = $true
    $thread.Start()
})

# ══════════════════════════════════════════════════════════════════════════════
# LAUNCH
# ══════════════════════════════════════════════════════════════════════════════

[System.Windows.Forms.Application]::EnableVisualStyles()
$form.Add_Shown({ $form.Activate() })
[void]$form.ShowDialog()
