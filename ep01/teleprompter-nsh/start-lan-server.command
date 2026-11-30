#!/bin/sh
# Double-click to run: packages the web build, then starts a small server on the LAN.
# Put the iPad and the Mac on the same Wi-Fi, then open the address shown in the window in Safari on the iPad. Close the window, or press Control-C, to stop.
cd "$(dirname "$0")" || exit 1

pause() {
  echo
  echo "Press Return to close this window."
  read -r _
}

if ! command -v nsh >/dev/null 2>&1; then
  echo "The nsh command was not found. Install it first: brew install longbridge/tap/nsh"
  pause
  exit 1
fi

echo
echo "Packaging the web build, this takes a few seconds..."
if ! nsh package --target web >/dev/null 2>&1; then
  echo "Packaging failed. Run nsh package --target web in this directory to see why."
  pause
  exit 1
fi

python3 serve.py
status=$?
[ "$status" -ne 0 ] && pause
exit $status
