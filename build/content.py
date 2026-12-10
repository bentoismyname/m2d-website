# -*- coding: utf-8 -*-
"""All editable site content for M2D. Edit here, then run:  python3 build/build.py"""

SITE = dict(
    name="M2D Interior Design & Consultancy",
    short="M2D",
    phone="+65 9822 1113",
    phone_raw="6598221113",
    email="enquire@m2decor.com.sg",
    address="38 Woodlands Industrial Park E1, #05-12, Singapore 757700",
    instagram="https://www.instagram.com/m2dinterior/",
    facebook="https://www.facebook.com/M2DECORPTELTD",
    tiktok="https://www.tiktok.com/@m2decor",
    youtube="https://www.youtube.com/@M2Decor",
    # footer division links (fill in the domains when they are ready; empty = shown as plain text, not a link)
    carpentry_url="",       # M2D Renovation & Carpentry website
    workshop_url="",        # Benjamin Toh / Interior Design Workshop website
    google_reviews="https://www.google.com/maps/place/M2+Decor+Pte+Ltd/@1.454737,103.7983522,17z/data=!4m6!3m5!1s0x31da139a0f66d853:0xc810eab93ec98c2e!8m2!3d1.454737!4d103.7983522!16s%2Fg%2F11g0kfmnjb",
    google_reviews_tab="https://www.google.com/maps/place/M2+Decor+Pte+Ltd/@1.454737,103.7983522,17z/data=!4m8!3m7!1s0x31da139a0f66d853:0xc810eab93ec98c2e!8m2!3d1.454737!4d103.7983522!9m1!1b1!16s%2Fg%2F11g0kfmnjb",
    hometrust="https://www.hometrust.sg/interior-designers/m2-decor-pte-ltd#reviews",
    qanvast="https://qanvast.com/sg/interior-designers-architects/m2-decor-2469#reviews",
    benjamin_link="#",            # Benjamin's personal brand — add URL when ready
)

NAV = [("Home","index.html"),("About us","about.html"),("Services","services.html"),("Portfolio","portfolio.html"),("Blog","blog.html"),("Contact us","contact.html")]

# "Working with" marquee. Replace `img` with a logo path (assets/img/partners/xxx.png) when you have the files.
PARTNERS = [
    dict(name="HDB", sub="Licensed Renovation Contractor"),
    dict(name="BCA", sub="Registered Contractor"),
    dict(name="CaseTrust", sub="Accredited Renovation Firm"),
    dict(name="RCMA", sub="Accredited Member"),
    dict(name="Google", sub="Reviews"),
    dict(name="HomeTrust", sub="Verified Reviews"),
    dict(name="Qanvast", sub="Featured Firm"),
    dict(name="Facebook", sub="Recommended"),
]

STATS = [("35","Years of craftsmanship","+"),("300","Spaces renovated","+"),("4.8","Average rating · 200 reviews","/5")]

SERVICES = [
    dict(n="01", title="Interior Design", img="assets/img/hozon/01.jpg",
         text="We implement interior design for homes of all sizes. With competent planning, even a compact HDB or condo can be significantly expanded, modernised and visually enlarged, giving it more usable space. We design around how you actually live: the morning routine, the hosting, the quiet evenings."),
    dict(n="02", title="Turnkey Renovation", img="assets/img/home/06.jpg",
         text="A well-established system of managing all stages of work makes it possible to meet deadlines and complete the renovation without you on site. We visit, monitor the match between the design project and the actual build, and control the finish against the agreed colour scheme and materials."),
    dict(n="03", title="In-house Carpentry", img="assets/img/home/05.jpg",
         text="Our roots lie in the art of woodwork. Carpentry, ceiling and partition works, electrical and simple masonry are handled by our own crew, not subcontracted. Choosing materials with a specialist means you buy stylistically justified, functional pieces that belong in the overall picture of your home."),
]

