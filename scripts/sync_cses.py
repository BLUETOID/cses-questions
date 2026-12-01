#!/usr/bin/env python3
"""
Polite offline sync script for the CSES Problem Set (https://cses.fi/problemset/).
Fetches the category index, General Introduction, all task statements, and all
referenced /file/<hash> diagram assets into public/data/problems.json and public/files/.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import html as html_lib
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE_URL = "https://cses.fi"
USER_AGENT = "Mozilla/5.0 (compatible; CSES-Offline-PWA/1.0)"

ROOT = Path(__file__).resolve().parent.parent
CACHE_DIR = ROOT / ".cache" / "cses_html"
OUT_DATA = ROOT / "public" / "data" / "problems.json"
OUT_FILES = ROOT / "public" / "files"


def slugify(name: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def fetch_bytes(url: str, retries: int = 4) -> bytes:
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=20) as resp:
                return resp.read()
        except (urllib.error.URLError, TimeoutError, OSError) as err:
            last_err = err
            wait = 0.6 * (2 ** attempt)
            time.sleep(wait)
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")


def fetch_cached_text(cache_key: str, url: str, force: bool = False) -> str:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    cache_path = CACHE_DIR / cache_key
    if not force and cache_path.exists():
        return cache_path.read_text(encoding="utf-8")
    raw = fetch_bytes(url).decode("utf-8", errors="replace")
    cache_path.write_text(raw, encoding="utf-8")
    time.sleep(0.12)
    return raw


def extract_div_md(page_html: str) -> str:
    """Extract the inner HTML of <div class="md">...</div> handling nested divs."""
    marker = '<div class="md">'
    start = page_html.find(marker)
    if start == -1:
        raise ValueError("Could not find <div class=\"md\"> in page HTML")
    pos = start + len(marker)
    depth = 1
    tag_re = re.compile(r"<(/?)div\b[^>]*>", re.IGNORECASE)
    for match in tag_re.finditer(page_html, pos):
        if match.group(1) == "/":
            depth -= 1
            if depth == 0:
                return page_html[pos:match.start()].strip()
        else:
            depth += 1
    raise ValueError("Unclosed <div class=\"md\"> in page HTML")


def extract_constraints(page_html: str) -> tuple[str, str]:
    time_limit = ""
    memory_limit = ""
    m_ul = re.search(r'<ul class="task-constraints">(.*?)</ul>', page_html, re.S)
    if m_ul:
        body = m_ul.group(1)
        mt = re.search(r"Time limit:</b>\s*([^<]+)</li>", body, re.I)
        mm = re.search(r"Memory limit:</b>\s*([^<]+)</li>", body, re.I)
        if mt:
            time_limit = html_lib.unescape(mt.group(1)).strip()
        if mm:
            memory_limit = html_lib.unescape(mm.group(1)).strip()
    return time_limit, memory_limit


def parse_index(index_html: str) -> tuple[list[dict], list[dict]]:
    categories: list[dict] = []
    task_stubs: list[dict] = []

    cat_re = re.compile(r'<h2>(.*?)</h2><ul class="task-list">(.*?)</ul>', re.S)
    task_re = re.compile(
        r'<li class="task"><a href="/problemset/task/(\d+)">(.*?)</a>'
        r'<span class="detail">(.*?)</span>',
        re.S,
    )

    for cat_name_raw, ul_body in cat_re.findall(index_html):
        cat_name = html_lib.unescape(cat_name_raw).strip()
        tasks_in_cat = task_re.findall(ul_body)
        if not tasks_in_cat:
            continue
        cat_id = slugify(cat_name)
        task_ids: list[str] = []
        for task_id, title_raw, detail_raw in tasks_in_cat:
            title = html_lib.unescape(title_raw).strip()
            detail = html_lib.unescape(detail_raw).strip()
            task_ids.append(task_id)
            task_stubs.append(
                {
                    "id": task_id,
                    "title": title,
                    "categoryId": cat_id,
                    "detail": detail,
                }
            )
        categories.append({"id": cat_id, "name": cat_name, "taskIds": task_ids})

    return categories, task_stubs


def detect_extension(data: bytes) -> str:
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if data.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if data.startswith((b"GIF87a", b"GIF89a")):
        return ".gif"
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return ".webp"
    head = data[:256].lstrip()
    if head.startswith(b"<svg") or head.startswith(b"<?xml"):
        return ".svg"
    return ""


def rewrite_and_collect_assets(
    md_html: str,
    asset_hashes: set[str],
    asset_filenames: dict[str, str] | None = None,
) -> str:
    # Collect /file/<hash> references and rewrite to relative files/<filename>
    def repl_file(match: re.Match[str]) -> str:
        attr = match.group(1)
        file_id = match.group(2)
        asset_hashes.add(file_id)
        mapped = asset_filenames.get(file_id, file_id) if asset_filenames else file_id
        return f'{attr}="files/{mapped}"'

    out = re.sub(
        r'(src|href)="(?:https?://cses\.fi)?/file/([a-zA-Z0-9._-]+)"',
        repl_file,
        md_html,
    )

    # Rewrite cross-references to other CSES tasks into offline hash links
    out = re.sub(
        r'href="(?:https?://cses\.fi)?/problemset/task/(\d+)/?"',
        r'href="#/task/\1"',
        out,
    )

    # Rewrite relative /problemset/text/2433 to offline intro route
    out = re.sub(
        r'href="(?:https?://cses\.fi)?/problemset/text/2433/?"',
        'href="#/intro"',
        out,
    )

    return out


def main() -> int:
    parser = argparse.ArgumentParser(description="Sync CSES Problem Set for offline PWA")
    parser.add_argument("--force", action="store_true", help="Re-fetch cached HTML pages")
    parser.add_argument("--workers", type=int, default=4, help="Concurrent HTTP workers (default: 4)")
    args = parser.parse_args()

    print("Fetching CSES problemset index...")
    index_html = fetch_cached_text("index.html", f"{BASE_URL}/problemset/", force=args.force)
    categories, task_stubs = parse_index(index_html)
    print(f"Found {len(categories)} categories and {len(task_stubs)} tasks.")

    print("Fetching General Introduction...")
    intro_page = fetch_cached_text("intro_2433.html", f"{BASE_URL}/problemset/text/2433", force=args.force)
    intro_md = extract_div_md(intro_page)

    asset_hashes: set[str] = set()
    # First pass collects all asset hashes without final filenames
    rewrite_and_collect_assets(intro_md, asset_hashes)

    tasks_raw: dict[str, dict] = {}
    failed: list[tuple[str, str]] = []

    def process_task(stub: dict) -> tuple[str, dict]:
        tid = stub["id"]
        page_html = fetch_cached_text(f"task_{tid}.html", f"{BASE_URL}/problemset/task/{tid}", force=args.force)
        time_limit, memory_limit = extract_constraints(page_html)
        md_html = extract_div_md(page_html)
        return tid, {
            "id": tid,
            "title": stub["title"],
            "categoryId": stub["categoryId"],
            "detail": stub["detail"],
            "timeLimit": time_limit,
            "memoryLimit": memory_limit,
            "html": md_html,
        }

    done = 0
    total = len(task_stubs)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {pool.submit(process_task, stub): stub for stub in task_stubs}
        for future in concurrent.futures.as_completed(futures):
            stub = futures[future]
            try:
                tid, task_obj = future.result()
                rewrite_and_collect_assets(task_obj["html"], asset_hashes)
                tasks_raw[tid] = task_obj
            except Exception as err:
                failed.append((stub["id"], str(err)))
            done += 1
            if done % 50 == 0 or done == total:
                print(f"Tasks synced: {done}/{total}")

    if failed:
        print(f"ERROR: {len(failed)} task(s) failed:", file=sys.stderr)
        for tid, msg in failed[:10]:
            print(f"  - task {tid}: {msg}", file=sys.stderr)
        return 1

    # Download all referenced diagram / image files with proper file extensions
    OUT_FILES.mkdir(parents=True, exist_ok=True)
    sorted_assets = sorted(asset_hashes)
    print(f"Downloading {len(sorted_assets)} diagram/asset file(s)...")

    def download_asset(file_id: str) -> tuple[str, str]:
        existing = list(OUT_FILES.glob(f"{file_id}.*"))
        if not args.force and existing and existing[0].stat().st_size > 0:
            return file_id, existing[0].name
        # Migrate legacy extensionless file if present
        legacy = OUT_FILES / file_id
        if not args.force and legacy.exists() and legacy.stat().st_size > 0:
            data = legacy.read_bytes()
            ext = detect_extension(data)
            filename = f"{file_id}{ext}"
            dest = OUT_FILES / filename
            if dest != legacy:
                legacy.rename(dest)
            return file_id, filename
        data = fetch_bytes(f"{BASE_URL}/file/{file_id}")
        ext = detect_extension(data)
        filename = f"{file_id}{ext}"
        (OUT_FILES / filename).write_bytes(data)
        time.sleep(0.1)
        return file_id, filename

    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        asset_filenames = dict(pool.map(download_asset, sorted_assets))

    # Rewrite HTML references with final filenames (including extensions)
    intro_html = rewrite_and_collect_assets(intro_md, asset_hashes, asset_filenames)
    ordered_tasks: dict[str, dict] = {}
    for stub in task_stubs:
        tid = stub["id"]
        task_obj = tasks_raw[tid]
        task_obj["html"] = rewrite_and_collect_assets(task_obj["html"], asset_hashes, asset_filenames)
        ordered_tasks[tid] = task_obj

    dataset = {
        "syncedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
        "introHtml": intro_html,
        "categories": categories,
        "tasks": ordered_tasks,
    }

    OUT_DATA.parent.mkdir(parents=True, exist_ok=True)
    OUT_DATA.write_text(json.dumps(dataset, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # Built-in integrity verification
    missing_files = [
        fname for fname in asset_filenames.values() if not (OUT_FILES / fname).exists()
    ]
    empty_html = [tid for tid, t in ordered_tasks.items() if not t["html"].strip()]
    size_kb = OUT_DATA.stat().st_size / 1024

    print("\n--- Sync Verification ---")
    print(f"Categories:     {len(categories)}")
    print(f"Tasks:          {len(ordered_tasks)}")
    print(f"Diagram assets: {len(sorted_assets)} (missing: {len(missing_files)})")
    print(f"Empty HTML:     {len(empty_html)}")
    print(f"Dataset size:   {size_kb:.1f} KB -> {OUT_DATA}")

    if missing_files or empty_html:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
