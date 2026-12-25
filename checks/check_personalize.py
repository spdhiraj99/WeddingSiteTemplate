"""Exercise the public setup command without touching the original invitation."""
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

root = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp:
    dest = Path(tmp) / "invitation"
    answers = [
        str(dest), "O'Neil", "अमन", "A & B", "रिया", "Agra", "आगरा", "UP", "यूपी",
        "House, West", "घर", "Garden; East", "बगीचा", "2032-01-01", "2031-12-15",
        "http://invalid.test", "https://example.net/map?a=1&b=2", "https://example.net/venue",
        "https://example.net/form", "https://example.net/site", "+1 202 555 0111", "+12025550112",
    ]
    command = [sys.executable, str(root / "scripts/personalize.py")]
    subprocess.run(command, input="\n".join(answers) + "\n", text=True, check=True, stdout=subprocess.PIPE)
    assert not list(dest.rglob("*.m4a")) and not (dest / ".git").exists()
    assert (dest / "LICENSE").read_bytes() == (root / "LICENSE").read_bytes()
    assert (dest / "game/vendor/PHASER-LICENSE.md").is_file()
    page = (dest / "index.html").read_text()
    assert "TUESDAY · 30 DEC" in page and "THURSDAY · 1 JAN" in page
    assert "गुरुवार · 1 जनवरी" in page and "15 दिसंबर 2031" in page
    assert "30 December 2031 – 1 January 2032" in page
    assert "O&#x27;Neil" in page and "A &amp; B" in page
    assert 'href="https://example.net/map?a=1&amp;b=2"' in page
    assert 'href="tel:+12025550111"' in page and "Sample RSVP" not in page
    assert "https://example.net/site/assets/engagement-couple-front.webp" in page
    assert "O\\'Neil" in (dest / "game/game.js").read_text()
    assert "20311230T034500Z" in page and "20320101%2F20320102" in page
    master = (dest / "calendar/all-events.ics").read_bytes()
    assert master.count(b"BEGIN:VEVENT") == 10
    assert all(len(line) <= 75 for line in master.split(b"\r\n"))
    assert b"Garden\\; East" in master and b"House\\, West" in master
    assert "Arjun" not in page and "2030" not in page and "example.org" not in page
    result = subprocess.run(command, input=str(dest) + "\n", text=True, capture_output=True)
    assert result.returncode != 0 and page == (dest / "index.html").read_text()
    subprocess.run([sys.executable, str(dest / "scripts/build_calendar_options.py")], check=True)
    assert master == (dest / "calendar/all-events.ics").read_bytes()
    assert page == (dest / "index.html").read_text()
print("PASS: guided setup, escaping, dates, contacts, calendars and overwrite protection")