PROJECTS = [
    dict(slug="hotel-at-home", name="Hotel at Home", place="Anchorvale", year="2023", type="Residential · 2-Room HDB BTO",
         area="480 sqft · 45 sqm", rooms="2-Room · 1 Bath", folder="hotel", cover="assets/img/hotel/05.jpg", portrait="assets/img/hotel/04.jpg",
         tagline="Walnut panelling, a curved sofa and warm pools of light give an Anchorvale home the after-hours ease of a hotel lounge.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Building & construction","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh Jun Jie")],
         paras=[
             "The living room was designed around the pleasure of sitting down. A white curved sofa softens the room, and custom fluted walnut panels give the walls a depth that becomes more apparent under warm downlights. The palette is mostly beige and grey, which leaves room for the grain and the shadows between the flutes to do much of the work.",
             "In the open communal area, changes in ceiling height help distinguish the places to eat, work and unwind. The walnut detail returns in the bedroom, where a pair of dimmable circular sconces brings the light down to bedside level. The same material feels more intimate here, seen up close and in softer light.",
             "The kitchen carries the palette through grey lower cabinets and a sintered-stone backsplash framed in walnut. In the compact bathroom, pale reflective tiles bring light back into the space. Across the home, the hotel reference comes through most clearly in the lighting, from the gentle wash across the living room to the small circles of light beside the bed.",
         ],
         gallery=["05","02","04","01","03"]),
    dict(slug="japandi-spirit", name="Japandi Spirit", place="25 Rosewood Drive", year="2022", type="Residential · 2-Bedroom + Study Condominium",
         area="950 sqft · 88 sqm", rooms="2 Bedrooms + 1 Study · 2 Baths", folder="japandi", cover="assets/img/japandi/07.jpg", portrait="assets/img/japandi/01.jpg",
         tagline="At Rosewood Drive, soft arches and pale timber set the scene for a home that takes hosting seriously.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Building & construction","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh Jun Jie")],
         paras=[
             "The dining settee tells much of the story. Tucked into a corner, it makes room for a larger gathering while keeping the route between the table and kitchen clear. The communal space works for a quiet meal alone and for a table of friends and family. Giving the seat a permanent place makes that flexibility feel effortless.",
             "Daylight from the full-width windows catches the grain of light oak, the weave of linen and the texture of the walls. Lacquered ash strips conceal the household shelter and carry on into the dining area, where a practical piece of joinery becomes part of the room’s character. The timber detailing creates a connection between spaces that serve very different purposes.",
             "Arches and changes in ceiling height bring a gentler sense of enclosure to parts of the plan. The lower areas feel more intimate, while the windows give the communal space its breadth. That interplay between openness and shelter is where the Japanese and Scandinavian influences meet most naturally.",
         ],
         gallery=["07","02","03","01","05","04","06"]),
    dict(slug="embrace-serenity", name="Embrace Serenity", place="201B Woodleigh Link", year="2023", type="Residential · 4-Room HDB BTO",
         area="1040 sqft · 97 sqm", rooms="4-Room · 3 Bedrooms", folder="serenity", cover="assets/img/serenity/06.jpg", portrait="assets/img/serenity/01.jpg",
         tagline="Deep greens, curved walls and mid-toned timber create a Woodleigh home that feels especially inviting in low light.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh & Naqib Yusop")],
         paras=[
             "The curves are what you notice first. They soften the transitions between spaces and give the light a different quality as it moves across the walls. Timber adds warmth, while plants and artwork bring their own shapes and colours into the room. Those personal details give the interior the easy character of a home that’s already being lived in.",
             "In the kitchen, green, brown and black come together in a palette that has the depth of a shaded garden. The darker tones draw attention to the places where light does reach, allowing greens and warm browns to emerge gradually. Patterned tiles offer a finer scale of detail alongside the broad sweeps of the curved surfaces.",
             "Warm greys and muted tans connect the richer colours through the rest of the home. Seen together, the palette feels layered and comfortable. Its quieter moments give the art, greenery and pattern room to catch the eye in their own time.",
         ],
         gallery=["06","02","01","04","07","05","03"]),
    dict(slug="hozon", name="Hozon", place="120B Rivervale Drive", year="2023", type="Residential · 5-Room HDB",
         area="1300 sqft · 121 sqm", rooms="5-Room · 2 Baths", folder="hozon", cover="assets/img/hozon/01.jpg", portrait="assets/img/hozon/05.jpg",
         tagline="Daylight and well-planned storage bring a sense of order to a five-room HDB flat at Rivervale Drive.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh & Naqib Yusop")],
         paras=[
             "At Hozon, the first impression is of light spreading through the rooms. Pale furnishings pick it up, giving the apartment an airy quality and keeping the eye moving across the interior. The homeowners’ preference for light colours gives the spaces a common thread, with simple silhouettes that leave plenty of room around them.",
             "Storage supports that openness. Giving everyday objects a place to go keeps the better-lit surfaces clear and makes the rooms easier to use. There’s a practical generosity in that decision. A quiet-looking room can still absorb the belongings that accumulate through an ordinary day.",
             "The bathroom carries the same thinking into a smaller space. Clean lines and dedicated storage make daily essentials easy to put away and find again. It’s a modest detail, and perhaps the clearest expression of the project’s idea of minimalism. The home feels calm because the things it needs have been accounted for.",
         ],
         gallery=["01","02","03","06","05","04","09","07","10","08"]),
    dict(slug="urban-fusion", name="Urban Fusion", place="6 Pari Dedap Walk", year="2026", type="Residential · 3-Bedroom Condominium",
         area="1240 sqft · 115 sqm", rooms="3 Bedrooms · 2 Baths", folder="urban", cover="assets/img/urban/11.jpg", portrait="assets/img/urban/14.jpg",
         tagline="Reclaimed timber and factory-inspired lighting bring an industrial edge to a home furnished for evenings in.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh Jun Jie")],
         paras=[
             "The living area brings different textures into close contact. Reclaimed wood and metal have an exposed, tactile quality, while a plush sofa, rugs and soft furnishings give the room somewhere comfortable to settle. The homeowners wanted that balance from the outset, and it shapes the experience of the space as much as its appearance.",
             "Greys and whites give the stronger material details some breathing room. Muted earth tones pick up the warmth in the wood, and the factory-inspired lights introduce a more utilitarian silhouette among the furnishings. Against the darker, rougher elements, the textiles feel especially soft.",
             "The bathroom pares the palette back to neutral wall and floor finishes. The industrial character comes through in those surfaces, leaving the room straightforward to use every day. It’s a quieter expression of the same design, suited to a room where the finishes have to do the work.",
         ],
         gallery=["11","12","04","07","13","14","03","05"]),
    dict(slug="chaseki", name="Chaseki", place="Hillview Rise", year="2024", type="Residential · 1-Bedroom + Study Condominium",
         area="490 sqft · 46 sqm", rooms="1 Bedroom + 1 Study · 1 Bath", folder="chaseki", cover="assets/img/chaseki/09.jpg", portrait="assets/img/chaseki/06.jpg",
         tagline="Filtered light, concealed doors and softly sculpted panelling give this compact Hillview home a sense of ease.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","Benjamin Toh Jun Jie")],
         paras=[
             "At Chaseki, the draped windows set the tone. Daylight settles across beige walls and upholstery, picking out the folds of a throw and the gentle edges of the furniture. The close palette makes those small differences in texture more apparent. Even within a single room, the beige shifts with the light.",
             "Built-in storage helps keep the main room clear of everyday belongings. Concealed doors continue the wall surface, reducing the number of lines visible from the living area. In a home of 490 square feet, those details have an outsized effect on how the room reads and how easily it settles at the end of the day.",
             "The study gives the restrained palette more depth with concave panels. Light catches their edges and leaves soft shadows in the recesses, giving the wall a pattern that changes with the angle of view. Panelling in the bathroom brings that attention to surface into another small room.",
         ],
         gallery=["09","01","03","05","02","07","06","04","08"]),
    # ---- added from Benjamin's Drive (Nov 2026). Names, taglines and copy are drafts for Benjamin to confirm; area/rooms marked TBC where unknown.
    dict(slug="oak-and-ember", name="Oak & Ember", place="1C Cantonment Road", year="2024", type="Residential · 5-Room HDB",
         area="TBC", rooms="5-Room · 2 Baths", folder="cantonment", cover="assets/img/cantonment/01.jpg", portrait="assets/img/cantonment/04.jpg",
         tagline="A continuous sweep of oak-toned joinery takes this Cantonment Road home from daylight to the warm glow of evening.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","M2D Interior")],
         paras=[
             "Follow the carpentry from the entrance and it carries you through the dining and living areas. The television sits within the same composition, framed by a textured panel with illuminated display shelving to one side. The long run gives each area its own use while making them feel like parts of one room.",
             "Dusk gives the interior a different character. A fine line of cove lighting traces the ceiling, the shelves glow from within, and the skyline comes into view beyond the full-height blinds. The lighting stays close to the surfaces, drawing out the warmth of the oak as the city outside grows brighter.",
             "In the bedroom, fluted panelling gives the headboard wall a finer rhythm and conceals the wardrobe doors within it. The kitchen and bathroom shift to white and pale stone. Those lighter rooms leave an impression of the oak that lingers even after you’ve walked away from it.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10","11","12"]),
    dict(slug="fu", name="Fú", place="27 West Coast", year="2026", type="Residential · 3-Bedroom Condominium",
         area="1240 sqft · 115 sqm", rooms="3 Bedrooms", folder="westcoast", cover="assets/img/westcoast/01.jpg", portrait="assets/img/westcoast/11.jpg",
         tagline="Two road bikes and a long dining table share the main room of a West Coast condominium shaped around the people who live there.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","M2D Interior")],
         paras=[
             "The bicycles are among the first things the room invites you to look at. Mounted on a full-height pegboard across from the stone dining table, their frames read almost like line drawings. The pegboard gives the collection a proper home, and the scale of the table makes dining an equally important part of the room.",
             "A calligraphy scroll bearing the character 福 hangs above the sideboard. Its dark brushwork stands out against warm greys, pale timber and cream bouclé. Nearby, the curved sofa brings a softer shape to a room with several strong lines, from the long table to the upright grid of the pegboard.",
             "Sliding panels bring the kitchen into line with the rest of the interior when it’s closed. In the bathrooms, travertine-look porcelain continues the muted palette, with a lit niche and a rain shower adding smaller points of interest. The most memorable details belong to the homeowners, from the bikes on the wall to the character that gives the home its name.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10","11","12"]),
    dict(slug="nimbus", name="Nimbus", place="443 Punggol", year="2025", type="Residential · 5-Room HDB BTO",
         area="1180 sqft · 110 sqm", rooms="5-Room · 2 Baths", folder="punggol", cover="assets/img/punggol/01.jpg", portrait="assets/img/punggol/10.jpg",
         tagline="A timber screen filters the first view into a Punggol flat where even the television ledge has a soft edge.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","M2D Interior")],
         paras=[
             "At the entrance, vertical slats let daylight through while giving the bench and shelf a place of their own. You get a partial view into the living room through the gaps. It gives the doorway a sense of arrival and preserves the light that makes the adjacent room feel open.",
             "The living area picks up that softness in its shapes. A cream modular sofa sits among rounded ottomans, and the curved partition sweeps towards the dining room. Textured plaster gives the pale surfaces enough variation to hold the light, particularly where it falls across the bend of the wall.",
             "The dining area has a deeper register. A black table and chairs sit beneath woven rattan pendants, bringing more weight to this part of the flat. The bedrooms return to white, with fluted headboards and warm wall lighting. That progression gives each room its own atmosphere while keeping the pace of the home unhurried.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10","11","12"]),
    dict(slug="sonata", name="Sonata", place="48 Strathmore Avenue", year="2026", type="Residential · 4-Room HDB",
         area="1080 sqft · 100 sqm", rooms="4-Room", folder="strathmore", cover="assets/img/strathmore/01.jpg", portrait="assets/img/strathmore/07.jpg",
         tagline="A piano alcove, a live-edge dining table and pale herringbone flooring give a Strathmore Avenue resale flat a new rhythm.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","M2D Interior")],
         paras=[
             "The original living room was narrow and dominated by a dark feature wall. Opening the plan gave the room a longer view, which the herringbone flooring now carries from one area to the next. Flush white cabinetry follows one side of the flat, gathering storage and the household shelter into a single, quiet surface.",
             "Between the entrance and the sofa, a timber dining table rests on a single pedestal. Its natural edge brings an irregular line into the room, and the window-side bench draws the table towards the light. The piano has a dedicated alcove beneath a framed print, giving music a permanent place within the shared space.",
             "An olive tree marks the entrance, and the kitchen and bathroom pick up the pale timber and white stone used elsewhere. The repeated palette makes the open plan feel connected. Along the way, the grain of the table and the piano in its alcove give the eye somewhere to pause.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10","11","12"]),
    dict(slug="rattan", name="Rattan", place="128 Bedok North Street 2", year="2025", type="Residential · 3-Room HDB",
         area="780 sqft · 72 sqm", rooms="3-Room · 1 Bath", folder="bedok", cover="assets/img/bedok/01.jpg", portrait="assets/img/bedok/04.jpg",
         tagline="Checkerboard tiles announce the entrance, while two oversized woven pendants give the kitchen its place at the centre of a three-room flat.",
         credits=[("Design team","Benjamin Toh Jun Jie"),("Construction & build","M2D Carpentry"),("3D illustrations","M2D Interior & Consultancy"),("Photographer","M2D Interior")],
         paras=[
             "The first room begins with a change underfoot. Black-and-white checks meet the living room’s timber parquet along a crisp line, marking out the entry without a partition. A built-in bench and shoe cabinets give this small patch of floor a clear everyday purpose.",
             "In the kitchen, two rattan pendants hang above a marble-look island with bar seating. The weave brings an open, irregular texture to the room, set against the more orderly lines of the sage-grey shaker cabinets. The island gives the kitchen a place to sit as well as a surface to work on, making it a natural centre of gravity for the flat.",
             "The bathroom takes up that play between pattern and shape with a curved, fluted white vanity beneath a round brass mirror. A fluted headboard panel and a ring-shaped wall light carry the idea into the bedroom in a quieter form. From the bold checks at the door to the single ring of light, the details become gentler as the rooms become more private.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10"]),
    dict(slug="aura", name="Aura", place="Sengkang West Avenue", year="2024", type="Residential · 2-Room Flexi",
         area="48 sqm", rooms="2-Room Flexi", folder="aura", cover="assets/img/aura/02.jpg", portrait="assets/img/aura/05.jpg",
         tagline="An illuminated counter, a single arch and a wall that doubles as a cinema screen bring a quiet glow to a 48 sqm Sengkang flat.",
         credits=[],
         paras=[
             "The curved counter is the first thing to catch the light. A fine line of illumination follows the underside of its veined top, tracing the curve as it turns into the room. In this 2-Room Flexi flat, a palette of ivory and sand lets that one piece set the tone, with enough variation in the surfaces to keep the room from feeling uniform.",
             "Across the room, full-height curtains and a softly rounded headboard bring texture to the sleeping area. A low glow picks out the base of the open wardrobe, and a slim strip of light runs across the ceiling. When the projector is on, a plain wall becomes the screen. The room can change its purpose for the evening with the furniture exactly where it was.",
             "The kitchen begins at a rounded arch. Beyond it, flush cabinetry follows the narrow passage towards a black-framed window. A recessed washbasin and arched mirror pick up the shape of the opening, while daylight draws a sharp diagonal across the cabinet fronts. Here, the same pale palette that looks warm under the counter lights takes on a brighter, crisper character.",
         ],
         gallery=["02","01","05","06","07","03","04"]),
    dict(slug="solenne", name="Solenne", place="614 Tampines North Drive 1", year="", type="Residential · 4-Room HDB",
         area="1040 sqft · 97 sqm", rooms="4-Room", folder="solenne", cover="assets/img/solenne/01.jpg", portrait="assets/img/solenne/02.jpg",
         tagline="A ring of light, curved joinery and a window-softened palette give this Tampines North flat a warmth that carries from room to room.",
         credits=[],
         paras=[
             "Look up first. A ring of warm light traces a circular recess in the living room ceiling, echoing the sweep of the sofa below. The timber-toned floor and low, pale coffee table leave the window as the other focal point. With the sheers drawn, daylight spreads across the upholstery and picks out the difference between smooth surfaces and woven fabrics.",
             "The same rounded edges turn up at the kitchen threshold. A low counter curves into the passage, while a rounded corner in the glazed opening gives a view through to the cooktop. Nearby, an upholstered banquette wraps around a round pedestal table, making a dining nook out of the edge of the hallway. A pendant draws the light closer to the table.",
             "In the bathroom, a globe pendant hangs beside a tall mirror, casting warm light across a veined panel. Ribbed glass introduces a finer pattern in the foreground. The details are smaller here, but the pairing is familiar from the living room: a simple shape and a light that makes the surrounding textures easier to see.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09"]),
    dict(slug="vesper", name="Vesper", place="75 Circuit Road", year="", type="Residential · 4-Room HDB BTO",
         area="1020 sqft · 95 sqm", rooms="4-Room", folder="vesper", cover="assets/img/vesper/01.jpg", portrait="assets/img/vesper/02.jpg",
         tagline="Dark timber tones and a line of warm light give this Circuit Road flat the ease of a room ready for dinner.",
         credits=[],
         paras=[
             "The oval dining table sits where the kitchen and living room meet. Its warm grain catches the light from a small metal lamp, while cream chairs soften the dark joinery behind it. Cove lighting traces the ceiling above both spaces. From the table, the view carries straight through to a tan leather sofa and the window beyond.",
             "In the kitchen, the dark cabinetry has a sharper profile. A pale worktop turns softly at the outer corner of the peninsula, and under-cabinet lighting draws out the veining of the backsplash. Black-framed reeded glass blurs the view beyond the kitchen while picking up the vertical grain of the cabinet fronts.",
             "At the entrance, the mood is more playful. An illuminated timber pegboard holds little collectibles above a built-in bench, bringing a flash of colour into the darker frame. A narrow display shelf beside the living room picks up the same idea on a smaller scale. Both details give favourite objects a place where they can be seen and changed over time.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10"]),
    dict(slug="cadence", name="Cadence", place="735 Jurong West Street 75", year="", type="Residential · 4-Room HDB",
         area="1140 sqft · 106 sqm", rooms="4-Room", folder="cadence", cover="assets/img/cadence/01.jpg", portrait="assets/img/cadence/03.jpg",
         tagline="A chessboard, a turntable and a timber screen give this Jurong West flat a rhythm of its own.",
         credits=[],
         paras=[
             "A long timber table sets the pace at Cadence. Cane-backed chairs soften the black frames, and a slim pendant follows the length of the tabletop. The chessboard and small lamp bring the light down to the scale of a game. Along the same wall, pale upper cupboards and timber-toned drawers extend the dining palette into the kitchen.",
             "Beyond the table, a curved sofa frames a corner for listening to records. A timber slat screen filters the view towards the window seat, with the spacing between the slats changing how much of the nook you see. Under the bench, a strip of warm light picks out the joinery and gives the window its own atmosphere after dark.",
             "In the bedroom, a timber-edged headboard follows a wide curve around the bedside table, with a reading light tucked into the panel. The palette shifts around the home. Warm-lit shelves frame a coffee nook beside a bathroom with deep blue tile and terrazzo-like flecks, while a long, pale vanity catches the changing daylight in another bathroom.",
         ],
         gallery=["01","02","03","04","05","06","07","08","09","10","11","12"]),
    dict(slug="tessera", name="Tessera", place="", year="", type="", area="", rooms="",
         folder="tessera", cover="assets/img/tessera/10.jpg", portrait="assets/img/tessera/01.jpg",
         tagline="A grid of timber panels wraps the dining room, where a glass-block counter catches the light and a long bench invites you to stay.",
         credits=[],
         paras=[
             "The dining room sets the rhythm at Tessera. Thin dark lines divide the timber panelling into rectangles, then follow its gentle turn at the corner. A long table and an upholstered bench sit over grey patterned flooring that traces the dining area. Along one edge, the counter spans a panel of textured glass blocks, a detail that feels lighter than the timber around it.",
             "The living room follows the same palette at a softer pace. Sheer curtains diffuse the daylight across a rounded chair and low sofa, while a warm strip beneath the television picks out the joinery. A recessed shelf beside the dining counter puts smaller objects in their own pool of light. From the wide view, the counter reads as a threshold between the two rooms, with a clear view through in both directions.",
             "The kitchen continues the timber tones in a tighter space. Light beneath the upper cupboards falls across the worktop, and a ribbed translucent panel gives the doorway a softer edge. Little details hold the palette together, from the round wall light above the dining cabinetry to the timber fan in the living room. At close range, grain, veining and the rippled glass give each surface a distinct character.",
         ],
         gallery=["10","01","07","13","05","04","06","09","11","03","02","08","12"]),
]

