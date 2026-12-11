#!/usr/bin/env python3
"""Builds the Vald Studio static site (no dependencies).

Run from the repo root:  python3 tools/build.py
Writes index.html, work/, about/ and contact/. Edit copy here, not in the output.
"""
import os, html, shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "Vald Studio"
TAGLINE = "An independent creative studio that gives shape to brands."
CTA_HEAD = "Design for what’s next."
e = html.escape

ARROW = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ARROW_UR = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3 6.6 7.2.8-5.4 4.9 1.5 7.1L12 17.6l-6.3 3.6 1.5-7.1L1.8 9.2 9 8.4z"/></svg>'

# ---------------------------------------------------------------- content
WORK = [
    dict(
        slug="wave", name="Wave", kind="Tax software", color="#1f4bff", fg="#fff",
        title="File your taxes without fear.",
        blurb="Wave found peace in tax season through an origami-inspired campaign.",
        img="wave", services="Creative strategy, campaign concept, copywriting, art direction, web design, 3D, creative coding, ad creative", format="Landing page",
        ads=[("ad-wave-linkedin", "LinkedIn · 1200×628", "sq"), ("ad-wave-linkedin-2", "LinkedIn · 1200×628", "sq"), ("ad-wave-linkedin-3", "LinkedIn · 1200×628", "sq"), ("ad-wave-feed-1", "Feed · 1080×1080", "sq"), ("ad-wave-feed-2", "Feed · 1080×1080", "sq"), ("ad-wave-feed-3", "Feed · 1080×1080", "sq")],
        live="https://kristynagottvald.github.io/sandbox/wave-tax-landing-origami/",
        brand="Wave makes small business software that keeps money organized: accounting, receipt scanning and tax-ready reports for entrepreneurs who would rather be running their business than their spreadsheets.",
        challenge="Tax season sets off panic for small business owners, and most of what they see meets it with the same dry checklist tone. Wave needed to own the shift from dread to confidence, and move visitors to start with Wave or download the tax checklist.",
        solution="We built the campaign on one idea: tax season does not have to be scary. “File your taxes without fear” sets the promise, and an origami-inspired concept that turns tax paperwork into something crafted makes the topic approachable and memorable. A clear roadmap (get your books together, keep more of your money, avoid costly mistakes) turns a checklist into a plan and gives every visitor an easy next step.",
        points=["Reframed tax season from a moment of dread into a moment of confidence for small business owners", "One bold idea folded tax paperwork into something crafted and made a dry topic memorable", "Turned a checklist into a plan that moved visitors from anxious to ready to start with Wave"],
    ),
    dict(
        slug="klir", name="Klir", kind="Water compliance", color="#3b32c9", fg="#fff",
        title="One operational hub for water",
        blurb="Klir needed a sleek, modern identity and web presence. We built both around one clear product story.",
        img="klir", services="Brand strategy, messaging, copywriting, brand identity, web design, product storytelling, creative coding", format="Landing page",
        live="https://kristynagottvald.github.io/sandbox/klir-landing-page-side-reveal/",
        brand="Klir is a compliance and operations platform for water. It digitally transforms compliance programs and operational data, giving municipal drinking water and wastewater teams proactive insight into water quality and system performance.",
        challenge="Water compliance is high stakes and unglamorous, with permits, limits, reports and field data spread across teams. Klir needed to feel calm, credible and clearly built for water, and to prove the product rather than describe it.",
        solution="We positioned Klir as one operational hub for every team that touches compliance, and built the story around the promise: “One Operational Hub. All Teams. Built for Water.” Instead of listing features, the page shows the product at work, including the early warning Klir exists to give, so a skeptical buyer sees the value before they read a word of jargon. Identity and web presence share one clear product story.",
        points=["Positioned Klir as the calm operating hub for water rather than another compliance tool", "Led with the product, so a skeptical buyer sees the early warning at work and gets the value without jargon", "One story for every team that touches compliance", "A tone that earns trust in a high-stakes category"],
    ),
    dict(
        slug="brickana-enterprise", name="Brickana", kind="Construction tech", color="#1d1c4d", fg="#fff",
        title="Brickana Enterprise",
        blurb="Brickana was moving into enterprise. We gave its identity the weight to match.",
        gallery=["brickana-hero"], gallery_alt="home page hero",
        img="brickana", services="Brand strategy, messaging and positioning, copywriting, brand identity, logo design, visual identity, product UI design, web design, illustration, creative coding", format="Enterprise landing page",
        live="https://kristynagottvald.github.io/sandbox/brickanta-enterprise/",
        brand="Brickana is a project record for construction. It reads project files and keeps track of agreements, decisions and open questions, from tender to production and on to the next project.",
        challenge="Brickana needed to scale its identity to an enterprise look. We came in and did a full rebrand: a new logo, a new visual identity, and a cohesive look that shows how the product appears alongside the visual style, so product and brand read as one.",
        solution="We replaced startup-style language with direct, confident messaging built around one promise: “One project record. Every team. Full control.” The rebrand gave Brickana a new logo, an identity with the weight of an enterprise partner, and a product that looks and feels like part of the same company. Every message speaks to the frustrations project teams live with daily, and the promise is proved with a real question and a cited answer.",
        points=["Repositioned Brickana from startup to enterprise with a full rebrand of logo, identity and voice", "Evolved the product to match the brand so the UI and identity look like one company", "Sharpened the message into one direct promise: “One project record. Every team. Full control.”", "Built a system that sales and marketing can reuse to keep the enterprise story consistent"],
    ),
    dict(
        slug="clearco-founder-guides", name="Clearco", kind="Growth marketing campaign", color="#111111", fg="#fff",
        title="Clearco Founder Guides.",
        blurb="A growth marketing campaign of videos, landing pages and ads.",
        img="clearco-tile", hero_img="clearco", hero_sq="clearco-hero-sq", story_img="clearco-hero-sq",
        services="Art direction, creative concepts, editorial design, social media creative, motion design",
        blocks=[
            ("Overview", "The Clearco Founder Guides are the comprehensive manuals for digital entrepreneurs seeking to ascend the ranks of the e-commerce world. Guides to help entrepreneurs build unstoppable brands, delivering practical tools for marketing, operations, and industry domination."),
            ("The guides", "Each guide is tailored to a specific need, exploring topics in depth, from marketing strategies to inventory management, equipping entrepreneurs with the know-how and the confidence to conquer their digital domains."),
            ("The look", "By positioning ourselves as disruptors in the space, we created a dark, modern aesthetic that feels timeless yet fresh, appealing to Clearco\u2019s self-starter audience. The visual identity of each guide uses familiar how-to and technical references, feeling instructional. Bold web colours and gradients evoke the feeling of energy and progression. The black canvas base alludes to the ever-expanding mystical space of the internet that digital entrepreneurs thrive in. This aesthetic not only resonates with entrepreneurs seeking guidance, but also stays consistent with the overarching Clearco brand."),
        ],
        videos=["1207192113", "1207047715", "1207058184"],
        gallery=["clearco-arrows", "clearco-trucks", "clearco-outship"],
        captions=["E-commerce migration guide", "Inventory logistics guide", "Out-ship your competition ad 1920×1080"],
    ),
    dict(
        slug="thread-conference-landing", name="Thread", kind="SMS marketing conference", color="#ffee6e", fg="#15120a",
        title="The SMS conference.",
        blurb="A calligraphic, grid-bound conference site for Attentive’s Thread, built to register.",
        img="thread-landing", services="Creative strategy, copywriting, art direction, web design, creative coding", format="Conference landing page",
        live="https://kristynagottvald.github.io/sandbox/thread-conference-landing/",
        brand="Thread is the SMS marketing conference from Attentive, the text-message marketing platform. Three days of talks, workshops and good company in New York, with every keynote streamed live to anyone online.",
        challenge="Thread needed a landing page that could sell three days of talks in New York, give everyone online the same front-row seat through livestreamed keynotes, and make registering effortless.",
        solution="We gave the conference an identity of its own, rooted in craft, and designed the page to convert. A live countdown creates urgency, the dates and registration sit in one place, and four tracks (Growth, Lifecycle, Messaging and Compliance) let each audience find the talks made for them. Community and online access keep the experience open to everyone, not just the people in the room.",
        points=["Built an ownable conference identity from one idea (craft) in a category where everything looks the same", "Designed the page to convert, with the dates, urgency and registration in a single glance", "Organised the program around who is attending so every audience finds its way in fast", "Treated the livestream audience as first-class guests and extended the reach beyond the room"],
        services_extra="motion design, broadcast graphics",
        session=dict(
            title="Live sessions",
            text="Thread\u2019s keynotes and sessions stream live on LinkedIn, so every frame on screen carries the brand. Rather than design a set of one-off screens, we built a live-session generator that runs in the browser: producers set up a session in seconds, a run-of-show mode plays the full session in order, and every screen is ready for the stream, so the identity carries into every broadcast without a designer in the loop.",
            points=["Carried the conference identity into the live broadcast so every frame feels like Thread", "Built a tool instead of a template so production teams run sessions without a designer", "A repeatable system that keeps every session on brand under live pressure"],
            ads_label="Live screens",
            ads=[("ad-thread-live-intro", "Intro \u00b7 1920\u00d71080", "half"), ("ad-thread-live-session", "Session title \u00b7 1920\u00d71080", "half"), ("ad-thread-live-live", "Live with audience question \u00b7 1920\u00d71080", "half"), ("ad-thread-live-statement", "Statement \u00b7 1920\u00d71080", "half")],
            live="https://kristynagottvald.github.io/sandbox/thread-live-session/",
        ),
    ),
    dict(
        slug="house-of-balloons", name="House of Balloons", kind="Recording studio identity", color="#330f12", fg="#fffea1",
        title="A visual system for producers who break the mold.",
        blurb="A loud, confident identity for a recording studio and creative brand built for producers.",
        img="house-of-balloons", story_img="hob-studio-cards", hero_video="1208322514",
        services="Creative direction, creative concepts, brand guidelines, illustration system, creative coding, motion design",
        blocks=[
            ("Overview", "House of Balloons (HOB) is a recording studio and creative brand built for producers, engineers, and artists who define their own sound through fearless improvisation. Its visual identity, Arrangement, is a fluid, DAW-inspired system that distills chaos into clarity and process into refined style. At its core is a modular grid designed not to constrain, but to be endlessly pushed to the limit. HOB isn\u2019t for producers who stay on the grid. It\u2019s for the ones who rearrange it."),
            ("The system", "Built around two core conceptual pillars: Stretch and Stack. Directly inspired by the intuitive ways music creators work, Arrangement is the design system for House of Balloons."),
            ("Stretch", "Stretch captures the pure digital feel of grabbing a clip in a Digital Audio Workstation (DAW) and transforming it on the timeline. It\u2019s that instant, fluid time-bending motion translated into living elasticity: every element in the system can expand, contract, and lock into perfect rhythm, giving the brand a precise yet effortlessly musical breath."),
            ("Stack", "Stack mirrors the modern producer\u2019s workflow of piling tracks vertically in the arrangement view. The brand\u2019s signature grid turns flat musical \u201cbars\u201d into overlapping digital planes that rise and recess with subtle depth and dimension. These layered grids glide and interlock around the typography exactly like tracks in a session, giving letters their own space and velocity."),
            ("Where improvisation becomes identity", "For HOB, we created a new visual identity called Arrangement. Deeply rooted in the modern DAW workflow, improvisation, and the raw creative process, it uses fluid warped typography and a sleek layered grid system as a supportive foundation, one that gives today\u2019s producers and studio artists the perfect frame to shape limitless ideas into focused, powerful sound."),
            ("The logo", "The logo features a stylized \u201co\u201d that serves as a minimalist representation of the balloon at the heart of the studio\u2019s name. More than a simple letterform, it subtly evokes euphoria and heightened states while paying quiet homage to the House of Balloons origin story, The Weeknd\u2019s seminal 2011 debut mixtape."),
        ],
        gallery=["hob-studio", "hob-noise", "hob-linkedin"],
        captions=["Studio signage and set-up guide", "Campaign graphic", "Social profile headers"],
    ),
    dict(
        slug="reprise", name="Reprise", kind="Demo platform", color="#0f0f42", fg="#fff",
        title="A static rebrand, set in motion.",
        blurb="Turning an agency-led rebrand into a system that works across every channel.",
        img="reprise", services="Brand strategy, messaging, copywriting, art direction, presentation design, social creative, motion, web design", format="Brand system",
        live="https://kristynagottvald.github.io/#build-better-demos-with-ai",
        brand="Reprise is a product demo platform that helps teams build and share interactive demos, and a brand that needed to show its product and its identity working as one.",
        challenge="Reprise’s agency-led rebrand was already done when we came in. It lived on static slides: brand foundations in theory, with no clear answer for how the brand and the product could coexist.",
        solution="We took those foundations as the starting point and led creative direction across social, presentations, motion and web, turning the rebrand from theory into a working brand. Four pillars, Solve, Align, Scale and Evolve, gave every team a shared story to build from, and the same thinking carried from campaigns and decks through to the product itself.",
        points=["Turned an agency-led rebrand that lived on slides into a brand that works across channels", "Four pillars give every team a shared story to build from", "Aligned product and brand so the product itself becomes proof of the brand", "A system built to travel so quality holds as the brand scales"],
        live_label="See the full case study",
        videos=["1214919145"],
        gallery=["reprise-mcp", "reprise-social", "reprise-ads"],
        captions=["Reprise MCP", "Webinar social posts", "Campaign ads and event graphics"],
    ),
    dict(
        slug="postmark-awards", name="Postmark Awards", kind="Awards identity for Lob", color="#0b0b0b", fg="#fff",
        title="Mail that sticks.",
        blurb="A complete identity for the Postmark Awards, stamped everywhere.",
        img="postmark", embed="assets/embeds/postmark-medal.html", services="Creative strategy, naming and copywriting, art direction, brand identity, mascot illustration, motion design, web design, 3D design, social creative, creative coding", format="Brand identity",
        live="https://kristynagottvald.github.io/sandbox/postmark-awards-case-study/",
        brand="The Postmark Awards, presented by Lob, celebrate the campaigns, creators and teams making direct mail sharp enough to stick, and worth keeping.",
        challenge="Lob’s awards needed an identity with the same punch as the work it honors: bold enough to stand out in a feed, flexible enough to travel from a landing page to a glass award, and ready on day one across web, social and video.",
        solution="We anchored the identity in the one thing that proves mail was sent: the postage stamp. A single ownable symbol and a mascot with real personality give a B2B awards program something people want to talk about, and the system was planned for every touchpoint from day one, from the landing page and ebook to social, video and the physical award. Winners get a moment of their own, an unboxing film that aligns the team and the vendor on the glass award.",
        points=["One simple idea, the postage stamp, gave an awards program a symbol unmistakably about mail", "A mascot and a voice that gave a B2B awards program personality and buzz", "Planned the identity for every touchpoint from day one, web to social to the physical award", "Made winners part of the campaign with an unboxing moment designed to be shared"],
        ads_label="Ad sizes",
        ad_frames=[  # live sketches shown like the Wave ad sizes: (file, title, aspect, background, caption, grid class)
            ("postmark-award-frame-sketch.html#a=0", "Standout Design Award type animation", "16 / 9", "#0B0B0B", "Standout Design Award \u00b7 1920\u00d71080", "sq"),
            ("postmark-award-frame-sketch.html#a=1", "Most Personal Award type animation", "16 / 9", "#F2442E", "Most Personal Award \u00b7 1920\u00d71080", "sq"),
            ("postmark-award-frame-sketch.html#a=2", "Mail for Good Award type animation", "16 / 9", "#7A4BFF", "Mail for Good Award \u00b7 1920\u00d71080", "sq"),
            ("postmark-social-sketch.html#s=0", "Postmark Awards social post 1 of 3", "1 / 1", "#0B0B0B", "Social post 1 \u00b7 1080\u00d71080", "sq"),
            ("postmark-social-sketch.html#s=1", "Postmark Awards social post 2 of 3", "1 / 1", "#F2442E", "Social post 2 \u00b7 1080\u00d71080", "sq"),
            ("postmark-social-sketch.html#s=3", "Postmark Awards social post 3 of 3", "1 / 1", "#FFFFFF", "Social post 3 \u00b7 1080\u00d71080", "sq"),
        ],
    ),
    dict(
        slug="mavenoids-product-support-community", name="Mavenoid", kind="Product Support Community", color="#3c7fd4", fg="#fff",
        title="A global hub for technical support leaders.",
        blurb="Brand and video work for Mavenoid\u2019s Product Support Community.",
        img="mavenoid", story_img="mavenoid-trend", hero_sq="mavenoid-trend", hero_video="1147892064",
        services="Creative direction, campaign design, illustration, motion design, brand design system",
        blocks=[
            ("Overview", "Mavenoid\u2019s Product Support Community serves as a global hub for technical support leaders. Support leaders at hardware and electronics companies face tough, unique challenges, and until now, there\u2019s been no dedicated place for them to connect and share real solutions."),
            ("The community", "Mavenoid\u2019s Product Support Community (PSC) changes that. It\u2019s the first (and only) community built exclusively for technical support leaders, focused on practical takeaways for support teams and the latest advancements in automation and AI."),
            ("The logo", "The nut-and-bolt logo ties it all together: two simple, material forms that only achieve strength when community members come together. Each new member is another turn of the bolt, fitting perfectly, holding stronger, building something unbreakable. The result is a design language that feels simultaneously grounded in the physical world of hardware and lifted by the spiritual warmth of community."),
            ("The design system", "The design system for the Product Support Community is deliberately built on two contrasting yet harmonious layers: a grounded \u201cmaterial world\u201d foundation and a vibrant communal overlay that elevates the brand into something more human and connected. At its core, the system begins with the material, bold outlines (inherited directly from the parent Mavenoid brand), and a restrained blue palette that keeps everything feeling corporate, trustworthy, and buttoned-up. This layer is the nuts and bolts: reliable, precise, and unmistakably technical."),
            ("The communal layer", "The second component to this balance is the communal, or spiritual level, by leaning into bold vector fills to create impact, sometimes offset when the moment calls for it. Rounded corners create a playful-yet-powerful illustration style to soften the edges, making complex technical topics approachable and keeping the community feeling warm rather than coldly corporate. Yellow is introduced intentionally as the spark of connection and energy, used sparingly in accents, highlights, and \u201cpop-out\u201d moments. These bright yellow pop-outs do double duty: they draw the eye to what matters most (like a pop-up notification or chat bubble demanding attention) while symbolizing that community connection."),
        ],
        videos=["1145843089"],
        gallery=["mavenoid-logos", "mavenoid-brand", "mavenoid-posts", "mavenoid-insta", "mavenoid-carousel", "mavenoid-landing"],
        captions=["Logo system", "Brand guidelines", "Report social posts", "Instagram post", "Instagram carousel", "Landing pages"],
    ),
]
BY = {w["slug"]: w for w in WORK}
FEATURED = ["wave", "klir", "postmark-awards"]

