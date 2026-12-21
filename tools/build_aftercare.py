# -*- coding: utf-8 -*-
"""בונה את מאמרי "הוראות טיפול" — מאמר נפרד לכל סוג פירסינג.

התוכן: content/aftercare/*.txt. ההוראות המשותפות (ניקוי, תקין/לא תקין) יושבות כאן
פעם אחת, כדי ששינוי בהן יחול על כל המאמרים. אחרי שינוי: python tools/build_aftercare.py
הריצה בטוחה לחזרה: היא בונה מחדש את הדפים, את הקטגוריה ב-articles.html,
את רשימת הקישורים במאמר הכללי ואת הקישור מכל מאמר קיים."""
import html, pathlib, re
import build_sitemap
from publish_from_queue import TEMPLATE, PIERCE_KW, PIERCE_SEO, OLD_NUMBERS, refresh_counts

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATE = "14.12.2026"
GENERAL = "article-new-piercing-aftercare.html"
GROUPS = [("1-ear", "אוזן"), ("2-face", "פנים ופה"), ("3-body", "גוף"), ("4-intimate", "אינטימי · מגיל 18")]

SRC = {
    "app": '<li>Association of Professional Piercers (APP). <a href="https://safepiercing.org/aftercare/" target="_blank" rel="noopener">Suggested Aftercare for Body Piercings</a>.</li>',
    "appo": '<li>Association of Professional Piercers (APP). <a href="https://safepiercing.org/oral-aftercare/" target="_blank" rel="noopener">Suggested Aftercare for Oral Piercings</a>.</li>',
    "nhs": '<li>NHS. <a href="https://www.nhs.uk/conditions/infected-piercings/" target="_blank" rel="noopener">Infected piercings</a>.</li>',
    "aafp": '<li>Meltzer, D. I. (2005). <a href="https://www.aafp.org/pubs/afp/issues/2005/1115/p2029.html" target="_blank" rel="noopener">Complications of Body Piercing</a>. American Family Physician, 72(10), 2029–2034.</li>',
    "ada": '<li>American Dental Association. <a href="https://www.mouthhealthy.org/all-topics-a-z/oral-piercings" target="_blank" rel="noopener">Oral Piercings</a>.</li>',
}

SKIN_STEPS = """<ol style="list-style:decimal;padding-inline-start:1.4rem">
<li>שוטפים ידיים במים ובסבון לפני כל מגע.</li>
<li>פעמיים ביום, בוקר וערב, מנקים ב<strong>סליין סטרילי מוכן (0.9%)</strong> מבית המרקחת, ומחכים כדקה שהקרום יתרכך.</li>
<li>מנגבים בגזה נקייה רק את מה שיורד בקלות. קרום שלא ירד נשאר לפעם הבאה.</li>
<li>מייבשים בגזה או בנייר חד־פעמי, לא במגבת בד.</li>
</ol>
<p>לא מסובבים את העגיל ולא משתמשים באלכוהול, במי חמצן, ביוד, בסבון אנטיבקטריאלי או במשחות. גם מי מלח שמכינים בבית לא מומלצים, כי קשה לדייק בריכוז והם מייבשים.</p>"""
ORAL_IN = """<ol style="list-style:decimal;padding-inline-start:1.4rem">
<li>שוטפים ידיים במים ובסבון לפני כל מגע.</li>
<li>אחרי כל אוכל, שתייה או עישון שוטפים את הפה במים נקיים.</li>
<li>פעמיים ביום, אחרי הצחצוח, שוטפים ב<strong>מי פה בלי אלכוהול ובלי מי חמצן</strong>.</li>
<li>מצחצחים במברשת רכה וחדשה ששמורה רק לכם.</li>
</ol>
<p>לא מסובבים את התכשיט ולא משחקים איתו. לא משתפים כוסות, סכו"ם ומברשות.</p>"""
ORAL_OUT = """<p>שוטפים ידיים במים ובסבון לפני כל מגע, ומטפלים בשני הצדדים:</p>
<ul>
<li><strong>מבחוץ, פעמיים ביום:</strong> סליין סטרילי מוכן (0.9%) על גזה נקייה, כדקה. מנגבים מה שיורד בקלות ומייבשים בנייר חד־פעמי.</li>
<li><strong>מבפנים, אחרי כל אוכל:</strong> שטיפה במים נקיים. פעמיים ביום, שטיפה במי פה בלי אלכוהול ובלי מי חמצן.</li>
</ul>
<p>לא מסובבים את העגיל. לא מורחים משחות, אלכוהול או מי חמצן, ולא משתפים כוסות וסכו"ם.</p>"""
GEN = """<ol style="list-style:decimal;padding-inline-start:1.4rem">
<li>שוטפים ידיים במים ובסבון לפני כל מגע.</li>
<li>פעם ביום, במקלחת, נותנים למים פושרים לזרום על האזור.</li>
<li>פעמיים ביום מנקים ב<strong>סליין סטרילי מוכן (0.9%)</strong> על גזה נקייה.</li>
<li>מייבשים בלחיצה עדינה עם גזה או נייר חד־פעמי.</li>
</ol>
<p>לא מסובבים את התכשיט. לא משתמשים בסבון מבושם, במגבונים, בתרסיסים אינטימיים, באלכוהול או במשחות. אין צורך בניקוי נוסף אחרי כל השתנה.</p>"""

