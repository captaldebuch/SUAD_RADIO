#!/bin/zsh
set -eu
unsetopt BG_NICE
cd "$(dirname "$0")"
if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  echo "Node.js et npm sont nécessaires. Consultez INSTALL.md."
  read '?Appuyez sur Entrée pour fermer.'
  exit 1
fi
if curl -fsS --max-time 2 http://127.0.0.1:3001/api/health 2>/dev/null | node -e 'let s="";process.stdin.on("data",d=>s+=d);process.stdin.on("end",()=>{try{const d=JSON.parse(s);process.exit(d.app==="suad-radio"?0:1)}catch{process.exit(1)}})'; then
  open http://127.0.0.1:3001
  exit 0
fi
if [[ ! -d frontend/node_modules || ! -d backend/node_modules ]]; then
  echo "Installez les dépendances avec : npm run install-all"
  read '?Appuyez sur Entrée pour fermer.'
  exit 1
fi
npm run build
node backend/dist/index.js &
radio_pid=$!
trap 'kill "$radio_pid" 2>/dev/null || true' EXIT INT TERM
for attempt in {1..30}; do
  if ! kill -0 "$radio_pid" 2>/dev/null; then
    echo "Impossible de démarrer. Le port 3001 est peut-être déjà utilisé."
    read '?Appuyez sur Entrée pour fermer.'
    exit 1
  fi
  if curl -fsS --max-time 1 http://127.0.0.1:3001/api/health >/dev/null 2>&1; then
    open http://127.0.0.1:3001
    echo "Radio ouverte. Gardez ce Terminal ouvert ; Ctrl+C arrête le serveur."
    wait "$radio_pid"
    exit 0
  fi
  sleep 0.3
done
echo "Le serveur ne répond pas. Consultez INSTALL.md."
exit 1