SHOWCASE = [  # (logo file in assets/img/logos, logo height in px, case study slug, aria-label)
    ("wave", 30, "wave", "Wave"),
    ("thread", 42, "thread-conference-landing", "Thread"),
    ("brickana", 28, "brickana-enterprise", "Brickana"),
    ("klir", 30, "klir", "Klir"),
    ("reprise", 34, "reprise", "Reprise"),
    ("postmark", 36, "postmark-awards", "Postmark Awards"),
    ("tims", 24, None, "Tim Hortons"),
    ("shopify", 30, None, "Shopify"),
    ("clearco", 21, "clearco-founder-guides", "Clearco"),
]


def logo_links(prefix, case_prefix):
    one = _logo_set(prefix, case_prefix)
    two = one.replace('<a class="wm" ', '<a class="wm" tabindex="-1" aria-hidden="true" ').replace('<span class="wm" role="img"', '<span class="wm" aria-hidden="true"')
    return f'<div class="wm-track">{one}{two}</div>'


def _logo_set(prefix, case_prefix):
    return "".join(
        (f'<a class="wm" href="{case_prefix}{slug}/" aria-label="{label}">' if slug else f'<span class="wm" role="img" aria-label="{label}">')
        + f'<img src="{prefix}assets/img/logos/{f}.png" alt="" style="height:{h}px" loading="lazy">' + ("</a>" if slug else "</span>")
        for f, h, slug, label in SHOWCASE
    )

