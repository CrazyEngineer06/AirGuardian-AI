"""
Renders an evidence report as a paginated PDF.

Built server-side rather than in the browser: these reports are meant for
regulatory submission, so they need real pagination and a consistent result
regardless of the operator's print dialogue. It also keeps a ~350 KB PDF
library out of the frontend bundle.
"""
from __future__ import annotations

from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.services.clock import city_now
from app.services.data_loader import record_provenance, get_location

INK = colors.HexColor("#0F172A")
MUTED = colors.HexColor("#64748B")
ACCENT = colors.HexColor("#0E7490")
RULE = colors.HexColor("#CBD5E1")
PANEL = colors.HexColor("#F1F5F9")

# CPCB band colours, matching the dashboard.
BAND_COLOURS = [
    (50, colors.HexColor("#22C55E")),
    (100, colors.HexColor("#EAB308")),
    (200, colors.HexColor("#F97316")),
    (300, colors.HexColor("#EF4444")),
    (10_000, colors.HexColor("#8B5CF6")),
]


def _band_colour(aqi: int) -> colors.Color:
    for threshold, colour in BAND_COLOURS:
        if aqi <= threshold:
            return colour
    return BAND_COLOURS[-1][1]


def _styles() -> dict[str, ParagraphStyle]:
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "title", parent=base["Title"], fontName="Helvetica-Bold",
            fontSize=22, leading=26, textColor=INK, alignment=TA_LEFT, spaceAfter=2,
        ),
        "eyebrow": ParagraphStyle(
            "eyebrow", parent=base["Normal"], fontName="Helvetica-Bold",
            fontSize=8, leading=11, textColor=ACCENT, spaceAfter=4,
        ),
        "lede": ParagraphStyle(
            "lede", parent=base["Normal"], fontName="Helvetica",
            fontSize=11, leading=16, textColor=INK, spaceAfter=2,
        ),
        "h2": ParagraphStyle(
            "h2", parent=base["Heading2"], fontName="Helvetica-Bold",
            fontSize=12.5, leading=16, textColor=INK, spaceBefore=14, spaceAfter=6,
        ),
        "body": ParagraphStyle(
            "body", parent=base["Normal"], fontName="Helvetica",
            fontSize=9.8, leading=14.5, textColor=INK,
        ),
        "muted": ParagraphStyle(
            "muted", parent=base["Normal"], fontName="Helvetica",
            fontSize=8.2, leading=12, textColor=MUTED,
        ),
        "cell_label": ParagraphStyle(
            "cell_label", parent=base["Normal"], fontName="Helvetica-Bold",
            fontSize=7.2, leading=9, textColor=MUTED,
        ),
        "cell_value": ParagraphStyle(
            "cell_value", parent=base["Normal"], fontName="Helvetica-Bold",
            fontSize=14, leading=17, textColor=INK,
        ),
    }


def _metric_table(report: dict, s: dict) -> Table:
    current, forecast = int(report["current_aqi"]), int(report["forecast_aqi"])
    cells = [
        ("CURRENT AQI", str(current), _band_colour(current)),
        ("FORECAST PEAK", str(forecast), _band_colour(forecast)),
        ("RISK LEVEL", report["risk_level"], None),
        ("CONFIDENCE", f"{round(report['confidence'] * 100)}%", None),
    ]
    header = [Paragraph(label, s["cell_label"]) for label, _, _ in cells]
    values = [
        # hexval() yields '0xrrggbb'; reportlab's markup wants '#rrggbb'.
        Paragraph(f'<font color="#{colour.hexval()[2:]}">{value}</font>' if colour else value, s["cell_value"])
        for _, value, colour in cells
    ]
    table = Table([header, values], colWidths=[41 * mm] * 4)
    table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), PANEL),
            ("BOX", (0, 0), (-1, -1), 0.5, RULE),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.white),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, 0), 8),
            ("BOTTOMPADDING", (0, -1), (-1, -1), 8),
        ])
    )
    return table


def _callout(heading: str, lines: list[str], s: dict, tint: colors.Color) -> Table:
    flow = [Paragraph(f"<b>{heading}</b>", s["body"])]
    for line in lines:
        flow.append(Spacer(1, 3))
        flow.append(Paragraph(line, s["body"]))
    table = Table([[flow]], colWidths=[166 * mm])
    table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), tint),
            ("BOX", (0, 0), (-1, -1), 0.5, RULE),
            ("LEFTPADDING", (0, 0), (-1, -1), 10),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ("TOPPADDING", (0, 0), (-1, -1), 9),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
        ])
    )
    return table


