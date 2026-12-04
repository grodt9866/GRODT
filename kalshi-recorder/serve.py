#!/usr/bin/env python3
"""Serve the dashboard at http://localhost:8765"""
import functools, http.server, os
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), "dashboard")
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=d)
print("Dashboard: http://localhost:8765")
http.server.ThreadingHTTPServer(("127.0.0.1", 8765), h).serve_forever()