PILLARS = [
    ("Design at scale.", "We deploy high-volume digital assets for rapid campaigns without sacrificing brand integrity."),
    ("Evolve your brand.", "We transform early-stage identities into polished, enterprise-ready visual systems."),
    ("Drive execution.", "We partner with marketing and product teams to guide high-stakes projects across the finish line."),
]

CAPS = [  # (title, caption, image, link, object-position)
    ("Branding", "See how we build brand identities that scale.", "cap-brand.svg", "work/reprise/", "100% 0"),
    ("Web Design", "See how Klir put its product front and center.", "cap-klir.svg", "work/klir/", "30% center"),
    ("Motion Design", "See how Reprise carried its brand from slide to screen.", "cap-reprise.svg", "work/reprise/", "center"),
    ("Campaigns", "See how Postmark Awards got a campaign identity of its own.", "cap-postmark.svg", "work/postmark-awards/", "center"),
    ("Product", "See how Brickana made a new kind of tool feel safe to adopt.", "cap-brickana.svg", "work/brickana-enterprise/", "center"),
    ("Experiential Design", "See how Attentive’s Thread conference brought its brand into live streaming.", "cap-thread.svg", "work/thread-conference-landing/", "center"),
]

# ---------------------------------------------------------------- templates
def loop(p, w):
    """data-loop attribute for the animated preview, only when that clip exists."""
    f = os.path.join(ROOT, "assets/img/work", w["img"] + "-loop.webp")
    return f' data-loop="{p}assets/img/work/{w["img"]}-loop.webp"' if os.path.exists(f) else ""


