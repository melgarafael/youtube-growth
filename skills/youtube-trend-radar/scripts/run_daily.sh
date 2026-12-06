#!/bin/bash
# Cron diário do youtube-trend-radar: coleta (fatia 1) + julgamento (fatia 2).
# Uso:  run_daily.sh <caminho-do-vault-do-canal>
# Requer YTG_CONFIG_DIR no ambiente (o cron não carrega o profile: exporte na linha do crontab
# ou no launchd). Se existir $YTG_CONFIG_DIR/.env (chmod 600) ele é carregado — é onde fica a
# ANTHROPIC_API_KEY quando o julgamento roda sem o CLI do Claude. Nunca ponha a chave no crontab.
# Sem credencial do YouTube (ex.: servidor sem OAuth), rode com MAX_SEARCH=0: pula a saturação.
set -uo pipefail

VAULT="${1:?uso: run_daily.sh <vault-do-canal>}"
: "${YTG_CONFIG_DIR:?exporte YTG_CONFIG_DIR (config do canal, criado pela skill connect)}"
PY="$YTG_CONFIG_DIR/.venv/bin/python"
S="$(cd "$(dirname "$0")" && pwd)"
export PATH="$HOME/.local/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin"  # p/ achar o `claude`
[ -f "$YTG_CONFIG_DIR/.env" ] && { set -a; . "$YTG_CONFIG_DIR/.env"; set +a; }

cd "$VAULT" || exit 1
LOG="${TREND_RADAR_OUT:-benchmark/trend-radar}/cron.log"
mkdir -p "$(dirname "$LOG")"

echo "=== $(date '+%F %T') collect ===" >> "$LOG"
"$PY" "$S/trend_radar.py" >> "$LOG" 2>&1 || { echo "!! trend_radar falhou" >> "$LOG"; exit 1; }
echo "=== $(date '+%F %T') judge ===" >> "$LOG"
"$PY" "$S/radar_to_pautas.py" --max-search "${MAX_SEARCH:-3}" >> "$LOG" 2>&1 || echo "!! radar_to_pautas falhou" >> "$LOG"
echo "=== done $(date '+%T') ===" >> "$LOG"
