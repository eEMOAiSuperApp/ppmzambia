from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "pdf"
OUT.mkdir(parents=True, exist_ok=True)
PDF_PATH = OUT / "ppm_3d_website_mockup_layout.pdf"
LOGO_PATH = ROOT / "ppmlogo.jpg"

W, H = landscape(A4)

BLUE = colors.HexColor("#005B96")
CYAN = colors.HexColor("#59C7E8")
NAVY = colors.HexColor("#06324A")
INK = colors.HexColor("#1B2A32")
MUTED = colors.HexColor("#6D7E86")
BG = colors.HexColor("#F4F8FA")
LINE = colors.HexColor("#D9E8EE")
WHITE = colors.white
PALE = colors.HexColor("#EAF7FB")
GREEN = colors.HexColor("#1F9D7A")
AMBER = colors.HexColor("#F4B84A")


def rr(c, x, y, w, h, r=8, fill=WHITE, stroke=LINE, sw=1):
    c.setStrokeColor(stroke)
    c.setFillColor(fill)
    c.setLineWidth(sw)
    c.roundRect(x, y, w, h, r, stroke=1, fill=1)


def txt(c, text, x, y, size=12, color=INK, font="Helvetica", leading=None):
    c.setFillColor(color)
    c.setFont(font, size)
    if "\n" not in text:
        c.drawString(x, y, text)
        return
    leading = leading or size * 1.35
    for i, line in enumerate(text.splitlines()):
        c.drawString(x, y - i * leading, line)


def center(c, text, x, y, size=12, color=INK, font="Helvetica-Bold"):
    c.setFillColor(color)
    c.setFont(font, size)
    c.drawCentredString(x, y, text)


def title(c, label, eyebrow=None):
    if eyebrow:
        txt(c, eyebrow.upper(), 42, H - 46, 8.5, CYAN, "Helvetica-Bold")
    txt(c, label, 42, H - 72, 23, NAVY, "Helvetica-Bold")


def footer(c, page):
    c.setStrokeColor(LINE)
    c.line(42, 28, W - 42, 28)
    txt(c, "PPM Zambia - 3D Animated Website Mockup", 42, 14, 8.5, MUTED)
    txt(c, f"{page:02d}", W - 58, 14, 8.5, MUTED)


def logo(c, x, y, size=44):
    if LOGO_PATH.exists():
        c.drawImage(ImageReader(str(LOGO_PATH)), x, y, size, size, preserveAspectRatio=True, mask="auto")


def nav(c, y):
    logo(c, 54, y - 10, 36)
    items = ["Home", "Products", "Industries", "Custom", "About", "Contact"]
    x = 190
    for item in items:
        txt(c, item, x, y + 6, 8.5, INK, "Helvetica-Bold")
        x += 66
    rr(c, W - 172, y - 1, 94, 24, 12, CYAN, CYAN, 0)
    center(c, "Request Quote", W - 125, y + 6, 8.5, NAVY)
    rr(c, W - 72, y - 1, 28, 24, 12, WHITE, LINE)
    center(c, "WA", W - 58, y + 6, 8, GREEN)


def bottle(c, x, y, h=155, color=PALE, outline=BLUE):
    w = h * 0.33
    neck_w = w * 0.38
    neck_h = h * 0.28
    shoulder_y = y + h - neck_h - 12
    c.setFillColor(color)
    c.setStrokeColor(outline)
    c.setLineWidth(1.6)
    p = c.beginPath()
    p.moveTo(x - neck_w / 2, y + h)
    p.lineTo(x + neck_w / 2, y + h)
    p.lineTo(x + neck_w / 2, shoulder_y + 18)
    p.curveTo(x + w / 2, shoulder_y, x + w / 2, shoulder_y, x + w / 2, shoulder_y - 24)
    p.lineTo(x + w / 2, y + 12)
    p.curveTo(x + w / 2, y, x - w / 2, y, x - w / 2, y + 12)
    p.lineTo(x - w / 2, shoulder_y - 24)
    p.curveTo(x - w / 2, shoulder_y, x - w / 2, shoulder_y, x - neck_w / 2, shoulder_y + 18)
    p.close()
    c.drawPath(p, stroke=1, fill=1)
    c.setStrokeColor(CYAN)
    for yy in [y + 28, y + 52, y + 76]:
        c.line(x - w / 2 + 6, yy, x + w / 2 - 6, yy)


