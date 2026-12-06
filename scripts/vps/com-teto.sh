#!/usr/bin/env bash
# Roda um comando pesado (render, encode, transcrição) sem derrubar o resto da VPS:
#   1. um por vez (trava de arquivo — dois renders juntos saturam a máquina);
#   2. teto de memória imposto pelo kernel (cgroup via systemd --user);
#   3. presos a núcleos específicos (taskset) e com prioridade baixa (nice).
#
# Uso:  scripts/vps/com-teto.sh npx remotion render ...
# Ajuste por variável:
#   YTG_RENDER_MEM=3G      teto de memória (padrão 3G; numa VPS de 8 GB que roda outras coisas)
#   YTG_RENDER_CPUS=2-3    núcleos permitidos (padrão: os 2 últimos)
#   YTG_RENDER_WAIT=7200   segundos esperando a trava antes de desistir
set -euo pipefail

[ $# -gt 0 ] || { echo "uso: $0 <comando> [args...]" >&2; exit 64; }

NPROC=$(nproc 2>/dev/null || echo 2)
MEM="${YTG_RENDER_MEM:-3G}"
CPUS="${YTG_RENDER_CPUS:-$(( NPROC > 2 ? NPROC - 2 : 0 ))-$(( NPROC - 1 ))}"
LOCK="${YTG_RENDER_LOCK:-/tmp/ytg-render.lock}"
WAIT="${YTG_RENDER_WAIT:-7200}"
export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}"

exec 9>"$LOCK"
if ! flock -w "$WAIT" 9; then
  echo "ERRO: outro render segurou a trava $LOCK por mais de ${WAIT}s" >&2
  exit 75
fi

cmd=(nice -n 15)
if command -v taskset >/dev/null; then cmd+=(taskset -c "$CPUS"); else echo "aviso: sem taskset; núcleos NÃO limitados" >&2; fi
cmd+=("$@")

if command -v systemd-run >/dev/null && systemd-run --user --scope -q true 2>/dev/null; then
  exec systemd-run --user --scope -q -p MemoryMax="$MEM" -p MemorySwapMax=0 "${cmd[@]}"
fi
echo "aviso: sem systemd --user; teto de memória NÃO aplicado (só núcleos e prioridade)" >&2
exec "${cmd[@]}"