# כיתוב לתמונה שיש בה כמה עגילים
CAPTIONS = {"forward-helix": "הפורוורד הליקס הוא העגיל שליד קו השיער"}

CLEAN = {"skin": SKIN_STEPS, "cart": SKIN_STEPS, "oral-in": ORAL_IN, "oral-out": ORAL_OUT, "gen-f": GEN, "gen-m": GEN}

WATER = "<li><strong>מים:</strong> מקלחת כן. ים, בריכה, ג'קוזי ואמבטיה לא, עד שההחלמה מתקדמת ואישרנו את זה בביקורת.</li>"

SEX = """<h2>יחסי מין בזמן ההחלמה</h2>
<p>ההמלצה הזהירה היא לחכות עד שהפירסינג מחלים. אם בוחרים לחזור קודם, זה רק כשאין כאב, בעדינות ועם הגנה מלאה:</p>
<ul>
<li>קונדום או מחסום אחר בכל מגע, גם עם בן או בת זוג קבועים. נוזלי גוף על פצע פתוח הם הסיכון העיקרי. תכשיט עלול לקרוע קונדום, אז בודקים אותו.</li>
<li>חומר סיכה על בסיס מים, מאריזה חדשה. לא רוק.</li>
<li>אביזרים מכוסים ונקיים.</li>
<li>שטיפה במים אחרי.</li>
</ul>"""

OK_SKIN = "רגישות, אדמומיות קלה סביב החור, גרד, והפרשה שקופה או לבנבנה־צהבהבה שמתייבשת לקרום. אלה יכולים להופיע ולהיעלם לאורך כל ההחלמה."
OK_ORAL = "נפיחות שבולטת בעיקר בשלושת עד חמשת הימים הראשונים, דימום קל, רגישות, והפרשה לבנבנה סביב התכשיט."
OK_GEN = "נפיחות קלה, רגישות, דימום קל בימים הראשונים והפרשה שקופה או לבנבנה."
BAD = "כאב שמתגבר במקום לרדת, נפיחות וחום מקומי שמתפשטים, מוגלה סמיכה, חום גוף, צמרמורת או פסים אדומים."
KEEP = "<p><strong>לא מוציאים את העגיל על דעת עצמכם</strong>, גם כשחושדים בזיהום. החור עלול להיסגר ולכלוא את הזיהום בפנים. רופא מחליט אם להוציא.</p>"


