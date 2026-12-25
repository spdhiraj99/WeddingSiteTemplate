"""Create a private, editable invitation beside a fresh template checkout."""
from datetime import date, datetime, timedelta, timezone
from html import escape
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from uuid import uuid4

from build_calendar_options import build, fold, ids, root

MONTHS = "January February March April May June July August September October November December".split()
MONTHS_HI = "जनवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर".split()
DAYS = "MONDAY TUESDAY WEDNESDAY THURSDAY FRIDAY SATURDAY SUNDAY".split()
DAYS_HI = "सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार रविवार".split()


def ask(label, default, parse=str):
    while True:
        value = input(f"{label} [{default}] ").strip() or default
        try:
            if not value.isprintable():
                raise ValueError("Use printable text.")
            return parse(value)
        except ValueError as error:
            print(error)


def url(value):
    parts = urlsplit(value)
    if (parts.scheme != "https" or not parts.hostname or parts.username is not None
            or any(c.isspace() or c in '\\<>"' for c in value)):
        raise ValueError("Enter a public HTTPS link without credentials or spaces.")
    return value


def phone(value):
    number = re.sub(r"[\s()-]", "", value)
    if not re.fullmatch(r"\+[1-9][0-9]{6,14}", number):
        raise ValueError("Include + and the country code, followed by digits.")
    return number


def dates(day, reply):
    first = day - timedelta(days=2)
    today = date.today()
    result = {
        "20.12.2030": day.strftime("%d.%m.%Y"),
        "<strong>20</strong>": f"<strong>{day.day}</strong>",
        "DECEMBER 2030": f"{MONTHS[day.month-1].upper()} {day.year}",
        "दिसंबर 2030": f"{MONTHS_HI[day.month-1]} {day.year}",
        "1 NOV 2030": f"{today.day} {MONTHS[today.month-1][:3].upper()} {today.year}",
        "1 नवंबर 2030": f"{today.day} {MONTHS_HI[today.month-1]} {today.year}",
    }
    for months, old_month, old_reply in [(MONTHS, "December", "November"), (MONTHS_HI, "दिसंबर", "नवंबर")]:
        start = f"{first.day} {months[first.month-1]}"
        if first.year != day.year:
            start += f" {first.year}"
        end = f"{day.day} {months[day.month-1]}"
        result[f"18–20 {old_month} 2030"] = f"{start} – {end} {day.year}"
        result[f"20 {old_month} 2030"] = f"{end} {day.year}"
        deadline = f"{reply.day} {months[reply.month-1]}"
        result[f"30 {old_reply}"] = deadline
        result[f"30 {old_reply} 2030"] = f"{deadline} {reply.year}"
        for offset in range(3):
            event = first + timedelta(days=offset)
            result[f"{18+offset} {old_month}"] = f"{event.day} {months[event.month-1]}"
    for offset in range(3):
        event = first + timedelta(days=offset)
        result[f"{DAYS[2+offset]} · {18+offset} DEC"] = (
            f"{DAYS[event.weekday()]} · {event.day} {MONTHS[event.month-1][:3].upper()}")
        result[f"{DAYS_HI[2+offset]} · {18+offset} दिसंबर"] = (
            f"{DAYS_HI[event.weekday()]} · {event.day} {MONTHS_HI[event.month-1]}")
    return result


def replace(text, values):
    # Match only template text, even when a user's answer contains another sample value.
    pattern = "|".join(map(re.escape, sorted(values, key=len, reverse=True)))
    return re.sub(pattern, lambda match: values[match[0]], text)


def calendars(folder, day, labels, links):
    prefix = uuid4().hex
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    shift = day - date(2030, 12, 20)
    values = {k: v.replace("\\", "\\\\").replace(",", "\\,").replace(";", "\\;")
              for k, v in labels.items()}
    for name in ["wedding", *ids]:
        source = (root / "calendar" / f"{name}.ics").read_text().replace("\n ", "")
        lines = []
        for line in source.splitlines():
            key, _, value = line.partition(":")
            if key.startswith(("DTSTART", "DTEND")):
                original = datetime.strptime(value[:8], "%Y%m%d")
                value = (original + shift).strftime("%Y%m%d") + value[8:]
            elif key == "UID":
                value = f"{prefix}-{name}@wedding.invalid"
            elif key == "DTSTAMP":
                value = stamp
            elif key == "SEQUENCE":
                value = "0"
            elif key == "URL":
                value = links[value]
            elif key in ("SUMMARY", "DESCRIPTION", "LOCATION", "PRODID"):
                value = replace(value, values)
            lines.append(fold(f"{key}:{value}"))
        (folder / "calendar" / f"{name}.ics").write_bytes(("\r\n".join(lines) + "\r\n").encode())
    build(folder)


