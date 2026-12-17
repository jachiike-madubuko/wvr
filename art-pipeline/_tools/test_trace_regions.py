import json
import sys
import tempfile
import unittest
from pathlib import Path

from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import trace_regions as tr  # noqa: E402


class TraceRegionsTest(unittest.TestCase):
    def _save_canvas(self, tmp: Path, name: str, draw_fn) -> Path:
        img = Image.new("RGB", (480, 300), (255, 255, 255))
        draw = ImageDraw.Draw(img)
        draw_fn(draw)
        out = tmp / name
        img.save(out)
        return out

    def test_multi_shape_scene_passes_and_drops_exterior(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            png = self._save_canvas(
                tmp,
                "scene.png",
                lambda d: (
                    d.rectangle([20, 20, 120, 120], outline=(0, 0, 0), width=4),
                    d.rectangle([140, 20, 240, 120], outline=(0, 0, 0), width=4),
                    d.ellipse([260, 20, 360, 120], outline=(0, 0, 0), width=4),
                    d.ellipse([20, 150, 120, 250], outline=(0, 0, 0), width=4),
                    d.polygon([(150, 250), (200, 150), (250, 250)], outline=(0, 0, 0), width=4),
                    d.rectangle([270, 150, 440, 250], outline=(0, 0, 0), width=4),
                ),
            )
            out_dir = tmp / "out"
            rc = tr.main(["--in", str(png), "--id", "multi", "--title", "Multi", "--out-dir", str(out_dir)])
            self.assertEqual(rc, 0)
            self.assertTrue((out_dir / "check.md").read_text().startswith("pass"))
            schema = json.loads((out_dir / "multi.json").read_text())
            self.assertEqual(len(schema["regions"]), 6)
            self.assertGreater(len(schema.get("inkPaths", [])), 0)
            self.assertTrue((out_dir / "multi.preview.svg").exists())

    def test_seals_hairline_gap_and_prevents_leak(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            def draw(d: ImageDraw.ImageDraw):
                # Closed box with a 2px gap in the top edge
                d.line([(60, 60), (120, 60)], fill=(0, 0, 0), width=4)
                d.line([(123, 60), (180, 60)], fill=(0, 0, 0), width=4)
                d.line([(180, 60), (180, 180)], fill=(0, 0, 0), width=4)
                d.line([(180, 180), (60, 180)], fill=(0, 0, 0), width=4)
                d.line([(60, 180), (60, 60)], fill=(0, 0, 0), width=4)

            png = self._save_canvas(tmp, "gap.png", draw)
            schema, _ = tr.trace_png(png, "gap", "Gap", close_radius=2)
            self.assertEqual(len(schema["regions"]), 1)

    def test_nested_regions_sorted_back_to_front_and_donut_has_evenodd(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            def draw(d: ImageDraw.ImageDraw):
                # Outer ring + inner circle (creates 1 donut region and 1 inner circle region)
                d.ellipse([80, 40, 260, 220], outline=(0, 0, 0), width=4)
                d.ellipse([130, 90, 210, 170], outline=(0, 0, 0), width=4)

            png = self._save_canvas(tmp, "nested.png", draw)
            schema, _ = tr.trace_png(png, "nested", "Nested")
            self.assertEqual(len(schema["regions"]), 2)
            # Larger outer donut must come first (index 0), inner circle on top (index 1)
            self.assertEqual(schema["regions"][0]["attrs"].get("fillRule"), "evenodd")
            self.assertNotIn("fillRule", schema["regions"][1]["attrs"])

    def test_filters_tiny_specks(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            def draw(d: ImageDraw.ImageDraw):
                d.rectangle([40, 40, 200, 200], outline=(0, 0, 0), width=4)
                # Tiny 6x6 box whose interior is 2x2 (< 0.25% of 480x300 = 360px)
                d.rectangle([300, 100, 306, 106], outline=(0, 0, 0), width=2)

            png = self._save_canvas(tmp, "speck.png", draw)
            schema, _ = tr.trace_png(png, "speck", "Speck")
            self.assertEqual(len(schema["regions"]), 1)

    def test_keep_border_snaps_horizon_and_separates_sky_and_ground(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            def draw(d: ImageDraw.ImageDraw):
                # Horizon stops 2px short of left/right edges
                d.line([(2, 180), (477, 180)], fill=(0, 0, 0), width=4)

            png = self._save_canvas(tmp, "horizon.png", draw)
            schema, _ = tr.trace_png(png, "horizon", "Horizon", keep_border=True)
            self.assertEqual(len(schema["regions"]), 2)

    def test_fails_closed_on_blank_image(self):
        with tempfile.TemporaryDirectory() as td:
            tmp = Path(td)
            png = self._save_canvas(tmp, "blank.png", lambda _d: None)
            out_dir = tmp / "out"
            rc = tr.main(["--in", str(png), "--id", "blank", "--title", "Blank", "--out-dir", str(out_dir)])
            self.assertEqual(rc, 1)
            self.assertTrue((out_dir / "check.md").read_text().startswith("fail:"))


if __name__ == "__main__":
    unittest.main()