def warn(cat):
    ok = OK_SKIN if cat in ("skin", "cart") else OK_GEN if cat.startswith("gen") else OK_ORAL
    out = ["<h2>מה תקין, ומתי פונים לרופא</h2>", "<p><strong>תקין:</strong> %s</p>" % ok,
           "<p><strong>לא תקין:</strong> %s במצב כזה פונים לרופא בהקדם, ומעדכנים גם אותי.</p>" % BAD]
    if cat == "cart":
        out.append("<blockquote>בסחוס לא מחכים לראות אם זה יעבור. לסחוס אין אספקת דם משלו, וזיהום בו עלול להתקדם ולפגוע בצורת האוזן. אוזן חמה, נפוחה וכואבת בלחיצה צריכה רופא באותו יום.</blockquote>")
    if cat.startswith("oral"):
        out.append("<blockquote>נפיחות שמקשה לנשום או לבלוע היא מצב חירום. מתקשרים למד\"א 101.</blockquote>")
    if cat == "gen-f":
        out.append("<blockquote>דימום שלא נחלש, קושי במתן שתן או כאב חזק עם חום דורשים רפואה דחופה. בהיריון, או בחשד להיריון, מתייעצים עם רופאה לפני כל טיפול.</blockquote>")
    if cat == "gen-m":
        out.append("<blockquote>חדר מיון: דימום שלא נחלש, עצירת שתן, עורלה שלא חוזרת למקומה, או זקפה כואבת שנמשכת ארבע שעות ויותר.</blockquote>")
    out.append(KEEP)
    return "\n".join(out)


def md(s):
    s = html.escape(s, quote=False)
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)


def ul(items, extra=""):
    return "<ul>\n%s\n%s</ul>" % ("\n".join("<li>%s</li>" % md(x) for x in items), extra)


def parse(stem):
    arts = []
    path = ROOT / "content/aftercare" / (stem + ".txt")
    if not path.exists():
        return arts
    for chunk in path.read_text(encoding="utf-8").split("@@ ")[1:]:
        lines = [l.strip() for l in chunk.strip().splitlines() if l.strip()]
        f = [x.strip() for x in lines[0].split("|")]
        if len(f) != 7:
            raise SystemExit("שורת כותרת לא תקינה: " + lines[0])
        a = dict(zip(("key", "name", "cat", "heal", "jewel", "down", "focus"), f))
        a.update(intro=[], F=[], C=[], D=[], P=[], J=[], Q=[], A=[], R=[], group=stem)
        for l in lines[1:]:
            m = re.match(r"([FCDPJQAR]): (.+)", l)
            (a[m.group(1)] if m else a["intro"]).append(m.group(2) if m else l)
        if not all(a[k] for k in "intro F C D P J".split()) or len(a["Q"]) != len(a["A"]):
            raise SystemExit("חסר חלק במאמר " + a["key"])
        a["slug"] = "article-aftercare-%s.html" % a["key"]
        a["title"] = "הוראות טיפול: פירסינג %s" % a["name"]
        arts.append(a)
    return arts