def orbit_scene(c, x, y, w, h):
    rr(c, x, y, w, h, 12, colors.HexColor("#F8FCFD"), LINE)
    c.setFillColor(PALE)
    c.circle(x + w * 0.65, y + h * 0.60, h * 0.34, stroke=0, fill=1)
    c.setStrokeColor(CYAN)
    c.setLineWidth(1.2)
    c.ellipse(x + w * 0.18, y + h * 0.24, x + w * 0.90, y + h * 0.80, stroke=1, fill=0)
    bottle(c, x + w * 0.55, y + h * 0.20, h * 0.58)
    for i, (px, py, r) in enumerate([
        (.23, .66, 11), (.30, .75, 7), (.78, .68, 9), (.84, .42, 7),
        (.28, .34, 8), (.72, .27, 10), (.45, .82, 6), (.88, .58, 5)
    ]):
        c.setFillColor(CYAN if i % 2 else colors.HexColor("#BDEEF8"))
        c.setStrokeColor(BLUE)
        c.circle(x + w * px, y + h * py, r, stroke=1, fill=1)
    center(c, "3D product animation zone", x + w / 2, y + 18, 8, MUTED, "Helvetica")


def product_card(c, x, y, w, h, name):
    rr(c, x, y, w, h, 8, WHITE, LINE)
    bottle(c, x + w / 2, y + 45, h * 0.42, PALE, BLUE)
    txt(c, name, x + 14, y + h - 24, 10, NAVY, "Helvetica-Bold")
    txt(c, "PET / HDPE packaging", x + 14, y + h - 41, 8, MUTED)
    if w < 112:
        rr(c, x + 16, y + 12, w - 32, 20, 10, GREEN, GREEN, 0)
        center(c, "Enquire", x + w / 2, y + 18, 7.5, WHITE)
    else:
        rr(c, x + 14, y + 12, 64, 20, 10, PALE, CYAN, 1)
        center(c, "View", x + 46, y + 18, 7.5, BLUE)
        rr(c, x + w - 50, y + 12, 36, 20, 10, GREEN, GREEN, 0)
        center(c, "WA", x + w - 32, y + 18, 7.5, WHITE)


def page_cover(c):
    c.setFillColor(BG)
    c.rect(0, 0, W, H, stroke=0, fill=1)
    c.setFillColor(colors.HexColor("#D9F4FB"))
    c.circle(W - 90, H - 70, 180, stroke=0, fill=1)
    logo(c, 54, H - 150, 110)
    txt(c, "PPM ZAMBIA", 54, H - 192, 34, NAVY, "Helvetica-Bold")
    txt(c, "3D Animated Website Mockup Layout", 54, H - 222, 19, BLUE, "Helvetica-Bold")
    txt(c, "Visual reference PDF for redesign planning,\npage structure, and development direction.", 54, H - 252, 12, MUTED, "Helvetica", 17)
    orbit_scene(c, W - 390, 88, 310, 300)
    rr(c, 54, 92, 250, 58, 12, WHITE, LINE)
    txt(c, "Design theme", 74, 126, 10, NAVY, "Helvetica-Bold")
    txt(c, "Clean industrial, cyan-blue brand, animated PET packaging, fast enquiry flow.", 74, 108, 9, MUTED)
    footer(c, 1)