def pre(depth):
    return "../" * depth


def head(title, desc, depth, extra="", body=""):
    p = pre(depth)
    full = f"{title} • {SITE}" if title else f"{SITE} • {TAGLINE}"
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(full)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(full)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE}">
<meta name="theme-color" content="#f5f0e8">
<link rel="icon" type="image/png" href="{p}assets/img/favicon.png">
<link rel="preload" href="{p}assets/fonts/inter-tight-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{p}assets/fonts/hanken-grotesk-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{p}assets/styles.css">
<script>document.documentElement.classList.add('js')</script>
{extra}</head>
<body{body}>
"""


def header(depth, active=""):
    p = pre(depth)
    def a(href, label, key):
        cur = ' aria-current="page"' if active == key else ""
        return f'<a href="{p}{href}"{cur}>{label}</a>'
    return f"""<header class="site-header">
  <a class="brand" href="{p or './'}" aria-label="{SITE} home"><span class="wm-v" aria-hidden="true"></span></a>
  <nav class="nav" id="nav" aria-label="Primary">
    <div class="nav-links">
      {a('work/', 'Work', 'work')}
      {a('about/', 'About', 'about')}
      <a href="{p}#formats">Services</a>
    </div>
    <div class="nav-actions">
      <a class="nav-btn nav-btn-light" href="{p}work/">See our work</a>
      <a class="nav-btn nav-btn-pink" href="{p}contact/">Let’s talk</a>
    </div>
  </nav>
  <button class="nav-toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav"><span></span><span></span></button>
</header>
<main id="main">
"""


def cta(depth, kicker="Ready when you are", dot="."):
    p = pre(depth)
    return f"""<section class="cta">
  <canvas class="cta-dither" aria-hidden="true"></canvas>
  <div class="wrap">
    <p class="eyebrow reveal">{kicker}</p>
    <h2 class="cta-head reveal" aria-label="{CTA_HEAD.rstrip(".") + dot}">Design for <span class="cta-word" data-words="what’s next|what matters|what’s ahead" aria-hidden="true">what’s next</span>{dot}</h2>
    <a class="btn btn-dark btn-lg reveal" href="{p}contact/">Let’s talk {ARROW}</a>
  </div>
</section>
"""


def footer(depth):
    p = pre(depth)
    return f"""</main>
<footer class="site-footer">
  <div class="wrap foot">
    <a class="brand" href="{p or './'}"><span class="wm-v" aria-hidden="true"></span></a>
    <p class="foot-tag">{TAGLINE}</p>
    <nav aria-label="Footer"><a href="{p}work/">Work</a><a href="{p}about/">About</a><a href="{p}contact/">Contact</a></nav>
    <p class="foot-copy">© {SITE}</p>
  </div>