VIDEOS = [
    dict(id="X1bQeRM8WRQ", title="4-Room HDB BTO Tour", text="A complete walkthrough showcasing practical planning, cohesive styling and thoughtful details for modern BTO living."),
    dict(id="oPb18nsj8rk", title="Resale HDB Home Tour", text="See how an ageing resale flat was transformed into a functional, contemporary home tailored to the owners' lifestyle."),
    dict(id="zlmDV8aX4HM", title="Client Review: 4-Room BTO Renovation", text="A homeowner's honest experience working with our team from design consultation through to completion."),
]

REVIEWS = [
    ("Michelle & Stephen","Homeowners","Benjamin is a true problem solver. When unexpected issues arose during the renovation, he worked tirelessly to find a solution that worked for everyone. He made everything so easy and worry-free that we only went on site a few times. The end result is a beautiful, functional space that we adore."),
    ("Kate","Homeowner","He was always helpful and accommodating even when I frequently troubled him with trivial requests. When problems with the house or ex-owners arose, he never shied away but helped me overcome them together. My renovation journey was a stress-free one."),
    ("Nor Amirah & Fazlan","Homeowners","Throughout the entire process, pre-reno to post-reno, Ben always kept us updated and attended to our enquiries immediately. It's as if he works 24/7. He patiently helped us understand the pros and cons of various designs and guided us on the next steps."),
    ("Ee Pei & Jason","Homeowners","Benjamin's approach differed from others; he wasn't merely trying to fit our budget to 'close the deal' but was genuinely invested in elevating our living experience. His designs weren't just about aesthetics; they enhanced the flow of our daily routines."),
]

