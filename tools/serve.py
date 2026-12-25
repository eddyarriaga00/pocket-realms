#!/usr/bin/env python3
"""Serve the folder with caching off, so every reload gets the newest files. Usage: python3 tools/serve.py [port]"""
import http.server, os, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# WebKit requests many ES modules at once, especially across parallel test runs.
class Server(http.server.ThreadingHTTPServer):
    request_queue_size = 128

class H(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()
    def log_message(self, *a): pass
port = int(sys.argv[1]) if len(sys.argv) > 1 else 48252
print(f'PocketRealms on http://localhost:{port}/')
Server((os.environ.get('BIND',''), port), H).serve_forever()
