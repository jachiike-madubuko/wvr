// Server-side QuiverAI SVG-to-ArtworkSchema generator (ported from weaver-v0/tools/quiver-forge).
// Never import this module from "use client" components; QUIVERAI_API_KEY stays strictly server-side.
import type { ArtworkSchema, Region, ValidationMode } from "./ArtCanvasEngine";

export const QUIVER_ENDPOINT = "https://api.quiver.ai/v1/svgs/generations";
export const QUIVER_MODEL = "arrow-1";

const PLATE_AREA_RATIO = 0.85;
const DEFAULT_MAX_REGIONS = 32;

const DROP_TAGS = new Set([
  "script",
  "text",
  "tspan",
  "textpath",
  "image",
  "foreignobject",
  "iframe",
  "style",
  "title",
  "desc",
  "metadata",
  "animate",
  "animatetransform",
  "animatemotion",
  "set",
  "video",
  "audio",
  "object",
  "embed",
  "switch",
  "defs",
  "clippath",
  "filter",
  "mask",
  "lineargradient",
  "radialgradient",
]);

const REGION_TAGS = new Set<Region["tag"]>(["path", "polygon", "rect", "circle", "ellipse"]);

const GEOMETRY_ATTRS: Record<Region["tag"], readonly string[]> = {
  path: ["d", "transform"],
  polygon: ["points", "transform"],
  rect: ["x", "y", "width", "height", "rx", "ry", "transform"],
  circle: ["cx", "cy", "r", "transform"],
  ellipse: ["cx", "cy", "rx", "ry", "transform"],
};

type SvgNode = {
  name: string;
  attrs: Record<string, string>;
  children: SvgNode[];
  text?: string;
};

type ViewBox = { x: number; y: number; w: number; h: number };

const NAME_RE = /[A-Za-z_:][\w:.-]*/y;

function localName(node: SvgNode): string {
  return (node.name || "").replace(/^.*:/, "").toLowerCase();
}

export function parseSvg(src: string): SvgNode {
  let i = 0;
  const root: SvgNode = { name: "#root", attrs: {}, children: [] };
  const stack: SvgNode[] = [root];
  const top = () => stack[stack.length - 1]!;

  while (i < src.length) {
    if (src[i] !== "<") {
      const j = src.indexOf("<", i);
      const end = j === -1 ? src.length : j;
      const text = src.slice(i, end);
      if (text.trim()) top().children.push({ name: "#text", attrs: {}, children: [], text });
      i = end;
      continue;
    }
    if (src.startsWith("<!--", i)) {
      const j = src.indexOf("-->", i);
      i = j === -1 ? src.length : j + 3;
      continue;
    }
    if (src.startsWith("<![CDATA[", i)) {
      const j = src.indexOf("]]>", i);
      i = j === -1 ? src.length : j + 3;
      continue;
    }
    if (src.startsWith("<?", i)) {
      const j = src.indexOf("?>", i);
      i = j === -1 ? src.length : j + 2;
      continue;
    }
    if (src.startsWith("<!", i)) {
      let depth = 0;
      let j = i;
      for (; j < src.length; j += 1) {
        if (src[j] === "[") depth += 1;
        else if (src[j] === "]") depth -= 1;
        else if (src[j] === ">" && depth <= 0) break;
      }
      i = j + 1;
      continue;
    }
    if (src[i + 1] === "/") {
      const j = src.indexOf(">", i);
      const name = src.slice(i + 2, j === -1 ? src.length : j).trim();
      for (let k = stack.length - 1; k > 0; k -= 1) {
        if (stack[k]!.name === name) {
          stack.length = k;
          break;
        }
      }
      i = j === -1 ? src.length : j + 1;
      continue;
    }

    NAME_RE.lastIndex = i + 1;
    const tagMatch = NAME_RE.exec(src);
    if (!tagMatch) {
      i += 1;
      continue;
    }
    const el: SvgNode = { name: tagMatch[0], attrs: {}, children: [] };
    i = NAME_RE.lastIndex;
    let selfClose = false;

    for (;;) {
      while (/\s/.test(src[i] ?? "")) i += 1;
      if (i >= src.length) break;
      if (src[i] === "/" && src[i + 1] === ">") {
        selfClose = true;
        i += 2;
        break;
      }
      if (src[i] === ">") {
        i += 1;
        break;
      }
      NAME_RE.lastIndex = i;
      const attrMatch = NAME_RE.exec(src);
      if (!attrMatch) {
        i += 1;
        continue;
      }
      i = NAME_RE.lastIndex;
      while (/\s/.test(src[i] ?? "")) i += 1;
      let val = "";
      if (src[i] === "=") {
        i += 1;
        while (/\s/.test(src[i] ?? "")) i += 1;
        const quote = src[i];
        if (quote === '"' || quote === "'") {
          const j = src.indexOf(quote, i + 1);
          val = src.slice(i + 1, j === -1 ? src.length : j);
          i = j === -1 ? src.length : j + 1;
        } else {
          const bareRe = /[^\s>]+/y;
          bareRe.lastIndex = i;
          const bareMatch = bareRe.exec(src);
          val = bareMatch ? bareMatch[0] : "";
          i = bareRe.lastIndex;
        }
      }
      el.attrs[attrMatch[0]] = val;
    }

    top().children.push(el);
    if (!selfClose) stack.push(el);
  }

  const svg = root.children.find((c) => localName(c) === "svg");
  if (!svg) throw new Error("NO_SVG_ROOT");
  return svg;
}