def _decorate_page(canvas, doc, ward: str, generated: str) -> None:
    canvas.saveState()
    width, height = A4

    canvas.setFillColor(ACCENT)
    canvas.rect(0, height - 6 * mm, width, 6 * mm, stroke=0, fill=1)

    canvas.setFont("Helvetica-Bold", 8)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, height - 13 * mm, "AIRGUARDIAN AI · EVIDENCE REPORT")
    canvas.drawRightString(width - 18 * mm, height - 13 * mm, ward.upper())

    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.5)
    canvas.line(18 * mm, 15 * mm, width - 18 * mm, 15 * mm)
    canvas.setFont("Helvetica", 7.5)
    canvas.drawString(18 * mm, 10.5 * mm, f"Generated {generated} IST")
    canvas.drawRightString(width - 18 * mm, 10.5 * mm, f"Page {canvas.getPageNumber()}")
    canvas.restoreState()


def build_report_pdf(report: dict, grid_id: str) -> bytes:
    s = _styles()
    generated = city_now().strftime("%d %b %Y, %H:%M")
    buffer = BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=22 * mm,
        bottomMargin=20 * mm,
        title=f"AirGuardian AI Evidence Report — {report['ward']}",
        author="AirGuardian AI",
        subject=f"Air quality evidence report for {report['ward']}, Delhi",
    )

    story: list = [
        Paragraph("EVIDENCE REPORT", s["eyebrow"]),
        Paragraph(report["ward"], s["title"]),
        Spacer(1, 4),
        Paragraph(report["issue"], s["lede"]),
        Spacer(1, 12),
        _metric_table(report, s),
        Paragraph("Likely source", s["h2"]),
        Paragraph(
            f"<b>{report['likely_source']}</b> — {round(report['confidence'] * 100)}% confidence",
            s["body"],
        ),
        Spacer(1, 6),
    ]

    if report["evidence_bullets"]:
        story.append(
            ListFlowable(
                [ListItem(Paragraph(item, s["body"]), leftIndent=12) for item in report["evidence_bullets"]],
                bulletType="bullet",
                bulletColor=ACCENT,
                bulletFontSize=7,
                leftIndent=12,
            )
        )

    story += [
        Spacer(1, 4),
        KeepTogether([
            Paragraph("Recommended action", s["h2"]),
            _callout(
                report["recommended_action"],
                [
                    f"Expected impact: <b>{report['expected_impact']} AQI points</b>",
                    f"Best time window: {report['best_time_window']}",
                ],
                s,
                colors.HexColor("#EFF6FF"),
            ),
        ]),
        KeepTogether([
            Paragraph("Citizen advisory", s["h2"]),
            _callout("Public health message", [report["citizen_advisory"]], s, colors.HexColor("#ECFEFF")),
        ]),
    ]

    # Provenance is part of the evidence: a regulator has to be able to see
    # which figures were measured and which are static reference values.
    # It flows rather than starting a forced new page — these reports usually
    # fit on one sheet, and a hard break left both pages half empty.
    provenance = record_provenance(get_location(grid_id))
    rows = [
        ["Input", "Source"],
        ["Pollutants (PM2.5, PM10, NO2, SO2, CO, O3, AQI)", provenance["pollutants"]],
        ["Road congestion", provenance["road_density"]],
        ["Construction activity", provenance["construction_score"]],
        ["Industrial land use", provenance["industrial_score"]],
        ["Fire detections", provenance["fire_count"]],
        ["Population vulnerability", provenance["population_risk_score"]],
    ]
    prov_table = Table(
        [[Paragraph(c, s["body"] if i else s["cell_label"]) for c in row] for i, row in enumerate(rows)],
        colWidths=[76 * mm, 90 * mm],
        repeatRows=1,
    )
    prov_table.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), PANEL),
            ("BOX", (0, 0), (-1, -1), 0.5, RULE),
            ("INNERGRID", (0, 0), (-1, -1), 0.4, RULE),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ])
    )
    # Heading stays with its intro; the table itself may split across pages and
    # repeats its header row when it does.
    story.append(
        KeepTogether([
            Paragraph("Data provenance", s["h2"]),
            Paragraph(
                "Each input below is listed with the source it was actually read from at the time "
                "this report was generated.",
                s["body"],
            ),
            Spacer(1, 8),
        ])
    )
    story.append(prov_table)
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE))
    story.append(Spacer(1, 6))
    story.append(Paragraph(provenance["spatial_resolution"], s["muted"]))
    story.append(Spacer(1, 4))
    story.append(Paragraph(provenance["notes"], s["muted"]))

    def page(canvas, doc_):
        _decorate_page(canvas, doc_, report["ward"], generated)

    doc.build(story, onFirstPage=page, onLaterPages=page)
    return buffer.getvalue()