PROCESS = [
    ("01","Initial consultation",["Schedule a consultation through any of our channels","Articulate your vision, lifestyle and the atmosphere you want","Share specific requirements: budget, timeline, must-haves"]),
    ("02","Concept development",["We present initial design concepts and a detailed estimated budget","Collaborate closely with us: feedback and insights refine the design","Align design and budget with your expectations"]),
    ("03","Detailed planning",["3D visualisation and 3D video walkthrough","Detailed working plan for Stage 1 (foundation)","Detailed fitting drawings for Stage 2 (fitting)"]),
    ("04","Execution",["Foundation: M&E, ceiling, masonry / tiling, plastering, painting","Fitting: carpentry, painting, installations","Finishing: handover with touch-ups and finishes"]),
]

FAQ_HOME = [
    ("Do you offer virtual interior design consultations in Singapore?","Yes. We offer virtual design consultations for clients who prefer remote interactions or are located outside our service area. Our team will work closely with you to understand your vision and preferences, providing personalised design solutions tailored to your needs."),
    ("Do you handle renovation and construction projects?","Absolutely. We specialise in both interior design and renovation / construction. Whether you're refreshing your space with a new design or undertaking a full renovation, our experienced in-house team brings your vision to life."),
    ("How long does an interior design & renovation project take?","Design projects under 1,500 sqft take 3–4 weeks; over 1,500 sqft, 6–8 weeks. Renovation of new units (EC, new condo, BTO with OCS) takes about 5 weeks for 400–700 sqft and 6 weeks for 700–1,000 sqft. Older HDBs, condos and landed homes take 6 weeks (400–700 sqft), 8 weeks (700–1,000 sqft) or 12 weeks (1,000–1,400 sqft). These are estimates and vary with scope and material lead times."),
    ("Can you work within my home renovation budget?","Certainly. Your renovation need not cost an arm and a leg. We believe in practical, innovative and affordable interior design, with flexible solutions and transparent pricing so your project stays within budget without compromising on quality."),
    ("Are your interior design services licensed in Singapore?","With over 30 years of professional renovation experience, M2 Decor Pte Ltd is a BCA and HDB licensed contractor and an RCMA accredited renovation firm."),
]