function pct(v: string | undefined, ref: number): number | undefined {
  if (v === undefined) return undefined;
  const s = String(v).trim();
  if (s.endsWith("%")) {
    const n = parseFloat(s);
    return Number.isFinite(n) ? (n / 100) * ref : undefined;
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : undefined;
}

function resolveViewBox(svg: SvgNode): ViewBox {
  const raw = svg.attrs.viewBox;
  if (raw) {
    const nums = (raw.match(/[-+]?\d*\.?\d+/g) ?? []).map(Number);
    if (nums.length === 4 && nums[2]! > 0 && nums[3]! > 0) {
      return { x: nums[0]!, y: nums[1]!, w: nums[2]!, h: nums[3]! };
    }
  }
  const w = pct(svg.attrs.width, 480) ?? 480;
  const h = pct(svg.attrs.height, 300) ?? 300;
  return { x: 0, y: 0, w: w > 0 ? w : 480, h: h > 0 ? h : 300 };
}

function parsePoints(raw: string): Array<[number, number]> {
  const nums = (raw.match(/[-+]?\d*\.?\d+/g) ?? []).map(Number);
  const pts: Array<[number, number]> = [];
  for (let i = 0; i + 1 < nums.length; i += 2) {
    pts.push([nums[i]!, nums[i + 1]!]);
  }
  return pts;
}

function isPlate(node: SvgNode, vb: ViewBox): boolean {
  const tag = localName(node);
  if (node.attrs.transform || node.attrs.fill === "none") return false;
  let box: ViewBox | null = null;
  if (tag === "rect") {
    const x = pct(node.attrs.x ?? "0", vb.w) ?? 0;
    const y = pct(node.attrs.y ?? "0", vb.h) ?? 0;
    const w = pct(node.attrs.width, vb.w);
    const h = pct(node.attrs.height, vb.h);
    if (w === undefined || h === undefined) return false;
    box = { x, y, w, h };
  } else if ((tag === "path" && !/[CcSsQqTtAa]/.test(node.attrs.d ?? "")) || tag === "polygon") {
    const pts = parsePoints(tag === "path" ? (node.attrs.d ?? "") : (node.attrs.points ?? ""));
    if (pts.length < 4 || pts.length > 6) return false;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs);
    const x1 = Math.max(...xs);
    const y0 = Math.min(...ys);
    const y1 = Math.max(...ys);
    if (!pts.every(([px, py]) => (px === x0 || px === x1) && (py === y0 || py === y1))) return false;
    box = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  } else {
    return false;
  }

  const ix = Math.max(0, Math.min(box.x + box.w, vb.x + vb.w) - Math.max(box.x, vb.x));
  const iy = Math.max(0, Math.min(box.y + box.h, vb.y + vb.h) - Math.max(box.y, vb.y));
  return (ix * iy) / (vb.w * vb.h) >= PLATE_AREA_RATIO;
}