</footer>
<script src="{p}assets/main.js"></script>
</body>
</html>
"""


def stars():
    return f'<div class="stars" role="img" aria-label="Five stars">{STAR * 5}</div>'



import random as _r
def corner_cells(seed):
    """8-13 randomised dither cells in the top-right corner of a card (6px grid, denser toward the corner)."""
    r = _r.Random(seed); n = r.randint(8, 13)
    grid = [(c, ro) for c in range(7) for ro in range(7)]
    w = [max(0.05, 1.0 - ((6 - c) ** 2 + ro ** 2) ** 0.5 / 7.5) ** 2 for c, ro in grid]
    picks = set()
    while len(picks) < n:
        picks.add(r.choices(grid, w)[0])
    return '<span class="dc" aria-hidden="true">' + "".join(f'<i style="right:{c * 6}px;top:{ro * 6}px"></i>' for c, ro in sorted(picks)) + '</span>'

def proof():
    return f"""<div class="proof">{stars()}<p>We’ve helped over 100+ businesses</p></div>"""


KLIR_UI = """<div class="kui" role="img" aria-label="Klir compliance dashboard">
  <aside class="kui-side"><b class="kui-logo"><i></i>Klir</b>
    <span class="on">Overview</span><span>Monitoring</span><span>Alerts<em>2</em></span><span>Tasks</span><span>DMR reports</span><span>Assets</span></aside>
  <div class="kui-main">
    <div class="kui-head"><h4>Halifax Water</h4><u>Wastewater</u><u class="o">Drinking water</u></div>
    <div class="kui-stats">
      <div><small>Permit compliance</small><strong class="mono">Compliant</strong><em class="g">All limits within range</em></div>
      <div><small>Open alerts</small><strong class="mono kui-count"></strong><em class="a">1 warning, 1 advisory</em></div>
      <div><small>Tasks due this week</small><strong class="mono">7</strong><em>5 on track</em></div>
    </div>
    <div class="kui-row">
      <div class="kui-card kui-trend">
        <div class="kui-tabs"><b>Trends</b><span>Effluent</span><span>Tasks</span></div>
        <div class="kui-t"><div><small>Ammonia, Mill Cove WWTF</small><h5>Trending toward limit</h5></div><mark>Warning at 80%</mark></div>
        <svg viewBox="0 0 104 20" aria-hidden="true">
          <line x1="0" y1="2" x2="104" y2="2" class="lim"/><line x1="0" y1="5.5" x2="104" y2="5.5" class="wrn"/>
          <path class="ln" pathLength="1" d="M0 18 C10 18 14 17.5 22 16.5 S38 15 50 13.5 S72 10 84 7.5 L98 6"/>
          <circle class="dot" cx="98" cy="6" r="1.1"/>
        </svg>
        <div class="kui-foot"><div><small>Warning alert</small><span>Notify at 80% of limit</span><i class="kui-tg"></i></div><div><small>Notify</small><span>Operations team, on call</span></div></div>
      </div>
      <div class="kui-card kui-feed"><h5>Alerts and activity</h5>
        <p style="--i:0"><b class="y"></b>Ammonia trending up<span>Mill Cove WWTF, limit in 6 days</span></p>
        <p style="--i:1"><b class="b"></b>DMR report ready<span>November effluent data</span></p>
        <p style="--i:2"><b class="p"></b>Sampling task due<span>Herring Cove WWTF</span></p>
        <p style="--i:3"><b class="g"></b>Field data synced<span>14 bench sheets captured</span></p>
      </div>
    </div>
  </div>
</div>"""


def cap_art(im, i):
    if im.startswith("embed:"):
        return f'<iframe class="cap-embed" src="assets/embeds/{im[6:]}.html" title="" tabindex="-1" scrolling="no" loading="lazy"></iframe>'
    if im.startswith("dither-"):
        return f'<img class="cap-dith" src="assets/img/work/{im}" alt="" loading="{"eager" if i == 0 else "lazy"}">'
    if im.endswith(".svg"):
        return f'<img class="cap-svg" src="assets/img/work/{im}" alt="">'
    return f'<img src="assets/img/work/{im}.webp" alt="" loading="{"eager" if i == 0 else "lazy"}">'


EMBEDS = {"wave": "wave-hero", "postmark-awards": "postmark-logo"}


def story_art(w, p):
    if w["slug"] in ("house-of-balloons", "clearco-founder-guides", "mavenoids-product-support-community"):
        return f'<img class="story-embed" src="{p}assets/img/work/{w.get("story_img", w["img"])}.webp" alt="" loading="lazy">'
    if w["slug"] == "brickana-enterprise":
        return f'<iframe class="story-bk" data-w="1440" data-h="714" src="{p}assets/demos/brickana-visuals/index.html#clip&bg=black" title="Brickana brand system visuals" tabindex="-1" scrolling="no" loading="lazy"></iframe>'
    if w["slug"] == "klir":
        return KLIR_UI
    if w["slug"] == "wave":
        # phones get a pre-rendered loop; the live WebGL embed only loads on larger screens (see main.js)
        return f'<iframe class="story-embed" data-src="{p}assets/embeds/wave-hero.html" data-loop="{p}assets/img/work/wave-card-loop.webp" title="" tabindex="-1" scrolling="no" loading="lazy"></iframe>'
    return f'<iframe class="story-embed" src="{p}assets/embeds/{EMBEDS[w["slug"]]}.html" title="" tabindex="-1" scrolling="no" loading="lazy"></iframe>'


def story_card(w, depth, big=False):
    p = pre(depth)
    href = f"{p}work/{w['slug']}/"
    return f"""<a class="story story-{w['slug']} reveal" href="{href}">
  <div class="story-top"><h3>{e(w['title'])}</h3><p>{e(w['blurb'])}</p></div>
  <div class="story-media">{story_art(w, p)}</div>
  <div class="story-foot"><span class="story-brand">{e(w['name'])}</span><span class="story-go">{ARROW}</span></div>
</a>"""


def tile(w, depth):
    p = pre(depth)
    return f"""<a class="tile reveal" href="{p}work/{w['slug']}/" style="--c:{w['color']}">
  <div class="tile-media"><img src="{p}assets/img/work/{w['img']}.webp" alt="{e(w['name'])}: {e(w['title'])}" loading="lazy" width="960" height="540"></div>
  <div class="tile-meta"><p class="tile-name">{e(w['name'])}</p><h3>{e(w['title'].rstrip('.'))}</h3></div>