def body(a, siblings):
    cat, n = a["cat"], md(a["name"])
    h = ["<p>%s</p>" % md(x) for x in a["intro"]]
    photo = "images/aftercare/%s.jpg" % a["key"]
    if (ROOT / photo).exists():
        h.insert(1, '<figure style="margin:1.5rem auto;max-width:26rem">\n'
                    '<img src="%s" width="640" height="640" loading="lazy" alt="פירסינג %s, עבודה של כוכבית בפרדו אינק ארט" style="width:100%%;height:auto;border-radius:1rem">\n'
                    '<figcaption class="text-sm" style="color:var(--muted);text-align:center;margin-top:.5rem">%s, מתוך העבודות שלי</figcaption>\n'
                    '</figure>' % (photo, html.escape(a["name"]), CAPTIONS.get(a["key"], "פירסינג " + n)))
    h.append("<table><tbody>%s</tbody></table>" % "".join(
        '<tr><th scope="row">%s</th><td>%s</td></tr>' % (k, md(a[v])) for k, v in
        (("זמן החלמה", "heal"), ("העגיל הראשון", "jewel"), ("מעבר לעגיל קצר", "down"), ("על מה שומרים במיוחד", "focus"))))
    h.append('<p class="text-sm" style="color:var(--muted)">הזמנים הם טווחים מקובלים. הגוף שלכם קובע את הקצב, ואת ההחלטות מקבלים בביקורת.</p>')
    h.append("<h2>הימים הראשונים</h2>")
    h += ["<p>%s</p>" % md(x) for x in a["F"]]
    h.append("<h2>הניקוי היומי</h2>\n" + CLEAN[cat])
    h.append("<h3>דגשים לניקוי כאן</h3>\n" + ul(a["C"]))
    h.append("<h2>שגרת היום־יום</h2>\n" + ul(a["D"], WATER + "\n"))
    if cat.startswith("gen"):
        h.append(SEX)
    h.append("<h2>מה יכול להשתבש דווקא כאן</h2>")
    h += ["<p>%s</p>" % md(x) for x in a["P"]]
    h.append(warn(cat))
    h.append("<h2>מתי מחליפים עגיל</h2>")
    h += ["<p>%s</p>" % md(x) for x in a["J"]]
    h.append("<h2>שאלה שחוזרת</h2>")
    for q, x in zip(a["Q"], a["A"]):
        h.append("<h3>%s</h3>\n<p>%s</p>" % (md(q), md(x)))
    h.append("<p>משהו לא נראה לכם? שלחו לי תמונה ברורה באור יום בוואטסאפ, וכתבו מתי נעשה הפירסינג. הביקורת אצלי חינם.</p>")
    links = []
    for r in a["R"]:
        u, t = [x.strip() for x in r.split("|")]
        if not (ROOT / u).exists():
            raise SystemExit("קישור שבור: " + u)
        links.append('<li><a href="%s">%s</a></li>' % (u, md(t)))
    links.append('<li><a href="%s">הוראות טיפול לכל סוגי הפירסינג</a></li>' % GENERAL)
    links.append('<li><a href="article-piercing-infection.html">פירסינג עם מוגלה או זיהום: איך מזהים</a></li>')
    h.append("<h2>לקריאה נוספת</h2>\n<ul>\n%s\n</ul>" % "\n".join(links))
    src = {"oral-in": ["appo", "ada", "nhs", "aafp"], "oral-out": ["appo", "app", "ada", "nhs", "aafp"]}.get(cat, ["app", "nhs", "aafp"])
    h.append('<h2>מקורות</h2>\n<ul class="refs">\n%s\n</ul>' % "\n".join(SRC[s] for s in src))
    h.append('<p class="text-sm" style="color:var(--muted)">המאמר הוא הדרכת טיפול ואינו תחליף לייעוץ רפואי.</p>')
    return "\n".join(h)


def swap(path, start, end, block, anchor, before=True):
    """מחליף בלוק מסומן, או מכניס אותו ליד העוגן בפעם הראשונה."""
    p = ROOT / path
    s = p.read_text(encoding="utf-8")
    new = start + "\n" + block + "\n" + end
    if start in s:
        s = s[:s.index(start)] + new + s[s.index(end) + len(end):]
    else:
        if s.count(anchor) != 1:
            raise SystemExit("עוגן לא יחיד ב-%s" % path)
        s = s.replace(anchor, new + "\n" + anchor if before else anchor + "\n" + new)
    p.write_text(s, encoding="utf-8")


