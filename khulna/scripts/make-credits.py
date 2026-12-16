#!/usr/bin/env python3
"""Generate CREDITS.md from src/photo-meta.json for the photos actually used (scripts/used.txt: key|place label|verification note)."""
import json
meta=json.load(open('src/photo-meta.json'))
out=["# Credits & sources — khulna-detailed-visuals.mp4\n",
"Video by NS. All photographs are real, present-day photographs from Wikimedia Commons (not 1971 archival images). No AI-generated or stock-filler imagery is used.\n",
"## Photographs\n","| Used for | File (Wikimedia Commons) | Author | Licence | Verification |","|---|---|---|---|---|"]
for l in open('scripts/used.txt'):
    if not l.strip() or l.startswith('#'): continue
    k,label,note=[x.strip() for x in l.split('|',2)]
    if k not in meta: continue
    m=meta[k]; a=m['artist'] or 'Unknown'
    lic=f"[{m['license']}]({m['licenseUrl']})" if m['licenseUrl'] else m['license']
    out.append(f"| {label} | [{m['title'].replace('File:','')}]({m['page']}) | {a} | {lic} | {note} |")
out+=["","## Maps","Backdrop outline: Natural Earth (public domain) via the `world-atlas` npm package. Rivers and place positions are schematic approximations drawn for this video and are labelled as such on screen.\n",
"## Script sources (from the script's তথ্যসূত্র)",
"- Dhaka Tribune, “Shiromoni Tank Battle: The final battlefield of Bangladesh Liberation War” — https://www.dhakatribune.com/bangladesh/nation/427379/shiromoni-tank-battle-the-final-battlefield-of",
"- The Daily Star, “Dec 17: Freedom came a day later in Khulna” — https://www.thedailystar.net/news/bangladesh/news/dec-17-freedom-came-day-later-khulna-3778101",
"- The Daily Star, “Chuknagar: A shocking savagery” — https://www.thedailystar.net/news/bangladesh/news/chuknagar-shocking-savagery-3324551",
"- Dhaka Tribune, “Chuknagar: Site of largest massacre in Liberation War left neglected” — https://www.dhakatribune.com/bangladesh/368202/chuknagar-site-of-largest-massacre-in-liberation",
"- The Daily Star, “Gallamari Mass Grave: Still bearing marks of butchery” — https://www.thedailystar.net/news/bangladesh/news/gallamari-mass-grave-still-bearing-marks-butchery-3573701",
"- Banglapedia, “Operation Jackpot” — https://en.banglapedia.org/index.php/Operation_Jackpot",
"- Bangladesh Army, Sector-9 — https://www.army.mil.bd/Sector/9",
"- The Business Standard, “The text-book battle that freed Khulna on 17 December” — https://www.tbsnews.net/supplement/text-book-battle-freed-khulna-17-december-758282?amp",
"- The Daily Star Bangla, ঢাকায় আত্মসমর্পণের পরও যুদ্ধ চলেছিল যেসব জায়গায় — https://online92-bn.thedailystar.net/literature/history-tradition/history/news-431771",
""]
import os
missing=[l.split('|')[1].strip() for l in open('scripts/used.txt') if l.strip() and not l.startswith('#') and not os.path.exists('public/photos/'+l.split('|')[0].strip()+'.jpg')]
out+=["## Photos verified (metadata) but not yet downloaded into public/photos","These were verified on Commons (title, description, categories, coordinates, licence — see scripts/used.txt) but upload.wikimedia.org returned HTTP 429 for this machine's IP, so the image bytes could not be fetched yet:","",*[f"- {m}" for m in missing],"","Not found on Commons at all: Shiromoni memorial/battlefield (no verified photo exists there; the video uses a map + typography for Shiromoni)."]
open('CREDITS.md','w').write("\n".join(out))