FAQ_ABOUT = [
    ("Are you an interior design firm or a contractor?","We are an interior design firm with in-house capabilities: carpentry, ceiling and partition works, electrical works and simple masonry. We believe in a streamlined renovation where we both visualise and conceptualise your space, all in one. Covid-19 was a great reminder that with our own capabilities we can keep renovating cautiously without being too affected by restrictions and manpower."),
    ("How does M2D differ from other interior design companies?","We pride ourselves as doctors for interior spaces: you share your pain points, lifestyle, wants and needs, and we advise and operate on the apartment based on what you have shared. We are also a one-stop renovation company with both design and in-house build capabilities."),
    ("How many years of experience do you have?","Rooted in the artistry of crafting wood, our background in carpentry started back in 2001. Having seen how the industry transformed, we are determined to set the benchmark for what an interior designer should be, making it impossible for black sheep who focus on selling rather than solving."),
    ("What is a typical renovation duration?","For a full whole-house renovation above 800 sqft, the typical timeframe is roughly 12–14 weeks depending on the materials and design proposed. Specially indented materials may add shipping time."),
    ("What is your payment structure?","As a CaseTrust accredited firm, payment is broken into four phases: 10% at confirmation and design, 40% at foundation stage, 40% at fitting stage and 10% at handover and finishing. Any variation works within the agreed scope are added or deducted accordingly."),
    ("Can we see your workmanship in person?","We do not believe in a showroom. We are more than happy to arrange a site visit to a completed or in-progress home, subject to our client's agreement."),
]

# ---- Team (order = numbering on the About page). bio paragraphs separated by " | "
TEAM = [
    dict(name="Benjamin Toh", role="Director / Interior Designer", img="assets/img/about/ben.jpg",
         lede="You grew up around your father's carpentry workshop before leading M2D into interior design. What changed, and what stayed the same?",
         bio="The wood never left. Everything we draw today still has to be buildable by the people in our own workshop, and that discipline is what keeps our designs honest. | What changed is the conversation. Since 2015 we have treated every home like a consultation: you share the pain points, the lifestyle, the wants and the needs, and we advise and then operate. Design is only half of it; the other half is being on site until the handover is right.",),
    dict(name="Leon Yap", role="Architectural Designer", img="assets/img/about/leon.jpg",
         lede="Where does an architectural eye make the biggest difference inside a Singapore flat?",
         bio="In the plan. Most homes are not short of space; they are short of flow. Moving one wall, widening a threshold or borrowing light from the next room can change how a 90 square metre flat feels. | I look after the technical drawings and the 3D walkthroughs, so what a client approves on screen is exactly what the crew builds on site."),
    dict(name="Raymond Ng", role="Head Interior Designer", img="assets/img/about/11.jpg",
         lede="What makes a home feel 'undesigned', the way clients keep asking for?",
         bio="Restraint, and materials that age well. A home should look like it belongs to the people living in it, not to the designer. | I lead the design studio day to day: concept boards, material selection and the many small decisions between the first sketch and the final fitting."),
    dict(name="Tai Zhong", role="Carpenter", img="assets/img/about/06.jpg",
         lede="Two decades at the bench. What does a good piece of carpentry look like on site?",
         bio="Flush, square and quiet. Doors that close with one finger, drawers that still run true after ten years. | Our carpentry is fabricated in-house, which means the people who build the cabinets are the same people who install them."),
    dict(name="Suhel", role="Supervisor / General Worker", img="assets/img/about/10.jpg",
         lede="You are the one on site every day. What does a client never see but should know about?",
         bio="The sequence. Foundation works first, then fitting, then finishing, and nothing out of order. A clean, well-planned site is the difference between a 12-week renovation and a 16-week one. | I coordinate the crew, the deliveries and the daily photo updates that go back to the designers."),
    dict(name="Thi Ha", role="Carpenter", img="assets/img/about/09.jpg",
         lede="Which detail do you spend the most time getting right?",
         bio="Edges and joints. Laminate edges, mitred corners, the shadow gap between a cabinet and the ceiling. They are small, but they are where the eye goes first. | I work on built-in wardrobes, kitchen cabinets and feature walls."),
    dict(name="Chi Kuang", role="General Worker", img="assets/img/about/02.jpg",
         lede="What happens between hacking and handover?",
         bio="Everything dusty. Hacking, hauling, protection and the clean-ups between each trade. | I make sure the site is ready for the next stage before the next stage arrives."),
    dict(name="Hossain Rasal", role="General Worker", img="assets/img/about/07.jpg",
         lede="What do you take pride in?",
         bio="A level floor and a straight wall. Tiling and plastering are the base everything else sits on; if the base is off, every cabinet above it fights you. | I work across the foundation stage: masonry, tiling and plastering."),
    dict(name="Aung Ko Lin", role="Apprentice Carpenter", img="assets/img/about/08.jpg",
         lede="What are you learning this year?",
         bio="Measuring twice. Reading the fitting drawings, cutting to tolerance and finishing the surfaces that the client will touch every day. | Apprentices at M2D train under our senior carpenters in the workshop before they work on live sites."),
    dict(name="Mya Sein Tun", role="Apprentice Carpenter", img="assets/img/about/05.jpg",
         lede="Why carpentry?",
         bio="Because you can see what you made at the end of the day. | I assist on fabrication in the workshop and on-site installation under the senior team."),
]

