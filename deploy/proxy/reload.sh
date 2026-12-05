#!/usr/bin/env sh
# Aplica o Caddyfile atual SEM reiniciar o Caddy (nenhum site sai do ar).
# Roda na VPS:  sh /opt/compendio-web/deploy/proxy/reload.sh
#
# Sempre valida antes. Se o container ainda enxergar um Caddyfile diferente do que está no
# disco (bind de arquivo único antigo), carrega o arquivo do disco por um arquivo temporário,
# em vez de recarregar uma versão velha e apagar rotas de outros projetos.
set -eu
DIR="$(cd "$(dirname "$0")" && pwd)"
COMPOSE="docker compose -f $DIR/docker-compose.yml"
HOST_SUM="$(sha256sum "$DIR/Caddyfile" | cut -d' ' -f1)"
CONT_SUM="$($COMPOSE exec -T caddy sha256sum /etc/caddy/Caddyfile | cut -d' ' -f1)"

if [ "$HOST_SUM" = "$CONT_SUM" ]; then
  $COMPOSE exec -T caddy caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
  $COMPOSE exec -T caddy caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile
else
  echo "aviso: o container vê um Caddyfile antigo; carregando a versão do disco" >&2
  $COMPOSE exec -T caddy sh -c 'cat > /tmp/Caddyfile.atual && caddy validate --config /tmp/Caddyfile.atual --adapter caddyfile >/dev/null && caddy reload --config /tmp/Caddyfile.atual --adapter caddyfile' < "$DIR/Caddyfile"
fi
echo "Caddy recarregado com o Caddyfile atual."
