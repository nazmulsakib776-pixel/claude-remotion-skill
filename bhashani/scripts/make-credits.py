#!/usr/bin/env python3
"""Regenerates CREDITS.md from src/photo-meta.json (Commons metadata) + the manual verification notes below."""
import json
m=json.load(open('src/photo-meta.json'))
USE={
 'portrait':('Hook (16–24 s); 1970 / Paltan (180–194 s)','Viewed: elderly white-bearded man holding a printed portrait poster ("1870·1970"). Commons description: "Maulana Bhashani with a portrait of Vladimir Lenin. Pakistan. 1970"; category Abdul Hamid Khan Bhashani. Used as a 1970 portrait.'),
 'uprising69':('Hook (8–16 s); 1968–69 uprising (154–167 s)','Viewed: procession/crowd with banners. Commons description names Bhashani (centre, patterned cap) in the 1969 Mass Uprising. Shown with the 1969 date — not presented as the 1976 march. Low resolution (400×267), so shown as a small framed print.'),
 'agartala':('1969 (167–180 s)','Viewed: four men seated; matches Commons description (Mohiuddin Ahmad, Bhashani, Sheikh Mujib, Abdur Rashid Tarkabagish after release from the Agartala Conspiracy Case, Central Shaheed Minar). Category Abdul Hamid Khan Bhashani; PD-Bangladesh.'),
 'rally54':('Language movement (104–118 s)','Viewed: barefoot marchers, banner, men in white. Commons: rally of 21 Feb 1954 led by Bhashani and Sheikh Mujibur Rahman. Low resolution (300×400), shown as a small framed print.'),
 'kagmari':('Kagmari 1957 (134–144 s)','Viewed: the plaque reads "কাগমারী সম্মেলন ৫০ বছর পূর্তি স্মারক স্তম্ভ" (inaugurated 9 Feb 2008). It is a modern memorial pillar on the MBSTU campus, NOT a 1957 photograph; the on-screen caption says so ("২০০৮ সালে নির্মিত — ১৯৫৭ সালের ছবি নয়") and it is tagged "সাম্প্রতিক ছবি". No contemporary 1957 photo was found on Commons.'),
 'padmaraj':('Farakka Long March (255–264 s)','Viewed: a lone fishing boat on a misty river. Commons title/description/category: Padma River, near Rajshahi (2015). Atmospheric river image only; captioned as "পদ্মা নদী, রাজশাহীর কাছে (২০১৫)", tagged recent.'),
 'farakka':('Farakka Long March (263–272 s)','Viewed: road and railway girders on the barrage seen through a car window. Commons: "Road on Farakka Barrage across the Padma river located in Farakka, Murshidabad district"; category Farakka Barrage. Captioned honestly as the road on the barrage, taken from a car window, tagged recent.'),
 'shrine':('Death (272–279 s)','Viewed: two graves behind a wooden railing; the name plates read "মজলুম জননেতা মওলানা ভাসানী" and "বেগম আলেমা খাতুন ভাসানী". Commons: "Santosh Tangail, the shrine of … Abdul Hamid Khan Bhasani and his wife". The camera date stamp/watermark is part of the original file.'),
 'mbstu':('Death / Santosh (279–286 s)','Viewed: brick academic building with trees. Commons: "1st academic building at Mawlana Bhashani Science and Technology University" (Santosh, Tangail).'),
}
o=["# Credits and sources — bhashani-visuals.mp4\n","Script: `bhashani/script-v1.md` (sources named in the script: বাসস, ভাসানী বিশ্ববিদ্যালয় (MBSTU), দৈনিক ইনকিলাব).\n",
"## Photographs (all from Wikimedia Commons)\n",
"Every file was opened and looked at, and compared with its Commons file page (title, description, categories) before use. Photos were downloaded at ≤1280 px (or original size when smaller) and are lightly desaturated/tinted in the video. On screen each is tagged **আর্কাইভ ছবি** (archival) or **সাম্প্রতিক ছবি** (recent, i.e. a present-day photograph of a place/monument), and the credit line is shown under the photo.\n"]
for k,(where,note) in USE.items():
    v=m[k]
    o.append(f"### {v['title'][5:]}\n- Commons page: {v['page']}\n- File URL: {v['url']}\n- Author / source: {v['artist']}\n- Licence: {v['license']}" + (f" ({v['licenseUrl']})" if v.get('licenseUrl') else "") + f"\n- Date (per Commons): {v['date'][:30]}\n- Commons description: {v['desc'][:240]}\n- Used in: {where}\n- Verification: {note}\n")
o.append("""## Maps
Country outlines: Natural Earth via the `world-atlas` npm package (public domain). River courses (Padma, Jamuna), Dhangara, Deoband, Santosh, Kansat, Rajshahi, Rose Garden and the Assam area are **schematic/approximate** and labelled as such on screen ("প্রতীকী মানচিত্র"). Routes (Sirajganj→Deoband, Jamuna crossing, Rajshahi→Kansat) are illustrative lines, not surveyed paths.

## Typography and other
Noto Sans Bengali / Noto Serif Bengali (SIL OFL, via @fontsource). The flag in the 1972 scene is drawn in code. Nothing in the video is AI-generated imagery.

## Not found
No verified Commons photographs were found for: the Dhangara birthplace, Deoband (Darul Uloom, 1900s), the Assam peasants, Rose Garden 1949, Kagmari 1957 itself, Paltan 1970, the 1971 Jamuna crossing / Mujibnagar, the 1972 return, or the 1976 Farakka Long March itself. Those scenes use maps and typography instead, rather than generic images.
""")
open('CREDITS.md','w').write("\n".join(o))