STORY = [
    dict(year="2001", n="01", title="Where it all started", img="assets/img/home/05.jpg",
         text="M2D's story begins at a carpentry bench. Benjamin's father built the business on woodwork: cabinets, built-ins and the quiet discipline of making things that last. Rooted in the artistry of crafting wood, that background still shapes how we take on every project today."),
    dict(year="Father & son", n="02", title="The birth of craftsmanship", img="assets/img/home/01.jpg", wide=True,
         text="Two generations in one workshop. The first ran the fabrication and the crews; the second grew up on site, learned the trade from the ground up and brought design into the conversation. The company name honours that lineage: M Square Decor, the renovation and carpentry arm, and M2D Interior, the design studio."),
    dict(year="2015", n="03", title="Changing homes, changing lives", img="assets/img/about/story-consult.jpg", wide=True,
         text="Since 2015 we have focused on Singapore residential design and renovation, treating each home like a consultation rather than a sale. Over 200 households later, we are a trusted design-and-build firm with in-house carpentry, M&E and masonry, and a CaseTrust, HDB and BCA accredited team."),
    dict(year="Today", n="04", title="One team, three divisions", img="assets/img/home/07.jpg",
         text="M2D has grown into three divisions under one roof: Interior Design & Consultancy, Renovation & Carpentry and Handyman & Home Repair. Different colours, one standard of work."),
]

DIVISIONS = [("Interior Design & Consultancy","#E37F32"),("Renovation & Carpentry","#6B4A14"),("Interior Design Workshop","#B3422D"),("Handyman & Home Repair","#1F4A3C")]

# How we work strip: the first three, then the behind-the-scenes set from Benjamin's Drive (WIP photos)
WORK_PHOTOS = [("assets/img/home/09.jpg","On site · Carpentry installation"),("assets/img/home/05.jpg","Workshop · Fabrication"),("assets/img/home/07.jpg","The crew"),
    ("assets/img/wip/01.jpg","M2D crew at work"),
    ("assets/img/wip/02.jpg","M2D crew at work"),
    ("assets/img/wip/03.jpg","M2D crew at work"),
    ("assets/img/wip/04.jpg","M2D crew at work"),
    ("assets/img/wip/05.jpg","M2D crew at work"),
    ("assets/img/wip/06.jpg","M2D crew at work"),
    ("assets/img/wip/07.jpg","M2D crew at work"),
    ("assets/img/wip/08.jpg","M2D crew at work"),
    ("assets/img/wip/09.jpg","M2D crew at work"),
    ("assets/img/wip/10.jpg","M2D crew at work"),
    ("assets/img/wip/11.jpg","M2D crew at work"),
    ("assets/img/wip/12.jpg","M2D crew at work"),
    ("assets/img/wip/13.jpg","M2D crew at work"),
    ("assets/img/wip/14.jpg","M2D crew at work"),
    ("assets/img/wip/15.jpg","M2D crew at work"),
    ("assets/img/wip/16.jpg","M2D crew at work"),
    ("assets/img/wip/17.jpg","M2D crew at work"),
    ("assets/img/wip/18.jpg","M2D crew at work"),
    ("assets/img/wip/19.jpg","M2D crew at work"),
    ("assets/img/wip/20.jpg","M2D crew at work"),
    ("assets/img/wip/21.jpg","M2D crew at work"),
    ("assets/img/wip/22.jpg","M2D crew at work"),
    ("assets/img/wip/23.jpg","M2D crew at work"),
    ("assets/img/wip/24.jpg","M2D crew at work"),
    ("assets/img/wip/25.jpg","M2D crew at work"),
    ("assets/img/wip/26.jpg","M2D crew at work"),
    ("assets/img/wip/27.jpg","M2D crew at work"),
    ("assets/img/wip/28.jpg","M2D crew at work"),
    ("assets/img/wip/29.jpg","M2D crew at work"),
    ("assets/img/wip/30.jpg","M2D crew at work"),
    ("assets/img/wip/31.jpg","M2D crew at work"),
    ("assets/img/wip/32.jpg","M2D crew at work"),
    ("assets/img/wip/33.jpg","M2D crew at work"),
    ("assets/img/wip/34.jpg","M2D crew at work"),
    ("assets/img/wip/35.jpg","M2D crew at work"),
    ("assets/img/wip/36.jpg","M2D crew at work"),
    ("assets/img/wip/37.jpg","M2D crew at work"),
    ("assets/img/wip/38.jpg","M2D crew at work"),
    ("assets/img/wip/39.jpg","M2D crew at work"),
    ("assets/img/wip/40.jpg","M2D crew at work"),
    ("assets/img/wip/41.jpg","M2D crew at work"),
    ("assets/img/wip/42.jpg","M2D crew at work"),
    ("assets/img/wip/43.jpg","M2D crew at work"),
    ("assets/img/wip/44.jpg","M2D crew at work"),
    ("assets/img/wip/45.jpg","M2D crew at work"),
    ("assets/img/wip/46.jpg","M2D crew at work"),
    ("assets/img/wip/47.jpg","M2D crew at work"),
    ("assets/img/wip/48.jpg","M2D crew at work"),
    ("assets/img/wip/49.jpg","M2D crew at work"),
    ("assets/img/wip/50.jpg","M2D crew at work"),
    ("assets/img/wip/51.jpg","M2D crew at work"),
    ("assets/img/wip/52.jpg","M2D crew at work"),
    ("assets/img/wip/53.jpg","M2D crew at work"),
    ("assets/img/wip/54.jpg","M2D crew at work"),
    ("assets/img/wip/55.jpg","M2D crew at work"),
    ("assets/img/wip/56.jpg","M2D crew at work"),
    ("assets/img/wip/57.jpg","M2D crew at work"),
    ("assets/img/wip/58.jpg","M2D crew at work"),
    ("assets/img/wip/59.jpg","M2D crew at work"),
    ("assets/img/wip/60.jpg","M2D crew at work"),
    ("assets/img/wip/61.jpg","M2D crew at work"),
    ("assets/img/wip/62.jpg","M2D crew at work"),
    ("assets/img/wip/63.jpg","M2D crew at work"),
    ("assets/img/wip/64.jpg","M2D crew at work"),
    ("assets/img/wip/65.jpg","M2D crew at work"),
    ("assets/img/wip/66.jpg","M2D crew at work"),
    ("assets/img/wip/67.jpg","M2D crew at work"),
    ("assets/img/wip/68.jpg","M2D crew at work"),
    ("assets/img/wip/69.jpg","M2D crew at work"),
    ("assets/img/wip/70.jpg","M2D crew at work"),
    ("assets/img/wip/71.jpg","M2D crew at work"),
    ("assets/img/wip/72.jpg","M2D crew at work"),
    ("assets/img/wip/73.jpg","M2D crew at work"),
    ("assets/img/wip/74.jpg","M2D crew at work"),
    ("assets/img/wip/75.jpg","M2D crew at work"),
    ("assets/img/wip/76.jpg","M2D crew at work"),
    ("assets/img/wip/77.jpg","M2D crew at work"),
    ("assets/img/wip/78.jpg","M2D crew at work"),
    ("assets/img/wip/79.jpg","M2D crew at work"),
    ("assets/img/wip/80.jpg","M2D crew at work"),
    ("assets/img/wip/81.jpg","M2D crew at work"),
    ("assets/img/wip/82.jpg","M2D crew at work"),
    ("assets/img/wip/83.jpg","M2D crew at work"),
]

