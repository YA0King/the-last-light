#!/usr/bin/env python3
"""The Last Light — full playthrough with real mouse clicks (Playwright).

Serves game/ on localhost, loads it in Chromium at 1280x720, and walks the
whole puzzle chain by clicking the canvas hotspots exactly where a player
would: blocked paths first (their nudges are checked), then logbook -> coat
-> cabinet -> lamp -> crank (seized!) -> oil the crank -> turn -> win.
Then it captures the three screenshots from the game's own ?shot= states.

Usage: python3 test-play.py
Exit 0 only when every check passes and all screenshots are under 256 KiB.
"""
import http.server
import functools
import os
import socket
import sys
import threading

ROOT = os.path.dirname(os.path.abspath(__file__))
GAME_DIR = os.path.join(ROOT, "game")
SHOT_DIR = os.path.join(ROOT, "screenshots")
# Canvas sits under the 44px top bar; hotspot centres are canvas pixels.
TOP = 44
SPOTS = {
    "logbook": (238, 353),
    "coat": (106, 260),
    "cabinet": (1074, 383),
    "lamp": (640, 200),
    "crank": (748, 388),
    "window": (215, 205),
}
SHOTS = [
    ("1-cover.jpg", "?shot=cover"),
    ("2-start.jpg", "?shot=start"),
    ("3-win.jpg", "?shot=win"),
]

checks = []


def check(name, ok, detail=""):
    checks.append((name, bool(ok), detail))
    print(f"[{'PASS' if ok else 'FAIL'}] {name}" + (f" — {detail}" if detail else ""))


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    return port


def main():
    from playwright.sync_api import sync_playwright

    port = free_port()
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=GAME_DIR)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{port}/index.html"

    with sync_playwright() as pw:
        exe = os.path.expanduser("~/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome")
        launch = {"executable_path": exe} if os.path.exists(exe) else {}
        browser = pw.chromium.launch(**launch)
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.goto(base)
        page.wait_for_timeout(600)

        def line():
            return page.locator("#line").inner_text()

        def slot_text(sel):
            # The item name wraps over two lines ("Brass\nKey").
            return page.locator(sel).inner_text().replace("\n", " ")

        def click_spot(name):
            x, y = SPOTS[name]
            page.mouse.click(x, y + TOP)
            page.wait_for_timeout(250)

        def hover_spot(name):
            x, y = SPOTS[name]
            page.mouse.move(x, y + TOP)
            page.wait_for_timeout(250)

        # 1. Opening state
        check("intro dialogue mentions the logbook", "logbook" in line())
        check("satchel starts empty", page.locator(".slot.empty").count() == 2)

        # 2. Blocked paths answer with a nudge toward the next true step
        click_spot("cabinet")
        check("locked cabinet nudges to the coat pocket", "coat pocket" in line())
        click_spot("crank")
        check("crank before oil nudges to oil first", "Oil first" in line())
        click_spot("lamp")
        check("lamp before oil nudges to the supply cabinet", "supply cabinet" in line())

        # 3. Hover feedback: label + pointer cursor
        hover_spot("coat")
        check("hover shows the coat label", page.locator("#tooltip").inner_text() == "Bram's coat — something glints")
        check("hover gives a pointer cursor",
              page.evaluate("() => document.getElementById('game').style.cursor") == "pointer")

        # 4. Logbook opens, then closes
        click_spot("logbook")
        check("logbook overlay opens", page.locator("#logbook").is_visible())
        check("logbook dialogue gives the chain", "Oil first, then the crank" in line())
        page.locator("#logclose").click()
        page.wait_for_timeout(200)
        check("logbook overlay closes", not page.locator("#logbook").is_visible())

        # 5. Coat -> Brass Key
        click_spot("coat")
        check("coat gives the Brass Key", "Brass Key" in slot_text("#slot-key"))
        check("key dialogue names the cabinet", "cabinet" in line())

        # 6. Cabinet -> Oil Can
        click_spot("cabinet")
        check("cabinet opens with the key", "Oil Can" in slot_text("#slot-oil"))
        check("cabinet dialogue names the lamp", "lamp" in line())

        # 7. Lamp -> oil
        click_spot("lamp")
        check("lamp takes the oil", "drinking it up" in line())

        # 8. The twist: the crank is seized; a bare click only says so
        click_spot("crank")
        check("crank is seized and says so", "seized" in line())
        check("game is not won yet", not page.locator("#winbanner").is_visible())
        # Select the Oil Can in the satchel, then use it on the crank
        page.locator("#slot-oil").click()
        page.wait_for_timeout(200)
        check("oil can selects in the satchel",
              "selected" in (page.locator("#slot-oil").get_attribute("class") or ""))
        click_spot("crank")
        check("oil on the crank frees the spindle", "she moves" in line())

        # 9. Turn the crank -> win
        click_spot("crank")
        page.wait_for_timeout(400)
        check("win banner shows", page.locator("#winbanner").is_visible())
        check("win dialogue names the Meridian", "Meridian" in line())
        check("ship gauge turns safe", "safe" in page.locator("#shiptext").inner_text())
        check("satchel still holds both items",
              "Brass Key" in slot_text("#slot-key")
              and "Oil Can" in slot_text("#slot-oil"))

        # 10. No page errors during the whole playthrough
        check("no page errors or console errors", not errors, "; ".join(errors[:3]))

        # 11. Screenshots: real renders of the game's own ?shot= states
        os.makedirs(SHOT_DIR, exist_ok=True)
        for name, query in SHOTS:
            shot = browser.new_page(viewport={"width": 1280, "height": 720})
            shot_errors = []
            shot.on("pageerror", lambda e: shot_errors.append(str(e)))
            shot.on("console", lambda m: shot_errors.append(m.text) if m.type == "error" else None)
            shot.goto(base + query)
            shot.wait_for_timeout(900)
            check(f"shot page {query} loads without errors", not shot_errors,
                  "; ".join(shot_errors[:2]))
            path = os.path.join(SHOT_DIR, name)
            shot.screenshot(path=path, type="jpeg", quality=88)
            shot.close()
            size = os.path.getsize(path)
            check(f"screenshot {name} is 1280x720 under 256 KiB",
                  size < 262144, f"{size} bytes")
        browser.close()
    server.shutdown()

    failed = [c for c in checks if not c[1]]
    print(f"\n{len(checks) - len(failed)}/{len(checks)} checks passed")
    if failed:
        print("FAILED:", ", ".join(c[0] for c in failed))
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