</a>"""


# ---------------------------------------------------------------- pages
def page_home():
    d = 0
    showcase = logo_links("", "work/")
    pillars = "".join(
        f'<article class="pillar reveal">{corner_cells(i * 7 + 3)}<span class="num">0{i+1}</span><h3>{e(h)}</h3><p>{e(t)}</p></article>'
        for i, (h, t) in enumerate(PILLARS)
    )
    stories = "".join(story_card(BY[s], d) for s in FEATURED + ["brickana-enterprise", "house-of-balloons", "clearco-founder-guides", "mavenoids-product-support-community"])
    cap_items = "".join(
        f'<li><button type="button" role="tab" class="cap{" on" if i == 0 else ""}" data-i="{i}" aria-selected="{"true" if i == 0 else "false"}">{e(t)}</button></li>'
        for i, (t, c, im, ln, pos) in enumerate(CAPS))
    cap_slides = "".join(
        f'<a class="cap-slide{" on" if i == 0 else ""}" data-i="{i}" href="{ln}" aria-label="{e(t)}">{cap_art(im, i)}<span class="cap-caption">{e(c)}</span></a>'
        for i, (t, c, im, ln, pos) in enumerate(CAPS))
    out = head("", f"{TAGLINE} Brand identity, web, motion and campaign creative from a full-service independent studio.", d, body=' class="home"')
    out += header(d)
    import json as _json
    LBL = {"thread-conference-landing": "Thread Conference"}
    # live code shown in the spotlight: (url, native width, native height, focus x%, focus y%); w=0 means the page is responsive and fills the square
    LIVE_ON = False  # spotlight uses the static stills; set True to run each project's live build instead
    LIVE = {"wave": ("assets/embeds/wave-hero.html", 1440, 900, 50, 40), "klir": ("assets/demos/klir/index.html#clip", 1440, 900, 80, 45),
            "brickana-enterprise": ("assets/demos/brickana-visuals/index.html#clip", 1440, 714, 50, 50),
            "thread-conference-landing": ("assets/demos/thread-conference-landing/index.html", 1440, 900, 50, 20),
            "postmark-awards": ("assets/embeds/postmark-medal.html", 1280, 720, 40, 50)}
    pool = _json.dumps([dict(s=k["slug"], i="sq-" + k.get("hero_sq", k["img"]), n=k["name"], c=k["color"], t=k["title"], l=LBL.get(k["slug"], k["name"]), **({"sp": "sq-thread-landing-dither", "fs": 0} if k["slug"] == "thread-conference-landing" else {}),
                             **({"f": LIVE[k["slug"]][0], "w": LIVE[k["slug"]][1], "h": LIVE[k["slug"]][2], "x": LIVE[k["slug"]][3], "y": LIVE[k["slug"]][4]} if LIVE_ON and k["slug"] in LIVE else {})) for k in WORK if k["slug"] not in ("reprise",)], ensure_ascii=False)
    out += f"""<section class="hero" data-pool='{e(pool)}'>
  <div class="hero-bg" aria-hidden="true"></div>
  <a class="hero-pop" href="work/" aria-hidden="true" tabindex="-1"><img src="" alt=""><canvas class="hero-pop-img" aria-hidden="true"></canvas><span class="hero-pop-sel" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="hero-pop-label"></span></a>
  <div class="hero-inner">
    <h1 class="hero-title">An independent creative studio that gives <em>shape</em> to brands.</h1>
    <div class="hero-actions">
      <a class="btn btn-tan btn-lg btn-mono" href="contact/">Let\u2019s talk</a>
      <a class="btn btn-glass btn-lg btn-mono" href="work/">See our work</a>
    </div>
  </div>
</section>

<section class="showcase">
  <div class="wrap">
    <p class="eyebrow">Brands we’ve shaped</p>
    <div class="wm-row">{showcase}</div>
  </div>
</section>

<section class="pillars">
  <div class="wrap">
    <p class="eyebrow">What we do</p>
    <h2 class="h2 reveal">Full service for every stage of a brand’s growth.</h2>
    <div class="pillar-grid">{pillars}</div>
  </div>
</section>

<section class="stories">
  <div class="wrap">
    <div class="stories-head">
      <div>
        <p class="eyebrow">Success stories</p>
        <h2 class="h2 reveal">Work that<br>creates growth.</h2>
      </div>
      <div class="stories-side reveal">
        <p>Stronger brands, faster launches and steady growth. Here’s some of the work behind them.</p>
        <a class="ulink" href="work/">All success stories</a>
      </div>
    </div>
    <div class="story-grid">{stories}</div>
  </div>
</section>

<section class="formats" id="formats">
  <div class="wrap formats-grid">
    <div class="formats-card">
      <h2 class="formats-title reveal">Every format your brand needs</h2>
      <ul class="cap-list" role="tablist" aria-label="Services">{cap_items}</ul>
      <div class="formats-actions">
        <a class="btn btn-dark btn-lg" href="contact/">Let\u2019s connect</a>
        <a class="btn btn-soft btn-lg" href="work/">See our work</a>
      </div>
    </div>
    <div class="formats-media"><canvas class="cap-dither" aria-hidden="true"></canvas>{cap_slides}</div>
  </div>
</section>
"""
    out += cta(d)
    out += footer(d)
    return out


def page_work():
    d = 1
    tiles = "".join(tile(w, d) for w in WORK)
    showcase = logo_links("../", "")
    out = head("Work", "Selected work from Vald Studio: brand systems, landing pages, live broadcast screens and identities for Wave, Thread, Brickana, Klir, Reprise and the Postmark Awards.", d)
    out += header(d, "work")
    out += f"""<section class="page-hero page-hero-c">
  <div class="wrap">
    <h1 class="page-title reveal">Case studies</h1>
    <p class="page-sub reveal">Brand, web and motion work for the teams moving their categories forward.</p>
  </div>
</section>
<section class="tiles">
  <div class="wrap tile-grid">{tiles}</div>
</section>
<section class="showcase">
  <div class="wrap">
    <p class="eyebrow">Brands we’ve shaped</p>
    <div class="wm-row">{showcase}</div>
  </div>
</section>
"""
    out += cta(d, dot="")
    out += footer(d)
    return out


def vimeo(vid, title, bg, loading="lazy"):
    return f'<iframe style="background:{bg}" src="https://player.vimeo.com/video/{vid}?title=0&amp;byline=0&amp;portrait=0&amp;dnt=1" title="{e(title)}" loading="{loading}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>'


def page_case(w):
    d = 2
    i = WORK.index(w)
    nxt = WORK[(i + 1) % len(WORK)]
    points = "".join(f"<li>{e(x)}</li>" for x in w.get("points", []))
    res = ""
    if w.get("results"):
        res = '<div class="case-block reveal"><p class="eyebrow">Results</p><ul class="stats">' + "".join(
            f'<li><strong>{e(v)}</strong><span>{e(l)}</span></li>' for v, l in w["results"]) + "</ul></div>"
    svc = "".join(f"<li>{e(x.strip()[:1].upper() + x.strip()[1:])}</li>" for x in (w.get("services", "") + ("," + w["services_extra"] if w.get("services_extra") else "")).split(",") if x.strip())
    gallery = ""
    if w.get("gallery"):
        gallery = '<section class="gallery"><div class="wrap gallery-grid">' + "".join(
            f'<figure class="reveal{" has-cap" if w.get("captions") else ""}"><img src="../../assets/img/work/{g}.webp" alt="{e(w["name"])} {w.get("gallery_alt", "brand system artwork")}" loading="lazy">' + (f'<figcaption class="eyebrow">{e(w["captions"][n])}</figcaption>' if w.get("captions") else "") + '</figure>'
            for n, g in enumerate(w["gallery"])
        ) + "</div></section>"
    ads = ""
    if w.get("ads"):
        figs = "".join(
            f'<figure class="ad ad-{cls} reveal"><img src="../../assets/img/work/{f}.webp" alt="{e(w["name"])} {e(lab)} ad" loading="lazy"><figcaption class="eyebrow">{e(lab)}</figcaption></figure>'
            for f, lab, cls in w["ads"]
        )
        ads = f'<section class="ads"><div class="wrap"><p class="eyebrow">{e(w.get("ads_label", "Ad sizes"))}</p><div class="ads-grid">{figs}</div></div></section>'
    deliv = ""
    if w.get("ad_frames"):
        figs = "".join(
            f'<figure class="ad ad-{cls} reveal"><div class="ad-live" style="aspect-ratio:{ar};background:{bg}"><iframe src="../../assets/demos/postmark-awards/{f}" title="{e(t)}" loading="lazy" allow="autoplay" scrolling="no"></iframe></div><figcaption class="eyebrow">{e(cap)}</figcaption></figure>'
            for f, t, ar, bg, cap, cls in w["ad_frames"]
        )
        deliv = f'<section class="ads"><div class="wrap"><p class="eyebrow">{e(w.get("ads_label", "Ad sizes"))}</p><div class="ads-grid">{figs}</div></div></section>'
    live = ""
    if not w.get("live"):
        live = ""
    elif w["slug"] == "reprise":
        live = f"""<section class="live">
  <div class="wrap live-bar reveal"><div><p class="eyebrow">Full project</p><h2 class="h3">Motion, social, decks and web in one system.</h2></div>
  <a class="btn btn-dark" href="{w['live']}" target="_blank" rel="noopener">{w.get('live_label','Open live build')} {ARROW_UR}</a></div>