# Instagram strip: square crops from our own projects. Replace with real post images when you connect a feed.
IG_ITEMS = ["assets/img/serenity/01.jpg","assets/img/chaseki/02.jpg","assets/img/hotel/01.jpg","assets/img/hozon/02.jpg","assets/img/urban/06.jpg","assets/img/japandi/01.jpg","assets/img/serenity/04.jpg","assets/img/home/04.jpg","assets/img/chaseki/07.jpg","assets/img/urban/02.jpg"]

# Home "Our Services" columns: one per division. img = resting photo, hover = photo shown under the colour overlay.
SERVICE_COLS = [
    dict(key="design", colour="#E37F32", line1="Interior Design", line2="& Consultancy", img="assets/img/strathmore/01.jpg", hover="assets/img/japandi/07.jpg", sub="Interior Design<br>and Consultancy",
         text="Space planning, concept boards, 3D visualisation and material selection, designed around how you actually live: the morning routine, the hosting, the quiet evenings."),
    dict(key="reno", colour="#6B4A14", line1="Renovation", line2="& Carpentry", img="assets/img/svc/reno-carpenter.jpg", hover="assets/img/home/09.jpg", sub="Renovation<br>and Carpentry",
         text="Turnkey renovation with our own crew: M&E, ceiling, masonry, tiling, painting and carpentry fabricated in our workshop and installed by the people who built it."),
    dict(key="handyman", colour="#1F4A3C", line1="Handyman", line2="& Home Repair", img="assets/img/svc/handyman-ladder.jpg", hover="assets/img/svc/handyman-plaster.jpg", sub="Handyman<br>and Home Repair",
         text="After the handover, we stay. Touch-ups, repairs, re-fits and small works for homes we built and homes we did not."),
    dict(key="workshop", colour="#B3422D", line1="Interior Design", line2="Workshop", img="assets/img/svc/workshop-ben2.jpg", hover="assets/img/svc/workshop-teach.jpg", sub="Interior Design<br>Workshop",
         text="Bespoke built-ins, feature walls and furniture made to drawing. Where a design needs a piece that does not exist yet, the workshop makes it."),
]

# ---- Project page layouts ----
# "reveal"     : title card (the place) opens, photos spread out from behind it, then scroll for the story + photo write-ups
# "horizontal" : side-scrolling story panels with photos and numbered paragraphs
# "editorial"  : vertical magazine grid with text blocks between photos
PROJECT_LAYOUT = {   # "collage": write-up beside photo mosaics that fly in from the corners (all homes). "reveal", "editorial" and "horizontal" stay available in the CMS
    "hotel-at-home": "collage", "japandi-spirit": "collage", "embrace-serenity": "collage", "urban-fusion": "collage", "fu": "collage", "sonata": "collage",
    "chaseki": "collage", "hozon": "collage", "nimbus": "collage", "oak-and-ember": "collage", "rattan": "collage",
}
# background tone for the reveal card page (one per project; falls back to warm sand)
PROJECT_TONE = {}  # all project pages stay white
# optional short captions per photo number, e.g. {"hozon": {"01": "Dining · built-in bench"}}
PROJECT_CAPTIONS = {}


# ============================================================================================
# Page words and page photos. Everything below can also be changed in the CMS (/admin/).
# Line breaks ("\n") become line breaks on the page. Plain text only: "&" is fine as it is.
# ============================================================================================
SITE.setdefault("hours", "Mon – Sat, 10am – 7pm\nSite visits by appointment")
SITE.setdefault("ig_handle", "m2dinterior")

