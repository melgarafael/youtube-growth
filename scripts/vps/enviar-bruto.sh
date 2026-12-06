#!/usr/bin/env bash
# Manda o vídeo bruto (vários GB) da sua máquina para a VPS sem corromper no caminho.
# Arquivo grande numa transferência só costuma cair calado no meio; aqui vai em pedaços
# de 24 MB, com retomada, e o md5 é conferido dos DOIS lados antes de remontar.
#
# Uso:  scripts/vps/enviar-bruto.sh <video.mp4> <host-ssh> [pasta-remota]
#   ex: scripts/vps/enviar-bruto.sh ~/Downloads/gravacao.mp4 minha-vps /home/paperclip/edicoes/entrada
set -euo pipefail

ARQ="${1:?vídeo}"; HOST="${2:?host ssh}"; DEST="${3:-/home/paperclip/edicoes/entrada}"
NOME=$(basename "$ARQ")
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

md5de() { if command -v md5sum >/dev/null; then md5sum "$1" | cut -d' ' -f1; else md5 -q "$1"; fi; }

echo "→ md5 local…";      LOCAL=$(md5de "$ARQ")
echo "→ fatiando em 24 MB…"; split -b 24m "$ARQ" "$TMP/$NOME.parte-"
ssh "$HOST" "mkdir -p '$DEST/.partes-$NOME'"
echo "→ enviando $(ls "$TMP" | wc -l | tr -d ' ') pedaços (retoma se cair)…"
for i in 1 2 3 4 5; do
  rsync -a --partial --timeout=60 "$TMP/" "$HOST:$DEST/.partes-$NOME/" && break
  echo "  queda na tentativa $i, retomando…"; sleep 5
done
REMOTO=$(ssh "$HOST" "cd '$DEST' && cat .partes-$NOME/$NOME.parte-* > '$NOME' && md5sum '$NOME' | cut -d' ' -f1")
if [ "$LOCAL" != "$REMOTO" ]; then
  echo "ERRO: md5 diferente (local $LOCAL × remoto $REMOTO). Nada foi apagado; rode de novo." >&2
  exit 1
fi
ssh "$HOST" "rm -rf '$DEST/.partes-$NOME'"
echo "✓ $NOME na VPS em $DEST (md5 $LOCAL conferido dos dois lados)"
