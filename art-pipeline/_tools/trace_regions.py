#!/usr/bin/env python3
"""
Convert a coloring-book line-art PNG into a fillable ArtworkSchema JSON + preview SVG.
Uses only stdlib + PIL + numpy + scipy.ndimage (zero external vectorizers).
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Iterable

import numpy as np
from PIL import Image
from scipy import ndimage

PREVIEW_COLORS = [
    "#93c5fd",
    "#fca5a5",
    "#86efac",
    "#fcd34d",
    "#c4b5fd",
    "#fdba74",
    "#67e8f9",
    "#f9a8d4",
    "#a5b4fc",
    "#bef264",
]


def disk_structure(radius: int) -> np.ndarray:
    if radius <= 0:
        return np.ones((1, 1), dtype=bool)
    y, x = np.ogrid[-radius : radius + 1, -radius : radius + 1]
    return (x * x + y * y) <= (radius * radius)


def load_canvas(path: Path, width: int, height: int) -> np.ndarray:
    """Load image, composite alpha on pure white, fit-center into (height, width) luminance array."""
    with Image.open(path) as img:
        rgba = img.convert("RGBA")
        white_bg = Image.new("RGBA", rgba.size, (255, 255, 255, 255))
        flat = Image.alpha_composite(white_bg, rgba).convert("L")
        scale = min(width / flat.width, height / flat.height)
        new_w = max(1, int(round(flat.width * scale)))
        new_h = max(1, int(round(flat.height * scale)))
        resized = flat.resize((new_w, new_h), Image.Resampling.LANCZOS)
        canvas = Image.new("L", (width, height), 255)
        canvas.paste(resized, ((width - new_w) // 2, (height - new_h) // 2))
        return np.asarray(canvas, dtype=np.uint8)


def extract_loops(mask: np.ndarray) -> list[list[tuple[int, int]]]:
    """Trace all closed boundary loops of a boolean mask (foreground on right in y-down coords)."""
    h, w = mask.shape
    padded = np.pad(mask, 1, mode="constant", constant_values=False)

    # Directed edges in padded coords shifted back by -1 so (0..w, 0..h) aligns with pixel corners.
    top_y, top_x = np.nonzero(padded[1 : h + 1, 1 : w + 1] & ~padded[0:h, 1 : w + 1])
    right_y, right_x = np.nonzero(padded[1 : h + 1, 1 : w + 1] & ~padded[1 : h + 1, 2 : w + 2])
    bot_y, bot_x = np.nonzero(padded[1 : h + 1, 1 : w + 1] & ~padded[2 : h + 2, 1 : w + 1])
    left_y, left_x = np.nonzero(padded[1 : h + 1, 1 : w + 1] & ~padded[1 : h + 1, 0:w])

    adj: dict[tuple[int, int], list[tuple[int, int]]] = {}

    def add_edges(starts_x: Iterable[int], starts_y: Iterable[int], dx: int, dy: int) -> None:
        for sx, sy in zip(starts_x, starts_y):
            u = (int(sx), int(sy))
            v = (u[0] + dx, u[1] + dy)
            adj.setdefault(u, []).append(v)

    add_edges(top_x, top_y, 1, 0)
    add_edges(right_x + 1, right_y, 0, 1)
    add_edges(bot_x + 1, bot_y + 1, -1, 0)
    add_edges(left_x, left_y + 1, 0, -1)

    loops: list[list[tuple[int, int]]] = []
    while adj:
        start = next(iter(adj))
        nxt = adj[start].pop()
        if not adj[start]:
            del adj[start]
        ring = [start]
        prev, curr = start, nxt
        while curr != start:
            ring.append(curr)
            cands = adj.get(curr)
            if not cands:
                break
            if len(cands) == 1:
                chosen = cands.pop()
            else:
                # Turn sharpest right in screen (y-down) coordinates to keep foreground on right.
                dx, dy = curr[0] - prev[0], curr[1] - prev[1]
                pref = [(-dy, dx), (dx, dy), (dy, -dx), (-dx, -dy)]
                chosen = cands[-1]
                for p in pref:
                    cand = (curr[0] + p[0], curr[1] + p[1])
                    if cand in cands:
                        cands.remove(cand)
                        chosen = cand
                        break
            if not cands:
                del adj[curr]
            prev, curr = curr, chosen
        if len(ring) >= 4:
            loops.append(ring)
    return loops


def signed_area(ring: list[tuple[int, int]]) -> float:
    n = len(ring)
    s = 0.0
    for i in range(n):
        x0, y0 = ring[i]
        x1, y1 = ring[(i + 1) % n]
        s += x0 * y1 - x1 * y0
    return 0.5 * s


def _rdp_open(pts: list[tuple[int, int]], eps: float) -> list[tuple[int, int]]:
    if len(pts) <= 2:
        return pts
    ax, ay = pts[0]
    bx, by = pts[-1]
    dx, dy = bx - ax, by - ay
    denom = dx * dx + dy * dy
    best_i = 0
    best_d2 = -1.0
    for i in range(1, len(pts) - 1):
        px, py = pts[i]
        if denom == 0:
            d2 = (px - ax) ** 2 + (py - ay) ** 2
        else:
            cross = dx * (py - ay) - dy * (px - ax)
            d2 = (cross * cross) / denom
        if d2 > best_d2:
            best_d2 = d2
            best_i = i
    if best_d2 > eps * eps:
        left = _rdp_open(pts[: best_i + 1], eps)
        right = _rdp_open(pts[best_i:], eps)
        return left[:-1] + right
    return [pts[0], pts[-1]]


def simplify_ring(ring: list[tuple[int, int]], eps: float) -> list[tuple[int, int]]:
    if len(ring) <= 4 or eps <= 0:
        return ring
    # Split closed ring at index 0 and its farthest point so endpoints are preserved cleanly.
    ax, ay = ring[0]
    far_i = max(range(1, len(ring)), key=lambda i: (ring[i][0] - ax) ** 2 + (ring[i][1] - ay) ** 2)
    h1 = _rdp_open(ring[: far_i + 1], eps)
    h2 = _rdp_open(ring[far_i:] + [ring[0]], eps)
    merged = h1[:-1] + h2[:-1]
    return merged if len(merged) >= 3 else ring


def ring_to_smooth_path(ring: list[tuple[float, float]]) -> str:
    n = len(ring)
    if n < 3:
        return ""
    mx0 = (ring[-1][0] + ring[0][0]) * 0.5
    my0 = (ring[-1][1] + ring[0][1]) * 0.5
    parts = [f"M{mx0:.1f},{my0:.1f}"]
    for i in range(n):
        cx, cy = ring[i]
        nx, ny = ring[(i + 1) % n]
        mx = (cx + nx) * 0.5
        my = (cy + ny) * 0.5
        parts.append(f"Q{cx:.1f},{cy:.1f} {mx:.1f},{my:.1f}")
    parts.append("Z")
    return "".join(parts)


def mask_to_svg_path(mask: np.ndarray, eps: float, min_loop_area: float = 6.0) -> tuple[str, bool]:
    loops = extract_loops(mask)
    subpaths: list[str] = []
    has_hole = False
    for ring in loops:
        area = signed_area(ring)
        if abs(area) < min_loop_area:
            continue
        if area < 0:
            has_hole = True
        simp = simplify_ring(ring, eps)
        d = ring_to_smooth_path([(float(x), float(y)) for x, y in simp])
        if d:
            subpaths.append(d)
    return " ".join(subpaths), has_hole


def trace_png(
    in_path: Path,
    schema_id: str,
    title: str,
    *,
    width: int = 480,
    height: int = 0,
    threshold: int = 145,
    close_radius: int = 1,
    min_area_pct: float = 0.25,
    epsilon: float = 1.4,
    ink_epsilon: float = 1.0,
    keep_border: bool = False,
    include_ink: bool = True,
) -> tuple[dict, list[tuple[float, float]]]:
    if height <= 0:
        with Image.open(in_path) as img:
            height = max(1, round(width * img.height / img.width))
    lum = load_canvas(in_path, width, height)
    raw_ink = lum < threshold
    sealed_ink = ndimage.binary_closing(raw_ink, structure=disk_structure(close_radius)) if close_radius > 0 else raw_ink.copy()
    if keep_border:
        # Snap ink within 4px of any edge to the border so horizon lines cleanly separate Sky vs Ground.
        sealed_ink[:, :4] |= sealed_ink[:, :4].any(axis=1, keepdims=True)
        sealed_ink[:, -4:] |= sealed_ink[:, -4:].any(axis=1, keepdims=True)
        sealed_ink[:4, :] |= sealed_ink[:4, :].any(axis=0, keepdims=True)
        sealed_ink[-4:, :] |= sealed_ink[-4:, :].any(axis=0, keepdims=True)

    labeled, num_features = ndimage.label(~sealed_ink)
    border_labels: set[int] = set()
    if not keep_border:
        border_labels.update(np.unique(labeled[0, :]).tolist())
        border_labels.update(np.unique(labeled[-1, :]).tolist())
        border_labels.update(np.unique(labeled[:, 0]).tolist())
        border_labels.update(np.unique(labeled[:, -1]).tolist())
    border_labels.discard(0)

    min_pixels = max(8, int((min_area_pct / 100.0) * width * height))
    counts = np.bincount(labeled.ravel())
    kept: list[tuple[int, int, np.ndarray]] = []
    dilate_struct = np.ones((3, 3), dtype=bool)

    for label_id in range(1, num_features + 1):
        if label_id in border_labels or counts[label_id] < min_pixels:
            continue
        comp = labeled == label_id
        # Tuck 1px under the ink boundary to eliminate anti-aliasing seams.
        tucked = ndimage.binary_dilation(comp, structure=dilate_struct) & (comp | sealed_ink)
        ys, xs = np.nonzero(comp)
        bbox_area = int((xs.max() - xs.min() + 1) * (ys.max() - ys.min() + 1))
        kept.append((bbox_area, int(counts[label_id]), tucked))

    # Paint order: largest bounding box first (background/big shapes), smallest last (details on top).
    kept.sort(key=lambda item: (item[0], item[1]), reverse=True)

    regions = []
    centroids: list[tuple[float, float]] = []
    for idx, (_bbox, _px, rmask) in enumerate(kept):
        d, has_hole = mask_to_svg_path(rmask, epsilon)
        if not d:
            continue
        attrs: dict[str, str] = {"d": d}
        if has_hole:
            attrs["fillRule"] = "evenodd"
        r_num = len(regions) + 1
        regions.append(
            {
                "id": f"region_{r_num}",
                "label": f"Region {r_num}",
                "tag": "path",
                "attrs": attrs,
            }
        )
        ys, xs = np.nonzero(rmask)
        centroids.append((float(xs.mean()), float(ys.mean())))

    schema: dict = {
        "id": schema_id,
        "title": title,
        "viewBox": f"0 0 {width} {height}",
        "validationMode": "free-expression",
        "regions": regions,
    }

    if include_ink:
        ink_labeled, ink_count = ndimage.label(raw_ink)
        ink_counts = np.bincount(ink_labeled.ravel())
        ink_paths: list[str] = []
        for lid in range(1, ink_count + 1):
            if ink_counts[lid] < 6:
                continue
            d, _ = mask_to_svg_path(ink_labeled == lid, ink_epsilon, min_loop_area=4.0)
            if d:
                ink_paths.append(d)
        if ink_paths:
            schema["inkPaths"] = ink_paths

    return schema, centroids


def render_preview_svg(schema: dict, centroids: list[tuple[float, float]]) -> str:
    vb = schema["viewBox"]
    lines = [
        f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg">',
        '  <rect width="100%" height="100%" fill="#fffdf8" />',
    ]
    for i, r in enumerate(schema["regions"]):
        color = PREVIEW_COLORS[i % len(PREVIEW_COLORS)]
        fr = f' fill-rule="{r["attrs"]["fillRule"]}"' if "fillRule" in r["attrs"] else ""
        lines.append(f'  <path d="{r["attrs"]["d"]}" fill="{color}" stroke="{color}" stroke-width="0.6"{fr} />')
    for d in schema.get("inkPaths", []):
        lines.append(f'  <path d="{d}" fill="#1a1410" fill-rule="evenodd" />')
    for i, (cx, cy) in enumerate(centroids, start=1):
        lines.append(f'  <circle cx="{cx:.1f}" cy="{cy:.1f}" r="7" fill="#1a1410" opacity="0.75" />')
        lines.append(
            f'  <text x="{cx:.1f}" y="{cy:.1f}" text-anchor="middle" dominant-baseline="central" '
            f'font-family="sans-serif" font-size="8" font-weight="700" fill="#ffffff">{i}</text>'
        )
    lines.append("</svg>")
    return "\n".join(lines) + "\n"


def validate_schema(schema: dict, json_bytes: int, min_regions: int, max_regions: int, max_kb: int) -> list[str]:
    errors: list[str] = []
    n = len(schema.get("regions", []))
    if n < min_regions:
        errors.append(f"too few regions ({n} < {min_regions})")
    if n > max_regions:
        errors.append(f"too many regions ({n} > {max_regions})")
    if json_bytes > max_kb * 1024:
        errors.append(f"payload too large ({json_bytes} bytes > {max_kb} KB)")
    for r in schema.get("regions", []):
        if not r.get("attrs", {}).get("d"):
            errors.append(f"empty path in {r.get('id')}")
    return errors


def main(argv: list[str] | None = None) -> int:
    p = argparse.ArgumentParser(description="Trace coloring-book PNG into fillable ArtworkSchema JSON.")
    p.add_argument("--in", dest="in_path", required=True, help="Input line-art PNG path")
    p.add_argument("--id", required=True, help="ArtworkSchema id (snake_case)")
    p.add_argument("--title", required=True, help="ArtworkSchema title")
    p.add_argument("--out-dir", required=True, help="Output directory for JSON, preview SVG, and check.md")
    p.add_argument("--width", type=int, default=480)
    p.add_argument("--height", type=int, default=0, help="Output height (0 = auto from input aspect ratio)")
    p.add_argument("--threshold", type=int, default=145)
    p.add_argument("--close-radius", type=int, default=1)
    p.add_argument("--min-area-pct", type=float, default=0.25)
    p.add_argument("--epsilon", type=float, default=1.4)
    p.add_argument("--ink-epsilon", type=float, default=1.0)
    p.add_argument("--min-regions", type=int, default=4)
    p.add_argument("--max-regions", type=int, default=28)
    p.add_argument("--max-kb", type=int, default=60)
    p.add_argument("--keep-border", action="store_true")
    p.add_argument("--no-ink", action="store_true")
    p.add_argument("--force", action="store_true")
    args = p.parse_args(argv)

    in_path = Path(args.in_path)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    schema, centroids = trace_png(
        in_path,
        args.id,
        args.title,
        width=args.width,
        height=args.height,
        threshold=args.threshold,
        close_radius=args.close_radius,
        min_area_pct=args.min_area_pct,
        epsilon=args.epsilon,
        ink_epsilon=args.ink_epsilon,
        keep_border=args.keep_border,
        include_ink=not args.no_ink,
    )

    json_text = json.dumps(schema, indent=2) + "\n"
    json_bytes = len(json_text.encode("utf-8"))
    errors = validate_schema(schema, json_bytes, args.min_regions, args.max_regions, args.max_kb)

    json_out = out_dir / f"{args.id}.json"
    preview_out = out_dir / f"{args.id}.preview.svg"
    check_out = out_dir / "check.md"

    json_out.write_text(json_text, encoding="utf-8")
    preview_out.write_text(render_preview_svg(schema, centroids), encoding="utf-8")

    if errors:
        verdict = f"fail: {'; '.join(errors)}"
        check_out.write_text(
            f"{verdict}\n\n- input: `{in_path}`\n- regions: {len(schema['regions'])}\n- bytes: {json_bytes}\n",
            encoding="utf-8",
        )
        print(f"trace_regions: {verdict}", file=sys.stderr)
        return 0 if args.force else 1

    check_out.write_text(
        f"pass\n\n- input: `{in_path}`\n- regions: {len(schema['regions'])}\n- inkPaths: {len(schema.get('inkPaths', []))}\n- bytes: {json_bytes}\n",
        encoding="utf-8",
    )
    print(f"trace_regions: pass (regions={len(schema['regions'])}, inkPaths={len(schema.get('inkPaths', []))}, bytes={json_bytes})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