</section>"""
    else:
        live = f"""<section class="live">
  <div class="wrap">
    <div class="live-bar reveal"><div><p class="eyebrow">Live build</p><h2 class="h3">Try it for yourself.</h2></div>
    <a class="btn btn-dark" href="{w['live']}" target="_blank" rel="noopener">Open live build {ARROW_UR}</a></div>
    <div class="frame reveal"><div class="frame-bar"><i></i><i></i><i></i><span>{e(w['live'].replace('https://',''))}</span></div>
    <iframe src="{w['live']}" title="{e(w['name'])} live build" loading="lazy" referrerpolicy="no-referrer"></iframe></div>
  </div>
</section>"""
    DEMO = {"wave": "wave/index.html", "klir": "klir/index.html", "brickana-enterprise": "brickana-visuals/index.html", "thread-conference-landing": "thread-conference-landing/index.html",
            "postmark-awards": "postmark-red/index.html"}
    if w["slug"] in DEMO:
        dw, dh = (1440, 714) if w["slug"] == "brickana-enterprise" else (1440, 1060) if w["slug"] == "postmark-awards" else (1440, 810)
        # the Wave build is WebGL-heavy and crashes phones: it loads only on larger screens, phones get the still (see main.js)
        src = f'data-src="../../assets/demos/{DEMO[w["slug"]]}" data-poster="../../assets/img/work/{w["img"]}.webp"' if w["slug"] == "wave" else f'src="../../assets/demos/{DEMO[w["slug"]]}"'
        media = f'<iframe class="demo" data-w="{dw}" data-h="{dh}" data-skip="{0 if w["slug"] in ("brickana-enterprise",) else 72}" {src} title="{e(w["name"])} build" loading="eager" scrolling="no" tabindex="-1"></iframe>'
    elif w.get("hero_video"):
        media = vimeo(w["hero_video"], w["name"] + " film", w["color"], "eager")
    elif w.get("embed"):
        media = f'<iframe src="../../{w["embed"]}" title="{e(w["name"])} hero" loading="eager" scrolling="no"></iframe>'
    else:
        media = f'<img src="../../assets/img/work/{w.get("hero_img", w["img"])}.webp"{loop("../../", w)} alt="{e(w["name"])} preview" width="960" height="540">'
    if w.get("blocks"):
        body = f'<div class="case-block svc-block reveal"><p class="eyebrow">Services provided</p><ul class="svc">{svc}</ul></div>' + "".join(
            f'<div class="case-block reveal"><p class="eyebrow">{e(h)}</p><p>{e(t)}</p></div>' for h, t in w["blocks"])
    elif w.get("summary"):
        body = f'<div class="case-block reveal"><p class="eyebrow">The work</p><p>{e(w["summary"])}</p>' + (f'<ul class="points">{points}</ul>' if w.get("points") else "") + "</div>"
    else:
        body = f"""<div class="case-block svc-block reveal"><p class="eyebrow">Services provided</p><ul class="svc">{svc}</ul></div>
    <div class="case-block reveal"><p class="eyebrow">The brand</p><p class="case-brand">{e(w['brand'])}</p></div>
    <div class="case-block reveal"><p class="eyebrow">The challenge</p><p>{e(w['challenge'])}</p></div>
    <div class="case-block reveal"><p class="eyebrow">Our solution</p><p>{e(w['solution'])}</p><ul class="points">{points}</ul></div>"""
    vids = ""
    if w.get("videos"):
        vs = w["videos"]
        if len(vs) == 1:
            vids = f'<section class="gallery"><div class="wrap"><div class="case-media reveal">{vimeo(vs[0], w["name"] + " film", w["color"])}</div></div></section>'
        else:
            vids = '<section class="gallery"><div class="wrap gallery-grid">' + "".join(
                f'<figure class="reveal"><div class="case-media" style="margin:0">{vimeo(v, w["name"] + f" film {n + 1}", w["color"])}</div></figure>' for n, v in enumerate(vs)) + "</div></section>"
    session = ""
    if w.get("session"):
        ss = w["session"]
        sfigs = "".join(
            f'<figure class="ad ad-{cls} reveal"><img src="../../assets/img/work/{f}.webp" alt="{e(w["name"])} {e(lab)} live screen" loading="lazy"><figcaption class="eyebrow">{e(lab)}</figcaption></figure>'
            for f, lab, cls in ss["ads"])
        spts = "".join(f"<li>{e(x)}</li>" for x in ss["points"])
        session = f'''<section class="case-body session"><div class="wrap case-grid"><div class="case-block reveal"><p class="eyebrow">{e(ss["title"])}</p><p>{e(ss["text"])}</p><ul class="points">{spts}</ul></div></div></section>
<section class="ads"><div class="wrap"><p class="eyebrow">{e(ss["ads_label"])}</p><div class="ads-grid">{sfigs}</div></div></section>'''
    out = head(f"{w['name']} case study", f"{w['title']} {w['blurb']}", d)
    out += header(d, "work")
    out += f"""<section class="case-hero" style="--c:{w['color']};--fg:{w['fg']}">
  <div class="wrap">
    <p class="eyebrow reveal">Case study · {e(w['kind'])}</p>
    <h1 class="page-title case-title case-title-{w["slug"]} reveal">{e(w['name'])}</h1>
  </div>
  <div class="wrap"><div class="case-media reveal">{media}</div></div>