def main():
    groups = [(label, parse(stem)) for stem, label in GROUPS]
    groups = [(label, g) for label, g in groups if g]
    every = [a for _, g in groups for a in g]
    for a in every:
        desc = "איך מטפלים בפירסינג %s: ניקוי יומי, שינה ושגרה, מה תקין, מה יכול להשתבש ומתי מחליפים עגיל." % a["name"]
        out = TEMPLATE.format(
            canonical=a["slug"], title=html.escape(a["title"]), meta=html.escape(desc),
            keywords="הוראות טיפול פירסינג %s, %s" % (html.escape(a["name"]), PIERCE_KW),
            eyebrow="פירסינג · הוראות טיפול", date_he=DATE, body=body(a, every), seo=PIERCE_SEO,
            cta="שאלה על ההחלמה? כתבו לי", gallery="piercing.html", gallery_he="גלריית פירסינג")
        if any(n in out for n in OLD_NUMBERS):
            raise SystemExit("מספר וואטסאפ ישן ב-" + a["slug"])
        (ROOT / a["slug"]).write_text(out, encoding="utf-8")

    # המאמר הכללי: רשימת הקישורים
    b = ['        <h2 id="by-type">הוראות טיפול לפי סוג הפירסינג</h2>',
         "        <p>לכל פירסינג יש נקודות רגישות משלו. בחרו את שלכם:</p>"]
    for label, g in groups:
        b.append("        <h3>%s</h3>\n        <ul>" % label)
        b += ['            <li><a href="%s">%s</a></li>' % (a["slug"], md(a["name"])) for a in g]
        b.append("        </ul>")
    swap(GENERAL, "<!-- AFTERCARE-START -->", "<!-- AFTERCARE-END -->", "\n".join(b), "        <h2>סימני זיהום — מתי לשים לב</h2>")

    # הקטגוריה בעמוד המאמרים
    cards = []
    for label, g in groups:
        for a in g:
            cards.append(
                '                <a href="%s" class="article-card">\n'
                '                    <span class="text-xs text-[var(--mauve-text)]">%s</span>\n'
                '                    <h3 class="text-xl font-bold accent-wine mb-2">%s</h3>\n'
                '                    <p class="text-[var(--muted)] leading-relaxed">במיוחד כאן: %s.</p>\n'
                '                    <span class="accent-wine font-semibold text-sm mt-3 inline-block">להוראות הטיפול &#8592;</span>\n'
                '                </a>' % (a["slug"], label, md(a["title"]), md(a["focus"])))
    # הכותרת לא מסתיימת ב"פירסינג": refresh_counts מחפש את המילה הזו לפני </h2>
    idx = """            <div role="button" tabindex="0" aria-expanded="false" aria-controls="cat-aftercare" onclick="toggleCat('cat-aftercare', this)" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();toggleCat('cat-aftercare', this);}" class="cat-header flex items-center gap-5 mb-4 cursor-pointer select-none">
                <div aria-hidden="true" class="w-28 h-28 md:w-40 md:h-40 rounded-2xl shadow-lg border border-[var(--mauve)]/25 shrink-0 flex items-center justify-center bg-white"><i class="fas fa-hand-holding-medical accent-wine text-4xl"></i></div>
                <div class="text-right flex-1">
                    <h2 class="text-2xl font-bold accent-wine">פירסינג: הוראות טיפול לפי סוג</h2>
                    <p class="text-[var(--muted)] text-sm mt-1">%d מאמרים, אחד לכל סוג · לחצו לפתיחה</p>
                </div>
                <i class="fas fa-chevron-down accent-wine text-xl transition-transform duration-300" data-chev></i>
            </div>
            <div id="cat-aftercare" class="hidden mb-8">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-right">
%s
            </div>
            </div>""" % (len(every), "\n".join(cards))
    # לפני כותרת קטגוריית הפירסינג: כך שתי הקטגוריות צמודות, והמונים של האחרות לא נפגעים
    anchor = re.search(r"            <div role=\"button\"[^\n]*toggleCat\('cat-piercing', this\)\"[^\n]*>", (ROOT / "articles.html").read_text(encoding="utf-8")).group(0)
    swap("articles.html", "<!-- AFTERCARE-CARDS-START -->", "<!-- AFTERCARE-CARDS-END -->", idx, anchor)
    p = ROOT / "articles.html"
    p.write_text(refresh_counts(p.read_text(encoding="utf-8")), encoding="utf-8")

    # קישור מכל מאמר קיים אל הוראות הטיפול שלו
    back = {}
    for a in every:
        for r in a["R"]:
            back.setdefault(r.split("|")[0].strip(), []).append(a)
    for path, arts in back.items():
        links = " · ".join('<a href="%s">%s</a>' % (a["slug"], md(a["name"])) for a in arts)
        swap(path, "<!-- AFTERCARE-LINK-START -->", "<!-- AFTERCARE-LINK-END -->",
             "        <p><strong>הוראות טיפול מפורטות אחרי החירור:</strong> %s</p>" % links, "    </main>")
    print("%d מאמרים, %d מאמרים קיימים קושרו, sitemap %d" % (len(every), len(back), build_sitemap.build()))


if __name__ == "__main__":
    main()
