"""Rebuild the complete itinerary and prefilled links from the individual ICS files."""
from pathlib import Path
from urllib.parse import urlencode
import html
import re

root = Path(__file__).resolve().parents[1]
ids = [
    "haldi", "janeu", "mehendi", "bhaat", "lagan-tilak", "preetibhoj",
    "sangeet", "nikasi", "baraat", "wedding-celebration",
]


def fold(line):
    """Fold an iCalendar property at UTF-8 character boundaries."""
    parts = []
    part = ""
    for char in line:
        if len((part + char).encode()) > 75:
            parts.append(part)
            part = " "
        part += char
    parts.append(part)
    return "\n".join(parts)


def unescape(value):
    return re.sub(r"\\([nN,;\\])", lambda m: "\n" if m[1].lower() == "n" else m[1], value)


def build(root):
    page = root / "index.html"
    content = re.sub(r'<a class="google-calendar".*?</a>\s*', '', page.read_text())
    events = []
    for event_id in ["wedding", *ids]:
        raw = (root / "calendar" / f"{event_id}.ics").read_text()
        unfolded = raw.replace("\n ", "")
        fields = dict(line.split(":", 1) for line in unfolded.splitlines() if ":" in line)
        if event_id == "wedding":
            title = fields["SUMMARY"].removesuffix(" - Wedding day")
            product = fields["PRODID"]
        else:
            events.append(raw[raw.index("BEGIN:VEVENT"):raw.index("END:VEVENT") + len("END:VEVENT")])
        start = fields.get("DTSTART", fields.get("DTSTART;VALUE=DATE"))
        end = fields.get("DTEND;VALUE=DATE", start)
        description = unescape(fields["DESCRIPTION"]) + "\nMap: " + fields["URL"]
        if event_id != "wedding":
            description += "\nStart time only; end time is not yet specified."
        query = urlencode(dict(
            action="TEMPLATE", text=unescape(fields["SUMMARY"]), dates=f"{start}/{end}",
            ctz="Asia/Kolkata", location=unescape(fields["LOCATION"]), details=description,
        ))
        url = html.escape("https://calendar.google.com/calendar/render?" + query)
        link = (
            f'<a class="google-calendar" data-calendar-id="{event_id}" href="{url}" '
            'target="_blank" rel="noopener noreferrer"><span lang="en">Open Google Calendar</span>'
            '<span lang="hi">Google कैलेंडर खोलें</span><span lang="bgc">Google कैलेंडर खोलो</span> ↗</a>'
        )
        pattern = rf'(<a href="calendar/{event_id}\.ics"[^>]*>)'
        content, count = re.subn(pattern, lambda match: link + match[0], content, count=1)
        if not count:
            raise ValueError(f"Missing calendar link for {event_id}")
    page.write_text(content)
    header = [
        "BEGIN:VCALENDAR", "VERSION:2.0", fold("PRODID:" + product),
        "CALSCALE:GREGORIAN", fold("X-WR-CALNAME:" + title.replace(" & ", " and ", 1) + " - All celebrations"),
    ]
    calendar = "\n".join(header + events + ["END:VCALENDAR", ""])
    (root / "calendar/all-events.ics").write_bytes(calendar.replace("\n", "\r\n").encode())


if __name__ == "__main__":
    build(root)