</section>
<section class="case-body">
  <div class="wrap case-grid">
    {body}
    {res}
  </div>
</section>
{vids}
{gallery}
{ads}
{deliv}
{session}
<section class="next">
  <div class="wrap">
    <p class="eyebrow">Next case study</p>
    <a class="next-link" href="../{nxt['slug']}/"><span>{e(nxt['title'] if nxt['title'].startswith(nxt['name']) else nxt['name'] + ': ' + nxt['title'])}</span>{ARROW}</a>
  </div>
</section>
"""
    out += cta(d)
    out += footer(d)
    return out


def page_about():
    d = 1
    cards = [
        ("Senior Taste", "Our creative direction stays on every project. You work with the person making the calls, with no handoffs down the chain and nothing lost along the way."),
        ("Startup Stack", "We use AI and connected tools for research, design, code, motion and sound. That lets a small team ship in days, with more time left for the thinking."),
        ("Compounding Craft", "Every project leaves us with better templates, components and tested workflows. The next one starts further ahead, and so does yours."),
    ]
    values = [
        ("Straightforward by design", "We move with purpose and precision. Our process is streamlined, our communication is clear, and our work delivers exceptional value. Clients trust us to get it right and get it done without wasting time or momentum."),
        ("Think beyond the brief", "We don’t just make things look great. We solve big, complex business challenges, driving real business impact. We’re thinkers and doers who get to the root of the problem and move things forward."),
        ("In it together", "We augment your team, giving you the bandwidth, clarity, and confidence to do more of what matters. Emotionally, we help you breathe easier. No walls. No friction. Just shared focus on results."),
    ]
    cards_h = "".join(f'<article class="pillar reveal">{corner_cells(i * 7 + 3)}<span class="num">0{i+1}</span><h3>{e(h)}</h3><p>{e(t)}</p></article>' for i, (h, t) in enumerate(cards))
    values_h = "".join(f'<article class="value reveal"><h3>{e(h)}</h3><p>{e(t)}</p></article>' for h, t in values)
    out = head("About", "Senior taste with startup pace. Vald Studio is a full-service independent creative studio pairing over a decade of senior creative direction with an AI-native stack.", d)
    out += header(d, "about")
    out += f"""<section class="page-hero">
  <div class="wrap">
    <p class="eyebrow reveal">Our studio</p>
    <h1 class="page-title reveal">Senior taste<br>with startup pace.</h1>
    <div class="about-intro reveal">
      <p class="lead">We’re an independent studio with over a decade of creative direction behind us. We pair that experience with an AI-native stack, so bold ideas ship fast and the craft stays intact.</p>
      <p>We bring brand systems, motion, code and post-production together to make ideas real across many industries and sectors. We use AI where it speeds things up, never where it dulls the work. One accountable team carries it from first idea to finished system.</p>
    </div>
  </div>
</section>
<section class="pillars">
  <div class="wrap"><div class="pillar-grid">{cards_h}</div></div>
</section>
<section class="agency">
  <div class="wrap">
    <p class="eyebrow">How we work</p>
    <h2 class="h2 reveal">The values that ensure our partners shine.</h2>
    <div class="value-grid">{values_h}</div>
  </div>
</section>
<section class="band">
  <div class="wrap band-row reveal">{stars()}<p>We’ve helped 100+ brands. Let us partner with yours.</p><a class="ulink" href="../work/">See the work</a></div>
</section>
"""
    out += cta(d)
    out += footer(d)
    return out


def page_contact():
    d = 1
    out = head("Contact", "Tell us what you’re building. Start a project or schedule a call with Vald Studio.", d)
    out += header(d, "contact")
    out += f"""<section class="contact">
  <div class="wrap contact-grid">
    <div class="contact-left">
      <h1 class="contact-title reveal">Let’s<br>connect.</h1>
      <p class="contact-note reveal">Tell us what you’re building and where it needs to go. We’ll take it from there.</p>
    </div>
    <form class="form reveal" id="contact-form" novalidate>
      <h2 class="form-title">Tell us about you.</h2>
      <label class="field"><span>My name is*</span><input type="text" name="name" autocomplete="name" required></label>
      <label class="field"><span>My email is*</span><input type="email" name="email" autocomplete="email" required></label>
      <label class="field field-select"><span>I want to</span>
        <select name="intent" id="intent">
          <option value="schedule a call">schedule a call</option>
          <option value="start a project">start a project</option>
          <option value="ask a question">ask a question</option>
          <option value="say hello">say hello</option>
        </select>
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </label>
      <label class="field"><span>Company name</span><input type="text" name="company" autocomplete="organization"></label>
      <label class="field field-area"><span>Message</span><textarea name="message" rows="6"></textarea></label>
      <div class="pick" id="pick">
        <label for="when" class="pick-label">Pick a date and time</label>
        <input type="datetime-local" id="when" name="preferred_time">
      </div>
      <input type="text" name="_honey" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
      <p class="form-error" id="form-error" role="alert" hidden></p>
      <button class="btn btn-dark btn-lg" type="submit" id="send">Send message {ARROW}</button>
      <p class="legal">By submitting this form, you agree that {SITE} may store and process your information to respond to your inquiry, and may send you communications. You can unsubscribe at any time.</p>
      <div class="thanks" id="thanks" hidden><h2 class="h3">Thank you.</h2><p>Your message is in. We’ll be in touch very soon.</p></div>
    </form>
  </div>
</section>
"""
    out += footer(d)
    return out


def write(path, content):
    full = os.path.join(ROOT, path)
    if path.endswith("index.html"):
        url = "https://kristynagottvald.github.io/studio/" + path[: -len("index.html")]
        content = content.replace(
            '<meta name="viewport" content="width=device-width, initial-scale=1">',
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n<link rel="canonical" href="%s">' % url,
            1,
        )
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, "w", encoding="utf-8") as f:
        f.write(content)


if __name__ == "__main__":
    write("index.html", page_home())
    write("work/index.html", page_work())
    write("about/index.html", page_about())
    write("contact/index.html", page_contact())
    for w in WORK:
        write(f"work/{w['slug']}/index.html", page_case(w))
    open(os.path.join(ROOT, ".nojekyll"), "w").close()
    print("built", 4 + len(WORK), "pages")
