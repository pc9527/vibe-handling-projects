#!/bin/sh
# Double-click to run. With the iPad and the Mac on the same Wi-Fi, open the address shown below in Safari on the iPad.
# Close this window, or press Control-C, to stop.
cd "$(dirname "$0")" || exit 1
PORT=8000

IP=""
for i in en0 en1 en2 en3; do
  IP=$(ipconfig getifaddr "$i" 2>/dev/null)
  [ -n "$IP" ] && break
done

echo
echo "Open in Safari on the iPad: http://${IP:-YOUR-MAC-IP-ADDRESS}:$PORT/"
echo "If it does not open, check that both devices are on the same Wi-Fi."
echo
echo "Note: this is an http address. Offline caching and keep-awake are not available, and the Mac has to stay on."
echo "      On the iPad, set Settings - Display & Brightness - Auto-Lock to Never."
echo "      For the full feature set, put this folder on an https server."
echo
echo "Close this window to stop."
echo

python3 -m http.server "$PORT" --bind 0.0.0.0
