#!/usr/bin/env python3
"""Package web/ into deploy/goodkarma-web.zip for Hostinger's "Upload website files".

Leaves out node_modules, build output and every .env file except .env.example,
so API keys are never uploaded with the code (set them as Hostinger env vars).

Usage (from the repo root):  python3 scripts/package-web.py
"""
import os
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "web")
OUT = os.path.join(ROOT, "deploy", "goodkarma-web.zip")
SKIP_DIRS = {"node_modules", ".next", ".git", ".vercel"}


def wanted(name: str) -> bool:
    if name.startswith(".env") and name != ".env.example":
        return False
    return not name.endswith(".tsbuildinfo")


os.makedirs(os.path.dirname(OUT), exist_ok=True)
count = 0
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED) as z:
    for root, dirs, files in os.walk(SRC):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for f in files:
            if wanted(f):
                path = os.path.join(root, f)
                z.write(path, os.path.relpath(path, SRC))
                count += 1

print(f"Wrote {os.path.relpath(OUT, ROOT)}: {count} files, {os.path.getsize(OUT) / 1e6:.1f} MB")
