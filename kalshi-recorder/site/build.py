#!/usr/bin/env python3
"""Build site/index.html: the template with the recorder's source files embedded."""
import html, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
page = open(os.path.join(here, "template.html")).read()
for key, name in [("__RECORDER__", "recorder.py"), ("__SERVE__", "serve.py"), ("__SEED__", "seed_demo.py")]:
    src = open(os.path.join(root, name)).read()
    assert "</script" not in src.lower()
    page = page.replace(key, "\n" + src)
open(os.path.join(here, "index.html"), "w").write(page)
print("wrote site/index.html", len(page), "bytes")