def create(folder, day, reply, labels, links, contacts, site):
    # Copy only site resources. Local photo originals and project history stay out.
    resources = [
        "LICENSE", "styles.css", "script.js", "scripts/social-preview.html", "scripts/build_calendar_options.py",
        "assets/CREDITS.md", "assets/illustrations.svg", "assets/navigation.svg", "assets/wedding-accents.svg",
        "assets/engagement-couple-front.webp", "assets/engagement-couple-back.webp", "assets/engagement-rings.webp",
        "assets/fonts/*.ttf", "assets/fonts/*-OFL.txt", "game/*.css", "game/*.js", "game/*.mjs",
        "game/assets/*.svg", "game/assets/voices/README.md", "game/vendor/phaser-*.min.js", "game/vendor/PHASER-LICENSE.md",
    ]
    for pattern in resources:
        for source in root.glob(pattern):
            target = folder / source.relative_to(root)
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
    (folder / "calendar").mkdir()
    names = {key: labels[key] for key in ("Arjun", "Kavya", "अर्जुन", "काव्या")}
    names.update({key.upper(): labels[key].upper() for key in ("Arjun", "Kavya")})
    for name in ("game/game.js", "game/chori.js", "game/haryanvi.mjs"):
        path = folder / name
        js = {k: v.replace("\\", "\\\\").replace("'", "\\'") for k, v in names.items()}
        path.write_text(replace(path.read_text(), js))

    values = {k: escape(v) for k, v in {**labels, **names, **links, **contacts}.items()}
    schedule = dates(day, reply)
    values.update(schedule)
    values["the courtyard before departure"] = values["Courtyard"] + " before departure"
    values["the garden. Allow"] = values["Rose Garden"] + ". Allow"
    values["आँगण म्हं मिलो"] = values["आँगन"] + " म्हं मिलो"
    values["सीधे बगीचे पहुँचें"] = "सीधे " + values["गुलाब बाग"] + " पहुँचें"
    values["सीधे बाग म्हं पहुँचो"] = "सीधे " + values["गुलाब बाग"] + " म्हं पहुँचो"
    values["UDAIPUR 2030"] = f"{escape(labels['Udaipur'].upper())} {day.year}"
    values["https://example.org/"] = escape(site)
    for name in ("game/index.html", "game/chase.html", "scripts/social-preview.html", "index.html"):
        text = (root / name).read_text()
        if name == "index.html":
            # Use the portrait until the owner renders a personalized social card.
            text = re.sub(r'  <meta property="og:image:(width|height|type)".*?\n', '', text)
            text = text.replace("assets/wedding-preview.jpg", "assets/engagement-couple-front.webp")
            text = re.sub(r'((?:twitter|og):image:alt" content=")[^"]+', r'\1Arjun and Kavya', text)
            text = text.replace("आँगन में मुस्कुराता जोड़ा", "मुस्कुराता जोड़ा")
            if links["https://example.org/rsvp"] != "https://example.org/rsvp":
                text = re.sub(r'<small><span lang="en">Sample RSVP link.*?</small>', '', text)
        (folder / name).write_text(replace(text, values))
    calendars(folder, day, {**labels, **schedule}, links)


def main():
    print("Create a new invitation. Press Enter to accept a suggestion. All answers appear in public files.")
    dest = Path(ask("New output folder", str(root.parent / "my-invitation"))).expanduser().resolve()
    if dest.exists() or root in dest.parents or not dest.parent.is_dir():
        raise SystemExit("Choose a new folder outside the template, under an existing parent.")
    labels = {}
    for label, en, hi in [("Groom", "Arjun", "अर्जुन"), ("Bride", "Kavya", "काव्या"),
                          ("City", "Udaipur", "उदयपुर"), ("State", "Rajasthan", "राजस्थान"),
                          ("Family venue", "Courtyard", "आँगन"), ("Wedding venue", "Rose Garden", "गुलाब बाग")]:
        labels[en] = ask(label, en)
        labels[hi] = ask(label + " in Hindi/Haryanvi", hi if labels[en] == en else labels[en])
    day = ask("Wedding date YYYY-MM-DD", "2030-12-20", date.fromisoformat)
    if not 1001 <= day.year <= 9998:
        raise SystemExit("Choose a four-digit wedding year between 1001 and 9998.")
    reply = ask("RSVP by YYYY-MM-DD", day - timedelta(days=20), date.fromisoformat)
    if reply > day:
        raise SystemExit("The RSVP deadline must be on or before the wedding.")
    links = {}
    for label, slug in [("Family venue map", "courtyard"), ("Wedding map", "garden"), ("RSVP form", "rsvp")]:
        sample = "https://example.org/" + slug
        links[sample] = ask(label, sample, url)
    site = ask("Website base URL", "https://example.org/", url).rstrip("/") + "/"
    if "?" in site or "#" in site:
        raise SystemExit("Use a base URL without a query or fragment.")
    contacts = {}
    for label, sample in [("Travel contact", "+1 202 555 0101"), ("Event contact", "+1 202 555 0102")]:
        number = ask(label, sample, phone)
        contacts[sample] = number
        contacts[phone(sample)] = number
    with TemporaryDirectory(dir=dest.parent) as tmp:
        folder = Path(tmp) / "site"
        folder.mkdir()
        create(folder, day, reply, labels, links, contacts, site)
        folder.rename(dest)
    print(f"Created {dest}. Review the three-day IST schedule, routes, links, contacts and photos before sharing.")


if __name__ == "__main__":
    main()