function sanitizeRegionId(raw: string | undefined, fallback: string, used: Set<string>): string {
  const base = (raw ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32) || fallback;
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base}_${suffix}`;
    suffix += 1;
  }
  used.add(candidate);
  return candidate;
}

function formatLabel(rawId: string | undefined, index: number): string {
  if (!rawId) return `Part ${index + 1}`;
  const words = rawId
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!words) return `Part ${index + 1}`;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function svgToArtworkSchema(
  rawSvg: string,
  options: {
    id: string;
    title: string;
    validationMode?: ValidationMode;
    maxRegions?: number;
  },
): ArtworkSchema {
  const svg = parseSvg(rawSvg);
  const vb = resolveViewBox(svg);
  const maxRegions = options.maxRegions ?? DEFAULT_MAX_REGIONS;
  const regions: Region[] = [];
  const usedIds = new Set<string>();

  const visit = (node: SvgNode, parentIsRootOrBareGroup: boolean) => {
    for (const child of node.children) {
      if (child.text !== undefined) continue;
      const tag = localName(child);
      if (DROP_TAGS.has(tag)) continue;

      if (parentIsRootOrBareGroup && isPlate(child, vb)) continue;

      if (child.attrs.display === "none" || child.attrs.visibility === "hidden" || child.attrs.opacity === "0") {
        continue;
      }

      if (REGION_TAGS.has(tag as Region["tag"])) {
        if (regions.length >= maxRegions) continue;
        const rTag = tag as Region["tag"];
        const attrs: Record<string, string> = {};
        for (const key of GEOMETRY_ATTRS[rTag]) {
          const v = child.attrs[key];
          if (typeof v === "string" && v.trim() && !/javascript:|data:text\/html|url\(/i.test(v)) {
            attrs[key] = v.trim();
          }
        }
        const hasGeometry =
          (rTag === "path" && Boolean(attrs.d)) ||
          (rTag === "polygon" && Boolean(attrs.points)) ||
          (rTag === "rect" && Boolean(attrs.width) && Boolean(attrs.height)) ||
          (rTag === "circle" && Boolean(attrs.r)) ||
          (rTag === "ellipse" && Boolean(attrs.rx) && Boolean(attrs.ry));

        if (hasGeometry) {
          const rawName = child.attrs["data-region"] || child.attrs.id;
          const id = sanitizeRegionId(rawName, `${rTag}_${regions.length + 1}`, usedIds);
          regions.push({
            id,
            label: formatLabel(rawName, regions.length),
            tag: rTag,
            attrs,
          });
        }
        continue;
      }

      const isBareGroup = tag === "g" && Object.keys(child.attrs).every((k) => k === "id");
      visit(child, parentIsRootOrBareGroup && isBareGroup);
    }
  };

  visit(svg, true);

  if (regions.length < 2) {
    throw new Error("DEGENERATE_SVG");
  }

  // ponytail: cap at 32 regions so K-6 touch targets stay usable; raise if detailed upper-grade scenes are added.
  return {
    id: options.id,
    title: options.title,
    viewBox: `${vb.x} ${vb.y} ${vb.w} ${vb.h}`,
    validationMode: options.validationMode ?? "free-expression",
    regions,
  };
}

export class QuiverError extends Error {
  readonly kind: string;
  readonly status?: number;
  constructor(kind: string, message: string, status?: number) {
    super(message);
    this.kind = kind;
    this.status = status;
  }
}

export function extractSvg(body: unknown): string | null {
  const cands: unknown[] = [];
  if (typeof body === "string") cands.push(body);
  if (body && typeof body === "object") {
    const rec = body as Record<string, unknown>;
    const d = Array.isArray(rec.data) ? rec.data[0] : rec.data;
    const o = Array.isArray(rec.output) ? rec.output[0] : rec.output;
    for (const x of [d, o, rec.svg, rec.content, rec]) {
      if (typeof x === "string") cands.push(x);
      else if (x && typeof x === "object") {
        const inner = x as Record<string, unknown>;
        cands.push(inner.svg, inner.content, inner.text, inner.data);
      }
    }
  }
  const hit = cands.find((c): c is string => typeof c === "string" && /<svg[\s>]/i.test(c));
  if (!hit) return null;
  const idx = hit.search(/<svg[\s>]/i);
  return hit.slice(idx);
}

export function createQuiverClient({
  apiKey = process.env.QUIVERAI_API_KEY,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60_000,
  endpoint = QUIVER_ENDPOINT,
  model = QUIVER_MODEL,
}: {
  apiKey?: string;
  fetchImpl?: typeof globalThis.fetch;
  timeoutMs?: number;
  endpoint?: string;
  model?: string;
} = {}) {
  return {
    available: Boolean(apiKey?.trim()),
    async generate(prompt: string): Promise<string> {
      const key = apiKey?.trim();
      if (!key) throw new QuiverError("no_key", "QUIVERAI_API_KEY not set");
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), timeoutMs);
      let res: Response;
      try {
        res = await fetchImpl(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
          body: JSON.stringify({ model, prompt, n: 1, stream: false }), // Never send temperature or top_p
          signal: ac.signal,
        });
      } catch (err) {
        const isAbort = err instanceof Error && err.name === "AbortError";
        throw new QuiverError(isAbort ? "timeout" : "network", isAbort ? "request timed out" : "network error");
      } finally {
        clearTimeout(timer);
      }

      if (res.status === 429) throw new QuiverError("rate_limited", "HTTP 429", 429);
      if (res.status >= 500) throw new QuiverError("server", `HTTP ${res.status}`, res.status);
      if (!res.ok) throw new QuiverError("http", `HTTP ${res.status}`, res.status);

      let body: unknown;
      try {
        body = await res.json();
      } catch {
        throw new QuiverError("bad_body", "response not JSON");
      }
      const svg = extractSvg(body);
      if (!svg) throw new QuiverError("bad_body", "no svg in response");
      return svg;
    },
  };
}

export function buildColoringPrompt(topic: string, style = "kid-friendly space storybook"): string {
  return [
    `Coloring book SVG scene: ${topic}, in a ${style} style.`,
    "8 to 16 distinct closed vector shapes (<path>, <circle>, <rect>, <polygon>, <ellipse>) with clean #1A1410 outlines and white fills.",
    "Transparent background, no full-canvas background rectangle, no gradients, no text, no letters, no numbers.",
  ].join(" ");
}

export type GenerateArtworkResult = {
  schema: ArtworkSchema;
  source: "quiver" | "fallback";
  reason?: string;
};

export async function generateArtworkSchema({
  prompt,
  id,
  title,
  fallback,
  validationMode = "free-expression",
  apiKey = process.env.QUIVERAI_API_KEY,
  fetchImpl = globalThis.fetch,
  timeoutMs = 60_000,
}: {
  prompt: string;
  id: string;
  title: string;
  fallback: ArtworkSchema;
  validationMode?: ValidationMode;
  apiKey?: string;
  fetchImpl?: typeof globalThis.fetch;
  timeoutMs?: number;
}): Promise<GenerateArtworkResult> {
  const client = createQuiverClient({ apiKey, fetchImpl, timeoutMs });
  if (!client.available) {
    return { schema: fallback, source: "fallback", reason: "no_key" };
  }
  try {
    const rawSvg = await client.generate(prompt);
    const schema = svgToArtworkSchema(rawSvg, { id, title, validationMode });
    return { schema, source: "quiver" };
  } catch (err) {
    const reason = err instanceof QuiverError ? err.kind : err instanceof Error ? err.message : "error";
    return { schema: fallback, source: "fallback", reason };
  }
}
