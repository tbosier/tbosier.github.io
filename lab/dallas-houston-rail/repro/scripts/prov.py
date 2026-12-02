"""Download helper that records provenance for every raw file.

Each call writes the response body to ``dest`` and a sidecar
``<dest>.provenance.json`` holding the URL, query, UTC retrieval time,
SHA-256, byte count and a licence/terms note. If a sidecar already exists
the old hash is kept in ``previous_sha256`` so a re-run shows whether the
upstream data changed.

Downloads are treated as untrusted data: nothing in them is executed, and
the scripts that read them are meant to be run with ``python -I``.
"""

from __future__ import annotations

import datetime as _dt
import hashlib
import json
import pathlib
import time
import urllib.parse

import requests

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
PROCESSED = ROOT / "data" / "processed"

USER_AGENT = "hsr-texas-research/0.1 (python-requests; reproducible data pull)"


def _ca_bundle() -> str | bool:
    """Pick a readable CA bundle.

    The sandbox this was written in masks ``*.pem`` files inside the project
    (certifi's bundle becomes unreadable), so prefer the system store.
    """
    import os

    cands = [os.environ.get("REQUESTS_CA_BUNDLE"), os.environ.get("SSL_CERT_FILE"),
             "/etc/ssl/certs/ca-certificates.crt", "/etc/ssl/cert.pem"]
    try:
        import certifi

        cands.append(certifi.where())
    except ImportError:
        pass
    for c in cands:
        if c and os.path.isfile(c) and os.access(c, os.R_OK):
            return c
    return True


CA_BUNDLE = _ca_bundle()


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def fetch(
    url: str,
    dest: pathlib.Path,
    *,
    params: dict | None = None,
    licence: str,
    note: str = "",
    method: str = "GET",
    data: dict | None = None,
    timeout: int = 180,
    retries: int = 3,
) -> bytes:
    """Fetch ``url`` (with ``params``) into ``dest`` and write the sidecar."""
    dest = pathlib.Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    last_err = None
    for attempt in range(retries):
        try:
            r = requests.request(
                method,
                url,
                params=params,
                data=data,
                timeout=timeout,
                headers={"User-Agent": USER_AGENT},
                verify=CA_BUNDLE,
            )
            r.raise_for_status()
            break
        except requests.RequestException as e:  # pragma: no cover - network
            last_err = e
            time.sleep(2 * (attempt + 1))
    else:
        raise RuntimeError(f"fetch failed for {url}: {last_err}")

    body = r.content
    side = dest.with_name(dest.name + ".provenance.json")
    previous = None
    if side.exists():
        try:
            previous = json.loads(side.read_text()).get("sha256")
        except (ValueError, OSError):
            previous = None
    dest.write_bytes(body)
    meta = {
        "url": url,
        "final_url": r.url,
        "method": method,
        "query": params or {},
        "post_data": data or {},
        "query_string": urllib.parse.urlencode(params or {}),
        "retrieved_utc": _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds"),
        "http_status": r.status_code,
        "content_type": r.headers.get("Content-Type"),
        "sha256": sha256_bytes(body),
        "bytes": len(body),
        "previous_sha256": previous,
        "changed_since_previous": (previous is not None and previous != sha256_bytes(body)),
        "licence": licence,
        "note": note,
    }
    side.write_text(json.dumps(meta, indent=2) + "\n")
    return body


def verify(dest: pathlib.Path) -> bool:
    """Re-hash ``dest`` and compare with its sidecar."""
    dest = pathlib.Path(dest)
    side = dest.with_name(dest.name + ".provenance.json")
    meta = json.loads(side.read_text())
    ok = sha256_bytes(dest.read_bytes()) == meta["sha256"] and dest.stat().st_size == meta["bytes"]
    return ok


def record_failure(dest: pathlib.Path, url: str, detail: str, params: dict | None = None) -> None:
    """Write a provenance-style record for an attempt that did not yield data."""
    dest = pathlib.Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    meta = {
        "url": url,
        "query": params or {},
        "attempted_utc": _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds"),
        "result": "failed",
        "detail": detail,
    }
    dest.write_text(json.dumps(meta, indent=2) + "\n")
