"""Original furniture studies. Coordinates describe illustrative zones only."""
STUDIES = (
    ("36 m² · One person", "A counter for one", "Keep the sleeping area open if you prefer a longer sightline. Place the wardrobe beside the bed and eat at a short counter. You gain a clear centre but lose a seat opposite you.", "Pull the stool out and carry a laundry basket past it."),
    ("36 m² · Two people", "A quiet bedroom", "Keep a closable bedroom for different sleep schedules. A small movable table lets you eat face to face. Move shared storage towards the living area if the earlier riser needs it.", "Open the wardrobe while someone is seated. Can the other person reach the bathroom?"),
    ("46 m² · One person", "A place to leave work", "Where the plan has a flexible area, dedicate it to a desk and files. Keep the sleeping area open and use a dining counter. You can leave work set up, but there is less room for a guest bed.", "Roll the desk chair back and walk from the kitchen to the bed."),
    ("46 m² · Two people", "Room for dinner guests", "Give the flexible area to an extendable table and keep the bedroom enclosed. Store folding chairs near the entrance. The table can double as a desk if you clear it before dinner.", "Mark the extended tabletop and occupied chairs. Carry a tray around the nearest seat."),
)


def layout_library():
    cards = []
    for i, (label, title, note, test) in enumerate(STUDIES):
        wide, pair = i >= 2, i % 2
        w = 376 if wide else 300
        split = w - 125
        svg = [f'<svg viewBox="0 0 {w} 225" role="img" aria-label="{label}. {title}. Furniture concept, not to scale." xmlns="http://www.w3.org/2000/svg">',
               f'<rect x="3" y="3" width="{w-6}" height="219" fill="#fcfaf5" stroke="#433f38" stroke-width="3"/>']

        def block(x, y, width, height, text="", colour="#e1d1bc", radius=3):
            svg.append(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" fill="{colour}" stroke="#796e60"/>')
            if text:
                svg.append(f'<text x="{x+width/2}" y="{y+height/2+4}" text-anchor="middle" style="font:12px Arial;fill:#30342c">{text}</text>')

        block(6, 6, 87, 32, "Kitchen")
        block(6, 152, 66, 67, "Bath", "#d3dedb")
        block(w-101, 7, 83, 99, "Bed", "#ebe6dc")
        for x in ([w-95,w-59] if pair else [w-79]):
            block(x, 12, 33, 15, "", "#fffcf4")
        block(w-109, 187, 102, 31, "Wardrobe" if i!=1 else "Clothes")
        if pair:
            svg.append(f'<path d="M{split} 3v114 M{split} 165v57" stroke="#433f38" stroke-width="4"/>')
            block(split-29, 129, 58, 23, "Door", "#faf7ef")
        else:
            svg.append(f'<path d="M{split} 5v210" stroke="#998a78" stroke-dasharray="4 5"/>')
            block(split-23, 129, 46, 23, "Open", "#faf7ef")
        if i==1:
            block(94, 6, 72, 25, "Shared")
        if not pair:
            block(7, 49, 75, 23, "Counter")
            block(31, 77, 21, 21, "", "#b8c5b1", 10)
        else:
            x = 141 if wide else 67
            block(x-34, 65, 68, 40, "Table", "#ead7bb", 13)
            for cx in ([x-18,x+18] if wide else [x]):
                for y in [43,108]:
                    block(cx-10,y,20,19,"","#b8c5b1",8)
        if i==2:
            block(117, 7, 98, 33, "Desk")
            block(150, 45, 28, 22, "", "#b8c5b1", 7)
        if i==3:
            block(7, 82, 69, 27, "Chairs")
        block(84, 181, 106 if wide else 77, 34, "Sofa", "#c1cbb8", 10)
        svg.append('</svg>')
        cards.append(f"""<article><small>{label}</small><h3>{title}</h3>{''.join(svg)}
<p>{note}</p><p><strong>Try this at home</strong><br>{test}</p></article>""")
    return """<section id="flexi-layouts">
<style>
#flexi-layouts .fx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px}
#flexi-layouts article{background:#f4f1eb;color:#2e3328;padding:18px;min-width:0}
#flexi-layouts svg{display:block;width:100%;height:auto;margin:16px 0}
#flexi-layouts h3{font:normal 26px/1.2 Georgia,serif;margin:8px 0}
#flexi-layouts article p{font:normal 16px/1.55 Arial,sans-serif;margin:14px 0 0;color:inherit}
#flexi-layouts small{font:600 12px Arial,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#775938}
</style>
<h2>36 m² or 46 m²? Four ways to plan a 2-room Flexi flat</h2>
<p>Compare the same size for one and two people. If you work nights, a bedroom door may matter more than a larger dining area, even when you live alone.</p>
<p>In <a href="https://assets.hdb.gov.sg/residential/buying-a-flat/finding-a-flat/sales-brochure/24FEBBTO_pdf_selection/woodgrove_edge.pdf#page=7">HDB’s Woodgrove Edge examples</a>, 36 and 46 m² are internal areas. Including the air-con ledge gives 38 and 48 m² respectively.</p>
<p><strong>Furniture concepts only · not to scale.</strong> Dashed lines mark open zones. The sketches omit entrances, windows, shelters and services. Check your actual plan and existing partitions before choosing an arrangement.</p>
<div class="fx-grid">""" + "".join(cards) + "</div></section>"
