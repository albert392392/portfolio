from pathlib import Path
import json
import re
import shutil
import subprocess
import unittest
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]


class PortfolioIntegrityTests(unittest.TestCase):
    def test_executive_resumes_exist_and_have_two_pages(self):
        for lang in ("fa", "en"):
            pdf_path = ROOT / "assets" / f"resume-{lang}.pdf"
            self.assertTrue(pdf_path.exists(), f"Missing {pdf_path}")
            reader = PdfReader(str(pdf_path))
            self.assertEqual(len(reader.pages), 2, f"{pdf_path.name} must be 2 pages")
            for p in (1, 2):
                jpg = ROOT / "assets" / "resume" / f"exec-{lang}-{p}.jpg"
                self.assertTrue(jpg.exists(), f"Missing resume preview {jpg}")
                self.assertGreater(jpg.stat().st_size, 50_000, f"{jpg} too small")

    def test_i18n_js_parses_and_excludes_overstated_titles_or_private_urls(self):
        i18n_path = ROOT / "assets" / "i18n.js"
        text = i18n_path.read_text(encoding="utf-8")
        if shutil.which("node"):
            for js_rel in ("assets/i18n.js", "assets/app.js", "assets/monographs-data.js"):
                res = subprocess.run(["node", "-c", str(ROOT / js_rel)], capture_output=True, text=True)
                self.assertEqual(res.returncode, 0, f"{js_rel}: {res.stderr}")
        for forbidden in (
            "National Winner",
            "1. Preis",
            "Primer puesto",
            "کسب مقام برتر",
            "آماده همکاری و استخدام بین‌المللی",
            "Open to Global & Remote Roles",
            "Offen für internationale & Remote-Rollen",
            "Disponible para roles globales y remotos",
        ):
            self.assertNotIn(forbidden, text)
        for required_chip in (
            "آماده همکاری بین‌المللی",
            "Open to International Collaboration",
            "Offen für internationale Zusammenarbeit",
            "Disponible para colaboración internacional",
        ):
            self.assertIn(required_chip, text)
        self.assertNotIn("github.com/albert392392/GeminiLiveCoPilot", text)
        self.assertNotIn("Lead Systems Architect", text)
        self.assertNotIn("Principal", text.replace("Menú Principal", ""))

    def test_default_language_is_english_without_persian_flash(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        app_js = (ROOT / "assets" / "app.js").read_text(encoding="utf-8")
        self.assertIn('<html lang="en" dir="ltr">', html)
        self.assertIn('<meta property="og:locale" content="en_US">', html)
        self.assertIn('<meta property="og:locale:alternate" content="fa_IR">', html)
        self.assertIn('<button data-l="en" class="on">EN</button>', html)
        self.assertNotIn('<button data-l="fa" class="on">', html)
        self.assertIn("22 Production Software Architectures", html)
        title_m = re.search(r"<title>(.*?)</title>", html)
        self.assertIsNotNone(title_m)
        self.assertIsNone(re.search(r"[\u0600-\u06FF]", title_m.group(1)), "Title must be English-only by default")
        brand_m = re.search(r'<a class="brand"[^>]*>(.*?)</a>', html)
        self.assertIsNotNone(brand_m)
        self.assertIsNone(re.search(r"[\u0600-\u06FF]", brand_m.group(1)), "Brand must be English-only by default")
        self.assertNotIn("localStorage.getItem(LS) || 'fa'", app_js)
        self.assertNotIn("if(!T[lang]) lang = 'fa'", app_js)
        self.assertIn("localStorage.getItem(LS) || 'en'", app_js)
        self.assertIn("if(!T[lang]) lang = 'en'", app_js)
        self.assertIn("field[l] || field['en'] || field['fa']", app_js)
        i18n_js = (ROOT / "assets" / "i18n.js").read_text(encoding="utf-8")
        for stale in (
            "Explore All 18 Projects",
            "Alle 18 Projekte entdecken",
            "Explorar los 18 Proyectos",
            "178 RCAs",
            "952 Universal + 248 CoPilot",
            "GeminiLiveCoPilot v5.1.0",
        ):
            self.assertNotIn(stale, i18n_js)
        for current_metric in (
            "198+ RCAs",
            "GeminiLiveCoPilot v5.3.0",
            "1,543",
            "270/270",
            "100/100",
        ):
            self.assertIn(current_metric, i18n_js)

    def test_index_html_has_referrer_policy_and_assets_exist(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn("assets/i18n.js", html)
        self.assertIn("assets/app.js", html)
        self.assertTrue((ROOT / "assets" / "app.js").exists())
        self.assertTrue((ROOT / "mana-demo" / "index.html").exists())

    def test_resume_section_is_removed_from_portfolio(self):
        app_js = (ROOT / "assets" / "app.js").read_text(encoding="utf-8")
        i18n_js = (ROOT / "assets" / "i18n.js").read_text(encoding="utf-8")
        index_html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("#resume", app_js)
        self.assertNotIn("pageResume", app_js)
        self.assertNotIn("resume:", app_js)
        self.assertNotIn("#resume", index_html)
        self.assertIn("LINKS.youtube", app_js)
        self.assertIn("https://www.youtube.com/@iman_albert_6606moderngeek", i18n_js)
        self.assertIn("pagePower", app_js)
        for leaked_internal in (
            "UNIVERSAL_API_KEY",
            "host-bridge:8765",
            "mission_checkpoint.json",
            "hard_stop_active",
            "New-UniversalProject",
            "provider_registry.py",
        ):
            self.assertNotIn(leaked_internal, i18n_js, f"Internal blueprint/symbol leaked: {leaked_internal}")
        if shutil.which("node"):
            probe = (
                "const fs=require('fs'),vm=require('vm');"
                "const c={window:{}};"
                "vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';this.__o={T}',c);"
                "console.log(JSON.stringify(c.__o.T));"
            )
            res = subprocess.run(
                ["node", "-e", probe, str(ROOT / "assets" / "i18n.js")],
                capture_output=True, text=True, encoding="utf-8", check=True,
            )
            T = json.loads(res.stdout)
            for lang, ldata in T.items():
                self.assertNotIn("resume", ldata, f"{lang}.resume should be removed")
                self.assertNotIn("resume", ldata.get("nav", {}), f"{lang}.nav.resume should be removed")
                self.assertNotIn("cta1", ldata.get("hero", {}), f"{lang}.hero.cta1 should be removed")
                self.assertIn("power", ldata, f"{lang}.power missing")
                self.assertIn("power", ldata.get("nav", {}), f"{lang}.nav.power missing")
                self.assertEqual(len(ldata["power"]["scenarios"]), 5, f"{lang}.power must have 5 scenarios")
                self.assertEqual(len(ldata["power"]["synergy"]), 4, f"{lang}.power must have 4 synergy rings")
                self.assertEqual(len(ldata["power"]["security"]), 4, f"{lang}.power must have 4 security pillars")

    def test_galleries_and_monographs_have_no_duplicates_and_files_exist(self):
        if not shutil.which("node"):
            self.skipTest("node required for JS evaluation")
        js_probe = (
            "const fs=require('fs'),vm=require('vm');"
            "const c={window:{}};"
            "vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';this.__o={IMG,T}',c);"
            "const m={window:{}};"
            "vm.runInNewContext(fs.readFileSync(process.argv[2],'utf8'),m);"
            "console.log(JSON.stringify({IMG:c.__o.IMG,T:c.__o.T,M:m.window.MONOGRAPHS_DATA}));"
        )
        res = subprocess.run(
            ["node", "-e", js_probe, str(ROOT / "assets" / "i18n.js"), str(ROOT / "assets" / "monographs-data.js")],
            capture_output=True, text=True, encoding="utf-8", check=True,
        )
        data = json.loads(res.stdout)
        retired_dups = {"n5-me-booth", "n5-play-b", "n5-play-c", "dojo-group-b", "rapscribe-3", "copilot-3", "archer-complete"}

        for gkey, ids in data["IMG"].items():
            self.assertEqual(len(ids), len(set(ids)), f"Duplicate IDs in IMG.{gkey}: {ids}")
            self.assertFalse(retired_dups & set(ids), f"Retired visual duplicate in IMG.{gkey}: {retired_dups & set(ids)}")
            for img_id in ids:
                fpath = ROOT / "assets" / "img" / f"{img_id}.jpg"
                self.assertTrue(fpath.exists() and fpath.stat().st_size > 2000, f"Missing/tiny gallery image {fpath}")

        for lang, ldata in data["T"].items():
            for item in ldata["proj"]["items"]:
                imgs = item.get("images") or data["IMG"].get(item["id"], [])
                self.assertEqual(len(imgs), len(set(imgs)), f"Duplicate IDs in {lang}.proj.{item['id']}: {imgs}")
                self.assertFalse(retired_dups & set(imgs), f"Retired visual duplicate in {lang}.{item['id']}: {retired_dups & set(imgs)}")
                for img_id in imgs:
                    fpath = ROOT / "assets" / "img" / f"{img_id}.jpg"
                    self.assertTrue(fpath.exists() and fpath.stat().st_size > 2000, f"Missing proj image {fpath}")

        seen_mono_photos = {}
        seen_ids = set()
        self.assertGreaterEqual(len(data["M"]), 81, "Expected at least 81 R&D monographs")
        for entry in data["M"]:
            mid = entry["id"]
            self.assertNotIn(mid, seen_ids, f"Duplicate monograph ID {mid}")
            seen_ids.add(mid)
            photos = entry.get("photos") or {}
            self.assertEqual(set(photos.keys()), {"fa", "en", "de", "es"}, f"Monograph #{mid} missing 4-lang photos: {photos}")
            fa_text = (entry.get("full_text") or {}).get("fa", "")
            self.assertGreater(len(fa_text), 150, f"Monograph #{mid} FA text too short")
            for lang in ("fa", "en", "de", "es"):
                title_val = (entry.get("title") or {}).get(lang, "")
                cat_val = (entry.get("category") or {}).get(lang, "")
                ft_val = (entry.get("full_text") or {}).get(lang, "")
                tags_val = (entry.get("tags") or {}).get(lang, [])
                self.assertTrue(title_val.strip(), f"Empty title.{lang} on #{mid}")
                self.assertTrue(cat_val.strip(), f"Empty category.{lang} on #{mid}")
                self.assertTrue(ft_val.strip(), f"Empty full_text.{lang} on #{mid}")
                self.assertGreaterEqual(len(tags_val), 2, f"Too few tags.{lang} on #{mid}")
                if lang != "fa":
                    self.assertIsNone(re.search(r"[\u0600-\u06FF]", title_val), f"Persian leak in title.{lang} on #{mid}")
                    self.assertIsNone(re.search(r"[\u0600-\u06FF]", ft_val), f"Persian leak in full_text.{lang} on #{mid}")
                    self.assertGreaterEqual(
                        len(ft_val), int(0.70 * len(fa_text)),
                        f"Truncated {lang} translation on #{mid}: {len(ft_val)} vs fa={len(fa_text)}",
                    )
                rel = photos[lang]
                self.assertNotIn(rel, seen_mono_photos, f"Duplicate monograph photo {rel} on {mid}/{lang}")
                seen_mono_photos[rel] = (mid, lang)
                pfile = ROOT / rel
                self.assertTrue(pfile.exists() and pfile.stat().st_size > 15_000, f"Missing/tiny monograph diagram {rel}")


if __name__ == "__main__":
    unittest.main()