COPY = {
    # every page
    "seo.default_desc": "M2D Interior Design & Consultancy. Interior design and turnkey renovation for HDB, BTO, condo and landed homes in Singapore, with in-house carpentry since 2001.",
    "seo.title.home": "M2D · Interior Design & Consultancy Singapore",
    "seo.title.about": "About us · M2D Interior Design & Consultancy",
    "seo.title.portfolio": "Portfolio · M2D Interior Design & Consultancy",
    "seo.title.blog": "Blog · M2D Interior Design & Consultancy",
    "seo.title.contact": "Contact us · M2D Interior Design & Consultancy",
    "seo.desc.home": "", "seo.desc.about": "", "seo.desc.portfolio": "", "seo.desc.blog": "", "seo.desc.contact": "",
    "seo.title.services": "Services · M2D Interior Design, Renovation & Carpentry Singapore",
    "seo.desc.services": "Interior design and consultancy, renovation with in-house carpentry, and handyman repairs. Three M2D divisions under one roof in Singapore.",
    "services.eyebrow": "Services", "services.title": "Three divisions,\none roof",
    "services.lede": "Design, renovation and carpentry by our own crew, plus a handyman team that stays after the handover.",
    "nav.enquire": "Contact us",
    "footer.text": "Interior design and turnkey renovation for Singapore homes, with our own carpentry workshop since 2001. CaseTrust accredited · HDB & BCA licensed.",
    "footer.h_info": "Information", "footer.h_projects": "Projects", "footer.h_enquire": "Contact us",
    "footer.copyright": "© 2026 M2 Decor Pte Ltd · All rights reserved",
    "footer.right": "M2D Interior Design & Consultancy",
    "cta.title": "Next step to\nyour dream home.",
    "cta.text": "Book a consultation. Share your pain points, lifestyle and wishlist, and we will advise, plan and build.",
    "cta.button": "Book a consultation",
    # home
    "home.preloader_tag": "Interior Design & Consultancy",
    "home.hero_title": "Interior\nDesign\nStudio",
    "home.hero_text": "We specialise in interior design, turnkey renovation and in-house carpentry for Singapore homes: HDB, BTO, condominium and landed. Design-centric, streamlined, from the ground up.",
    "home.hero_button": "Portfolio",
    "home.featured_title": "As featured in",
    "home.ig_eyebrow": "Instagram", "home.ig_follow": "Follow us",
    "home.svc_tag": "Doing our job\nfrom the bottom\nof our hearts", "home.svc_word1": "Our", "home.svc_word2": "Services", "home.svc_more": "Learn more",
    "home.why_eyebrow": "Why M2D",
    "home.why_title": "Design centric.\nStreamlined design & build.\nFrom the ground up.",
    "home.why_text": "Our roots lie in the art of woodwork. That background gives us a deep appreciation for materials, structure and space, and a crew that builds what we draw.",
    "home.rh_eyebrow": "Selected works", "home.rh_title": "Real homes,\nreal stories.", "home.rh_button": "View portfolio", "home.rh_main_alt": "Dining room with a curved timber counter by M2D",
    "home.yt_eyebrow": "YouTube", "home.yt_title": "Step inside\nour homes.", "home.yt_link": "Watch more on YouTube",
    "home.rev_eyebrow": "Loved by homeowners", "home.rev_title": "What our homeowners say.",
    "home.rev_text": "Rated by 200 homeowners across Google, Hometrust and Qanvast. Read what the people living in our homes have to say.",
    "home.rev_google_score": "4.8", "home.rev_google_count": "116",
    "home.rev_hometrust_score": "9.5", "home.rev_hometrust_count": "63",
    "home.rev_qanvast_score": "4.9", "home.rev_qanvast_count": "21",
    "home.proc_eyebrow": "The process", "home.proc_title": "From conception\nto execution.", "home.proc_link": "About our studio",
    "home.blog_eyebrow": "Journal", "home.blog_title": "Latest articles.", "home.blog_button": "See all articles",
    "home.faq_eyebrow": "FAQ", "home.faq_title": "Frequently asked\nquestions.",
    "home.faq_text": "Not answered here? Send us your question and we will reply within the day.",
    "home.faq_button": "Contact us",
    # about
    "about.hero_alt": "Fú, 27 West Coast",
    "about.corner_tl": "About\nus", "about.corner_br": "Changing lives,\nchanging homes.", "about.label": "About us",
    "about.ph_eyebrow": "About us", "about.ph_title": "Our design philosophy",
    "about.ph_p1": "M2 Decor Pte Ltd was established as a one-stop, streamlined interior design and renovation company in Singapore. Since 2015 we have ventured into residential design and renovation, value-adding homeowners with our intricate craft. Today we are a trusted firm with over 200 satisfied residential clients.",
    "about.ph_p2": "We pride ourselves as doctors for interior spaces: you share your pain points, lifestyle, wants and needs, and we advise and operate the home based on what you have shared. What sets us apart is our fusion of creativity and functionality, with a foundation deeply rooted in craftsmanship.",
    "about.ph_cap": "Spaces we\ncall ours",
    "about.team_alt": "The M2D team", "about.th_eyebrow": "The M2D family", "about.th_title": "One team,\ntwo generations.",
    "about.mission_title": "Our mission",
    "about.mission_text": "To be the preferred choice for homeowners looking to hire an interior designer who demonstrates integrity and professionalism, delivering results beyond expectation and setting the benchmark for service in the renovation industry.",
    "about.vision_title": "Our vision",
    "about.vision_text": "We exist to create interior design that works and wows, turning every house entrusted to us into a beautiful and functional masterpiece within which our clients experience emotion and life.",
    "about.team_eyebrow": "Our team", "about.team_title": "The people\nbehind the work.",
    "about.team_lede": "Creative team and core crew. Click a portrait to read their page.",
    "about.team_vert": "M2D Interior · Creative team & core crew · 2026",
    "about.story_tag": "The birth of\ncraftsmanship\nsince 2001", "about.story_word1": "Where it", "about.story_word2": "All started",
    "about.work_eyebrow": "How we work", "about.work_title": "Workshop,\nsite, handover.",
    "about.work_lede": "We do not believe in a showroom. Our carpentry is fabricated in our own workshop and installed by our own crew.",
    "about.proc_eyebrow": "The process", "about.proc_title": "Four stages,\none team.",
    "about.faq_eyebrow": "FAQ", "about.faq_title": "Questions\nwe get asked.",
    # portfolio
    "portfolio.title": "Our Portfolio", "portfolio.issue": "M2D Portfolio · Homes 2022–2026", "portfolio.toc": "In this issue", "portfolio.read": "Read the story",
    "portfolio.lede": "Singapore homes, each designed by our studio and built by our own carpentry workshop. Turn the pages, then step inside.",
    "portfolio.scroll": "Scroll to explore", "portfolio.homes": "homes", "portfolio.hint": "Click & drag",
    # blog
    "blog.eyebrow": "Journal", "blog.title": "Blog",
    "blog.lede": "Stay updated with the latest trends. Whether you are a design enthusiast or a homeowner looking for fresh ideas, you will find practical content to bring your vision to life.",
    # contact
    "contact.form_note": "Your enquiry goes straight to our team and we reply within one working day. Prefer to chat?",
    "contact.form_send": "Send enquiry",
    "contact.form_sending": "Sending…",
    "contact.form_wait": "Sending your enquiry, this can take a few seconds…",
    "contact.form_thanks": "Thank you, your enquiry is with us. We'll be in touch within one working day.",
    "contact.form_error": "Sorry, that didn't go through. Please try again, or WhatsApp us.",
    "contact.eyebrow": "Contact us", "contact.title": "Drop us\na message",
    "contact.lede": "Tell us about your home. We reply within the day, and we are happy to arrange a site visit to one of our completed homes.",
    "contact.h_wa": "WhatsApp / Call", "contact.h_email": "Email", "contact.h_studio": "Studio & workshop", "contact.h_hours": "Hours", "contact.h_follow": "Follow",
}

PHOTOS = {
    "home.hero_video": "assets/video/hero-3.mp4",   # the Hozon dining room, 3 s (from the 4K source); hero-3s.mp4 is the alternative reversed clip
    "home.hero_poster": "assets/video/hero-poster.jpg",
    "home.hero_end": "assets/video/hero-3-end.jpg",   # the video's last frame, shown at once when a visitor comes back to Home
    "home.rh_main": "assets/img/home/rh-dining.jpg",
    "home.rh_sat1": "assets/img/thumb/serenity-01.jpg", "home.rh_sat2": "assets/img/thumb/hotel-04.jpg", "home.rh_sat3": "assets/img/thumb/japandi-01.jpg",
    "home.rh_sat4": "assets/img/thumb/chaseki-06.jpg", "home.rh_sat5": "assets/img/thumb/urban-06.jpg", "home.rh_sat6": "assets/img/thumb/hozon-05.jpg",
    "about.hero": "assets/img/westcoast/01.jpg",
    # four small photos around the opener video on desktop; they move away as the video expands
    "about.op1": "assets/img/about/op-slatwall.jpg", "about.op2": "",
    "about.op3": "assets/img/about/op-lorry.jpg", "about.op4": "assets/img/about/op-kitchen.jpg",
    "about.hero_poster": "assets/video/about-turn-poster.jpg",   # first frame of the About opener video
    "about.hero_video": "assets/video/about-turn.mp4",   # Nimbus living room, 3 s camera turn ending square-on;   # runs with the scroll as the opener expands (every frame a keyframe, so it scrubs smoothly); empty = use the photo above
    "about.team": "assets/img/home/01.jpg",
    "contact.hero": "assets/img/punggol/01.jpg",
    "services.hero": "assets/img/cantonment/01.jpg",
    "cta.home": "assets/img/japandi/02.jpg",
    "cta.about": "assets/img/urban/04.jpg",
    "cta.blog": "assets/img/chaseki/09.jpg",
    "cta.project": "assets/img/hozon/04.jpg",
}

# the first three people are the creative team, the rest the core crew (the About page title switches between them)
for _i, _t in enumerate(TEAM):
    _t.setdefault("group", "creative" if _i < 3 else "core")

SITE.setdefault("url", "https://www.m2decor.com")   # the live address, used for the sitemap
