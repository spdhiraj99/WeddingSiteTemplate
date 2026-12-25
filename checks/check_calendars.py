"""Check supplied family times, pending-event exclusions, retired samples and RFC format."""
from pathlib import Path
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
root = Path(__file__).resolve().parents[1] / 'calendar'
expected = {
    'haldi': '2030-12-18 09:15', 'janeu':'2030-12-18 12:15', 'mehendi':'2030-12-18 16:15',
    'bhaat': '2030-12-19 11:15', 'lagan-tilak': '2030-12-19 15:15',
    'preetibhoj':'2030-12-19 17:15', 'sangeet': '2030-12-19 19:15',
    'nikasi':'2030-12-20 13:15', 'baraat':'2030-12-20 16:15', 'wedding-celebration':'2030-12-20 16:30',
}
retired={'nikasi-baraat','greetings-dinner','pheras'}
uids = set()
assert {p.stem for p in root.glob('*.ics')} == set(expected)|retired|{'wedding','all-events'}
for file in root.glob('*.ics'):
    if file.stem == 'all-events': continue
    raw = file.read_bytes()
    assert raw.endswith(b'\r\n') and b'\n' not in raw.replace(b'\r\n', b'')
    assert all(len(line) <= 75 for line in raw.split(b'\r\n'))
    unfolded = raw.decode().replace('\r\n ', '')
    fields = dict(line.split(':', 1) for line in unfolded.split('\r\n') if ':' in line)
    assert fields['VERSION'] == '2.0' and fields['UID'] not in uids
    assert fields['UID']==f'wedding-203012-{file.stem}@wedding.invalid'
    uids.add(fields['UID'])
    assert 'BEGIN:VEVENT' in unfolded and 'END:VEVENT' in unfolded
    if file.stem == 'wedding':
        assert fields['DTSTART;VALUE=DATE'] == '20301220'
        assert fields['DTEND;VALUE=DATE'] == '20301221'
        assert fields['STATUS'] == 'CONFIRMED'
        assert fields['LOCATION']=='Rose Garden\\, Udaipur'
        assert fields['URL']=='https://example.org/garden'
        assert fields['SEQUENCE']=='2'
    elif file.stem in retired:
        assert fields['STATUS']=='CANCELLED' and fields['SEQUENCE']=='1'
        assert 'NOT cancelled' in fields['DESCRIPTION']
    else:
        actual = datetime.strptime(fields['DTSTART'], '%Y%m%dT%H%M%SZ').replace(tzinfo=timezone.utc)
        assert actual.astimezone(ZoneInfo('Asia/Kolkata')).strftime('%Y-%m-%d %H:%M') == expected[file.stem]
        assert fields['STATUS'] == 'CONFIRMED' and '[SAMPLE]' not in fields['SUMMARY']
        assert 'DTEND' not in fields
        assert fields['LOCATION']==('Rose Garden\\, Udaipur' if file.stem=='wedding-celebration' else 'Courtyard\\, Rajasthan')
        assert fields['URL']==('https://example.org/garden' if file.stem=='wedding-celebration' else 'https://example.org/courtyard')
        assert fields['SEQUENCE']==('0' if file.stem=='wedding-celebration' else '3' if file.stem=='sangeet' else '2' if file.stem in {'haldi','bhaat','lagan-tilak','janeu'} else '1')
print('PASS: ten event IST conversions; wedding date; three retired sample slots; stable UIDs; supplied venues and map links; RFC format.')

master=(root/'all-events.ics').read_bytes()
assert master.count(b'BEGIN:VEVENT')==10
assert b'STATUS:CANCELLED' not in master
assert b'\n' not in master.replace(b'\r\n',b'')
assert all(len(line)<=75 for line in master.split(b'\r\n'))
for id in expected:
    raw=(root/f'{id}.ics').read_bytes()
    event=raw[raw.index(b'BEGIN:VEVENT'):raw.index(b'END:VEVENT')+len(b'END:VEVENT')]
    assert event in master, f'Master differs from {id}'
print('PASS: complete itinerary contains all ten current events with matching times, UIDs and map URLs.')

# Printed invitation correction: display and Google link must match the ICS.
import re, html
from urllib.parse import urlparse, parse_qs
page=(root.parent/'index.html').read_text()
card=re.search(r'<article data-event="janeu".*?</article>',page,re.S).group(0)
assert '12:15 PM' in card and card.count('दोपहर 12:15 बजे')==2
assert '11:15' not in card
link=re.search(r'<a class="google-calendar"[^>]*href="([^"]+)"',card).group(1)
assert parse_qs(urlparse(html.unescape(link)).query)['dates']==['20301218T064500Z/20301218T064500Z']
print('PASS: Janeu 12:15 PM in all three languages and Google Calendar.')
