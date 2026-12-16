#!/bin/bash
# Relance le serveur web de l'app "Calcul Puissance" sur le réseau local.
# Les téléphones ouvrent ensuite : http://<ip-du-mac>:8642
cd "$(dirname "$0")"
PORT=8642
if lsof -i :$PORT -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Le serveur tourne déjà sur le port $PORT."
else
  echo "Démarrage sur http://$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1):$PORT"
  nohup python3 -m http.server $PORT > /dev/null 2>&1 &
  sleep 1
fi
IP=$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1)
echo ""
echo "👉 Sur vos téléphones (même Wi-Fi), ouvrez :  http://$IP:$PORT"
