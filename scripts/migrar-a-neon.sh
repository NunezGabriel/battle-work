#!/bin/sh
# Lo ejecuta migrar-a-neon.ps1 dentro del contenedor "db". NEON_URL llega como variable de entorno.
set -eu
export PGCONNECT_TIMEOUT=20 PGTZ=UTC
LOCAL="postgresql:///battlework?user=battlework"
DUMP=/tmp/battlework.dump

# Cantidad de filas y huella del contenido de cada tabla, para comparar origen y destino.
summary() {
	psql -X -v ON_ERROR_STOP=1 -At -d "$1" -c "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename COLLATE \"C\"" |
		while read -r table; do
			psql -X -v ON_ERROR_STOP=1 -At -F ' ' -d "$1" -c "SELECT '$table', count(*), coalesce(md5(string_agg(t::text, '|' ORDER BY t::text COLLATE \"C\")), '-') FROM public.\"$table\" t" </dev/null
		done
}

case "$1" in
check)
	psql -X -At -d "$NEON_URL" -c "SELECT count(*) FROM pg_tables WHERE schemaname = 'public'"
	;;
dump)
	pg_dump -Fc --no-owner --no-privileges -d "$LOCAL" -f "$DUMP"
	;;
restore)
	# Todo o nada: si algo falla, Neon queda como estaba.
	pg_restore --no-owner --no-privileges --single-transaction --exit-on-error -d "$NEON_URL" "$DUMP"
	;;
local) summary "$LOCAL" ;;
neon) summary "$NEON_URL" ;;
clean) rm -f "$DUMP" /tmp/migrar-a-neon.sh ;;
esac
