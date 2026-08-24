# Installs the auto-research skills into your harness's skills directory.
# Usage:  pwsh ./install.ps1 [-SkillsDir "C:\path\to\skills"]
# If -SkillsDir is omitted, auto-detects ~/.dsh/skills, ~/.claude/skills,
# ~/.agents/skills (first that exists); falls back to ~/.dsh/skills.
param([string]$SkillsDir = "")
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

if (-not $SkillsDir) {
  foreach ($c in @("$HOME\.dsh\skills", "$HOME\.claude\skills", "$HOME\.agents\skills")) {
    if (Test-Path $c) { $SkillsDir = $c; break }
  }
}
if (-not $SkillsDir) { $SkillsDir = "$HOME\.dsh\skills" }
$ultraHome = ($root -replace "\\", "/")
Write-Host "Installing into: $SkillsDir  (ULTRA_HOME=$ultraHome)"

foreach ($name in @("auto-research", "auto-research-meta")) {
  $dst = Join-Path $SkillsDir $name
  New-Item -ItemType Directory -Force $dst | Out-Null
  $text = Get-Content "$root\$name\SKILL.md" -Raw
  $text = $text.Replace("{{ULTRA_HOME}}", $ultraHome)
  Set-Content (Join-Path $dst "SKILL.md") $text -Encoding utf8
  if (Test-Path "$root\$name\references") {
    New-Item -ItemType Directory -Force (Join-Path $dst "references") | Out-Null
    Copy-Item "$root\$name\references\*" (Join-Path $dst "references") -Force
  }
  Write-Host "  installed $name"
}

Write-Host ""
Write-Host "Done. The meta launcher points at this clone:"
Write-Host "  $ultraHome/auto-research-meta/INSTRUCTION.md"
Write-Host "Keep the clone where it is (or re-run install.ps1 after moving it)."
