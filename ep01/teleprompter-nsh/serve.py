#!/usr/bin/env python3
"""Serves the packaged web build on the LAN, for an iPad.

It does two things `python3 -m http.server` does not: when the browser accepts a compression, it sends the
.br or .gz file made at package time; and it serves .wasm with the right type, so the browser can
compile it while it downloads.

Usage: python3 serve.py [port], default 8000.
"""
import os
import socket
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(HERE, ".nsh", "out", "Teleprompter")

# Compressed file names end in .br / .gz, so the system cannot guess what is inside; look it up here instead
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".wasm": "application/wasm",
    ".png": "image/png",
    ".svg": "image/svg+xml",
}
# These two file names carry no content fingerprint. Their content changes when the script changes, so the browser must not keep them for good
ALWAYS_FRESH = ("index.html", "manifest.webmanifest")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=SITE, **kwargs)

    def translate_path(self, path):
        plain = super().translate_path(path)
        accept = self.headers.get("Accept-Encoding", "")
        # Several requests can arrive on one connection; detect again for each one
        self.compression = ""
        self.fresh = os.path.basename(plain) in ("", *ALWAYS_FRESH)
        for encoding, suffix in (("br", ".br"), ("gzip", ".gz")):
            if encoding in accept and os.path.isfile(plain + suffix):
                self.compression = encoding
                return plain + suffix
        return plain

    def guess_type(self, path):
        name = path[: -3] if path.endswith((".br", ".gz")) else path
        _, ext = os.path.splitext(name)
        return TYPES.get(ext, "application/octet-stream")

    def end_headers(self):
        if getattr(self, "compression", ""):
            self.send_header("Content-Encoding", self.compression)
        # Every other file name carries a content fingerprint and changes whenever the content does, so the browser can keep it for good
        self.send_header("Cache-Control", "no-cache" if getattr(self, "fresh", True) else "public, max-age=31536000, immutable")
        super().end_headers()


def lan_ip():
    """This Mac's address on the LAN. Falls back to the loopback address if it cannot be found."""
    probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        probe.connect(("8.8.8.8", 80))  # only makes the system pick a network interface; no packet is actually sent
        return probe.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        probe.close()


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    if not os.path.isfile(os.path.join(SITE, "index.html")):
        sys.exit(f"Packaged web build not found ({SITE}). Run this first: nsh package --target web")
    address = lan_ip()
    print()
    print(f"On the iPad, open in Safari: http://{address}:{port}/")
    print("If it does not open, check that both devices are on the same Wi-Fi.")
    print("The first time, tap Safari's Share button and choose Add to Home Screen; from then on, open it from the home screen.")
    print("Close this window to stop.")
    print(flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