def page_system(c):
    title(c, "Design System", "Foundation")
    colors_list = [("Deep Blue", BLUE), ("PPM Cyan", CYAN), ("Dark Navy", NAVY), ("Industrial Gray", BG), ("Trust Green", GREEN), ("Quote Amber", AMBER)]
    x = 48
    for name, col in colors_list:
        rr(c, x, H - 155, 92, 70, 8, col, col, 0)
        txt(c, name, x, H - 175, 8.5, INK, "Helvetica-Bold")
        x += 122
    rr(c, 48, 155, 300, 230, 12, WHITE, LINE)
    txt(c, "Typography", 70, 350, 16, NAVY, "Helvetica-Bold")
    txt(c, "Headings: Sora / Poppins / Montserrat\nBody: Inter / Open Sans\nButtons: Medium weight, high contrast", 70, 320, 11, MUTED)
    rr(c, 390, 155, 360, 230, 12, WHITE, LINE)
    txt(c, "Reusable UI Components", 412, 350, 16, NAVY, "Helvetica-Bold")
    for i, label in enumerate(["Sticky header", "Product category chips", "3D model viewer", "Quote form", "WhatsApp CTA", "Specification table"]):
        rr(c, 412 + (i % 2) * 155, 306 - (i // 2) * 50, 130, 30, 15, PALE if i % 2 else WHITE, LINE)
        center(c, label, 477 + (i % 2) * 155, 316 - (i // 2) * 50, 8.5, BLUE)
    footer(c, 2)


def page_home(c):
    title(c, "Home Page", "Desktop layout")
    rr(c, 42, 62, W - 84, H - 150, 14, WHITE, LINE)
    nav(c, H - 128)
    txt(c, "We Package\nYour Business", 78, H - 205, 30, NAVY, "Helvetica-Bold", 34)
    txt(c, "PET bottles, jars, preforms, caps, buckets and plastic packaging\nsolutions manufactured in Zambia.", 80, H - 290, 10, MUTED, "Helvetica", 14)
    rr(c, 80, H - 335, 106, 32, 16, CYAN, CYAN, 0)
    center(c, "Request Quote", 133, H - 324, 9, NAVY)
    rr(c, 198, H - 335, 108, 32, 16, WHITE, LINE)
    center(c, "Explore Products", 252, H - 324, 9, BLUE)
    orbit_scene(c, W - 394, H - 385, 315, 235)
    for i, label in enumerate(["Bottles", "Jars", "Preforms", "Caps", "Buckets", "HDPE"]):
        product_card(c, 70 + i * 116, 98, 96, 112, label)
    txt(c, "Below hero: featured interactive product selector, industries, process animation, about preview, quote CTA.", 70, 75, 8.5, MUTED)
    footer(c, 3)


def page_mobile(c):
    title(c, "Home Page", "Mobile layout")
    phone_x, phone_y, phone_w, phone_h = 110, 58, 225, 440
    rr(c, phone_x, phone_y, phone_w, phone_h, 22, WHITE, LINE, 1.4)
    logo(c, phone_x + 18, phone_y + phone_h - 48, 30)
    txt(c, "Menu", phone_x + phone_w - 58, phone_y + phone_h - 34, 8, BLUE, "Helvetica-Bold")
    txt(c, "We Package\nYour Business", phone_x + 22, phone_y + phone_h - 105, 19, NAVY, "Helvetica-Bold", 22)
    orbit_scene(c, phone_x + 18, phone_y + 180, phone_w - 36, 145)
    rr(c, phone_x + 22, phone_y + 145, 86, 25, 12, CYAN, CYAN, 0)
    center(c, "Quote", phone_x + 65, phone_y + 153, 8, NAVY)
    rr(c, phone_x + 114, phone_y + 145, 86, 25, 12, WHITE, LINE)
    center(c, "Products", phone_x + 157, phone_y + 153, 8, BLUE)
    for i, label in enumerate(["Bottles", "Jars", "Caps"]):
        product_card(c, phone_x + 18 + i * 67, phone_y + 36, 60, 88, label)
    rr(c, 420, 260, 300, 130, 12, WHITE, LINE)
    txt(c, "Mobile Principles", 445, 355, 16, NAVY, "Helvetica-Bold")
    txt(c, "Use image fallbacks for heavy 3D.\nKeep quote and WhatsApp always reachable.\nTurn filters into bottom-sheet drawers.\nAvoid text over dense animation.", 445, 325, 10.5, MUTED)
    footer(c, 4)


def page_products(c):
    title(c, "Products Catalog", "Shop-like browsing")
    rr(c, 52, 84, 145, 355, 12, WHITE, LINE)
    txt(c, "Filters", 74, 407, 14, NAVY, "Helvetica-Bold")
    for i, f in enumerate(["Search", "Category", "Capacity", "Material", "Color", "Industry"]):
        rr(c, 74, 365 - i * 45, 100, 28, 6, BG, LINE)
        txt(c, f, 86, 374 - i * 45, 8.5, MUTED)
    txt(c, "Products", 225, 407, 20, NAVY, "Helvetica-Bold")
    for row in range(2):
        for col in range(3):
            product_card(c, 225 + col * 165, 250 - row * 140, 140, 120, ["500ml Bottle", "Honey Jar", "Preform", "Bucket", "Cap Closure", "HDPE Bottle"][row * 3 + col])
    footer(c, 5)


def page_detail(c):
    title(c, "Product Detail", "Inspection and enquiry")
    rr(c, 58, 100, 330, 300, 12, WHITE, LINE)
    orbit_scene(c, 82, 132, 282, 230)
    rr(c, 430, 100, 320, 300, 12, WHITE, LINE)
    txt(c, "500ml PET Water Bottle", 458, 360, 21, NAVY, "Helvetica-Bold")
    txt(c, "Clear PET bottle suitable for water, juice and beverage packaging.", 458, 330, 10, MUTED)
    specs = [("Material", "PET"), ("Capacity", "500ml"), ("Color", "Clear / tint"), ("Closure", "Matching cap"), ("Use", "Water, juice, beverages")]
    for i, (k, v) in enumerate(specs):
        y = 288 - i * 32
        c.setStrokeColor(LINE)
        c.line(458, y, 720, y)
        txt(c, k, 458, y + 10, 8.5, MUTED)
        txt(c, v, 570, y + 10, 9.5, INK, "Helvetica-Bold")
    rr(c, 458, 112, 122, 32, 16, CYAN, CYAN, 0)
    center(c, "Request Quote", 519, 123, 9, NAVY)
    rr(c, 594, 112, 92, 32, 16, GREEN, GREEN, 0)
    center(c, "WhatsApp", 640, 123, 9, WHITE)
    footer(c, 6)


def page_industries(c):
    title(c, "Industries Page", "Recommendation layout")
    labels = [
        ("Water & Beverages", "PET bottles, caps, preforms"),
        ("Honey & Food", "Jars, honey bottles, closures"),
        ("Detergents", "HDPE bottles, trigger options"),
        ("Cosmetics", "Small bottles, jars, caps"),
        ("Pharmaceuticals", "Clean PET and HDPE packaging"),
        ("Paint & Chemicals", "Buckets and durable containers"),
    ]
    for i, (a, b) in enumerate(labels):
        x = 58 + (i % 3) * 240
        y = 298 - (i // 3) * 155
        rr(c, x, y, 205, 118, 10, WHITE, LINE)
        bottle(c, x + 38, y + 28, 70)
        txt(c, a, x + 82, y + 82, 12, NAVY, "Helvetica-Bold")
        txt(c, b, x + 82, y + 60, 8.5, MUTED)
        rr(c, x + 82, y + 24, 84, 22, 11, PALE, CYAN)
        center(c, "View products", x + 124, y + 31, 7.5, BLUE)
    footer(c, 7)


def page_custom(c):
    title(c, "Custom Packaging", "Configurator concept")
    rr(c, 58, 90, 300, 325, 12, WHITE, LINE)
    txt(c, "3D Configurator", 84, 382, 18, NAVY, "Helvetica-Bold")
    orbit_scene(c, 88, 150, 240, 190)
    rr(c, 400, 90, 330, 325, 12, WHITE, LINE)
    txt(c, "Choose Options", 426, 382, 18, NAVY, "Helvetica-Bold")
    for i, label in enumerate(["Shape", "Size", "Color", "Closure", "Label Area"]):
        txt(c, label, 430, 340 - i * 50, 9, MUTED, "Helvetica-Bold")
        rr(c, 500, 330 - i * 50, 170, 28, 6, BG, LINE)
        txt(c, "Select " + label.lower(), 515, 339 - i * 50, 8.5, MUTED)
    rr(c, 430, 105, 130, 34, 17, CYAN, CYAN, 0)
    center(c, "Request Custom Quote", 495, 117, 8.5, NAVY)
    footer(c, 8)


def page_about(c):
    title(c, "About Page", "Trust and capability")
    rr(c, 52, 245, 300, 170, 12, WHITE, LINE)
    logo(c, 76, 302, 84)
    txt(c, "Established Packaging\nManufacturer in Zambia", 178, 360, 19, NAVY, "Helvetica-Bold", 23)
    txt(c, "Founded in 2000, PPM manufactures plastic packaging for businesses across Zambia.", 178, 305, 10, MUTED)
    for i, stat in enumerate([("20+", "Years"), ("Local", "Manufacturing"), ("Wide", "Range"), ("Custom", "Support")]):
        rr(c, 392 + i * 88, 308, 72, 82, 10, PALE if i % 2 else WHITE, LINE)
        center(c, stat[0], 428 + i * 88, 358, 14, BLUE)
        center(c, stat[1], 428 + i * 88, 334, 7.5, MUTED, "Helvetica")
    rr(c, 52, 100, 688, 105, 12, WHITE, LINE)
    txt(c, "Manufacturing Capabilities", 76, 170, 15, NAVY, "Helvetica-Bold")
    for i, cap in enumerate(["PET preforms", "Blow-moulded bottles", "Caps and closures", "Buckets", "HDPE containers"]):
        rr(c, 76 + i * 126, 122, 105, 28, 14, BG, LINE)
        center(c, cap, 128 + i * 126, 131, 7.5, BLUE)
    footer(c, 9)


def page_contact(c):
    title(c, "Contact and Quote", "Lead capture")
    rr(c, 56, 88, 345, 332, 12, WHITE, LINE)
    txt(c, "Request a Quote", 84, 385, 20, NAVY, "Helvetica-Bold")
    fields = [
        ("Name", 342, 28),
        ("Company", 304, 28),
        ("Phone / WhatsApp", 266, 28),
        ("Product Type", 228, 28),
        ("Quantity", 190, 28),
        ("Message", 118, 60),
    ]
    for field, y, h in fields:
        rr(c, 84, y, 260, h, 6, BG, LINE)
        txt(c, field, 98, y + h - 18, 8.5, MUTED)
    rr(c, 84, 96, 124, 28, 14, CYAN, CYAN, 0)
    center(c, "Submit Request", 146, 105, 9, NAVY)
    rr(c, 440, 88, 300, 332, 12, WHITE, LINE)
    txt(c, "Direct Contact", 466, 385, 20, NAVY, "Helvetica-Bold")
    txt(c, "Phone\nWhatsApp\nEmail\nAddress\nOpening Hours", 466, 330, 10, MUTED, "Helvetica-Bold", 34)
    rr(c, 466, 112, 220, 112, 10, BG, LINE)
    center(c, "Map / Location Embed", 576, 162, 11, MUTED)
    footer(c, 10)


def page_faq_404(c):
    title(c, "FAQ and 404", "Support pages")
    rr(c, 54, 92, 330, 320, 12, WHITE, LINE)
    txt(c, "FAQ", 82, 378, 20, NAVY, "Helvetica-Bold")
    for i, q in enumerate(["What products does PPM manufacture?", "Can I order custom sizes?", "What colors are available?", "How do I request a quote?", "Where is PPM located?"]):
        rr(c, 82, 338 - i * 48, 250, 30, 6, BG, LINE)
        txt(c, q, 96, 348 - i * 48, 8.5, INK)
    rr(c, 430, 92, 310, 320, 12, WHITE, LINE)
    bottle(c, 585, 245, 110)
    center(c, "Page Not Found", 585, 220, 21, NAVY)
    center(c, "The link may have moved. Keep users flowing to products or contact.", 585, 194, 8.5, MUTED, "Helvetica")
    rr(c, 500, 150, 70, 28, 14, CYAN, CYAN, 0)
    center(c, "Home", 535, 159, 8, NAVY)
    rr(c, 584, 150, 80, 28, 14, WHITE, LINE)
    center(c, "Products", 624, 159, 8, BLUE)
    footer(c, 11)


def page_roadmap(c):
    title(c, "Build Roadmap", "Next progress")
    steps = [
        ("1", "Homepage prototype", "Hero, 3D scene, category band, quote CTA"),
        ("2", "Catalog structure", "Products, filters, product detail templates"),
        ("3", "3D assets", "Bottle, jar, preform, cap and bucket GLB models"),
        ("4", "Lead flow", "Forms, WhatsApp links, enquiry tracking"),
        ("5", "Performance", "Mobile fallbacks, lazy loading, SEO"),
    ]
    for i, (n, h, body) in enumerate(steps):
        y = H - 138 - i * 70
        c.setFillColor(CYAN)
        c.circle(70, y + 8, 16, stroke=0, fill=1)
        center(c, n, 70, y + 3, 10, NAVY)
        txt(c, h, 105, y + 18, 14, NAVY, "Helvetica-Bold")
        txt(c, body, 105, y - 2, 9.5, MUTED)
        if i < len(steps) - 1:
            c.setStrokeColor(LINE)
            c.line(70, y - 10, 70, y - 44)
    rr(c, 485, 125, 250, 230, 12, PALE, CYAN)
    txt(c, "First Deliverable", 515, 315, 17, NAVY, "Helvetica-Bold")
    txt(c, "Build Home + Products + Contact first.\nThis proves the visual system, 3D direction,\nand the quote flow before expanding all pages.", 515, 278, 10.5, INK)
    footer(c, 12)


def build():
    c = canvas.Canvas(str(PDF_PATH), pagesize=landscape(A4))
    pages = [
        page_cover,
        page_system,
        page_home,
        page_mobile,
        page_products,
        page_detail,
        page_industries,
        page_custom,
        page_about,
        page_contact,
        page_faq_404,
        page_roadmap,
    ]
    for page in pages:
        page(c)
        c.showPage()
    c.save()
    print(PDF_PATH)


if __name__ == "__main__":
    build()
