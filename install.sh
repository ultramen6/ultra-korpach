#!/usr/bin/env bash
# Installs the auto-research skills into your harness's skills directory.
# Usage: ./install.sh [SKILLS_DIR]
# Auto-detects ~/.dsh/skills, ~/.claude/skills, ~/.agents/skills; falls back
# to ~/.dsh/skills.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ultra_home="$root"

skills_dir="${1:-}"
if [ -z "$skills_dir" ]; then
  for c in "$HOME/.dsh/skills" "$HOME/.claude/skills" "$HOME/.agents/skills"; do
    if [ -d "$c" ]; then skills_dir="$c"; break; fi
  done
fi
skills_dir="${skills_dir:-$HOME/.dsh/skills}"
echo "Installing into: $skills_dir  (ULTRA_HOME=$ultra_home)"

for name in auto-research auto-research-meta; do
  dst="$skills_dir/$name"
  mkdir -p "$dst/references"
  sed "s|{{ULTRA_HOME}}|$ultra_home|g" "$root/$name/SKILL.md" > "$dst/SKILL.md"
  if [ -d "$root/$name/references" ]; then
    cp "$root/$name/references/"*.md "$dst/references/"
  fi
  echo "  installed $name"
done

echo
echo "Done. The meta launcher points at this clone:"
echo "  $ultra_home/auto-research-meta/INSTRUCTION.md"
echo "Keep the clone where it is (or re-run install.sh after moving it)."
