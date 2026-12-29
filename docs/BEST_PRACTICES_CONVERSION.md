# Best Practices for Maximum Conversion on X Ads (sorted by marginality)

Sorted from highest-margin / highest-intent categories to broader awareness. Data from open market benchmarks 2026.

## High Marginality (SaaS, Fintech, B2B, High-AOV Ecom)
- **Objective**: WEBSITE_CLICKS with goal=WEBSITE_CONVERSIONS (or SITE_VISITS first if pixel data <30 events/week).
- **Tracking**: X Pixel + Conversion API mandatory. Align event (Purchase, Lead, Subscribe) to business goal. Avoid redirects that strip twclid.
- **Bidding**: Autobid + Pay by Impressions (recommended by X for conversion optimization).
- **Creative**: Short video (6–15s) with captions, website card, strong CTA matching landing page. 3–5 variants. Test urgency only if real.
- **Targeting**: Follower lookalikes of competitors, keywords, website visitors/lookalikes. Exclude low-intent.
- **Benchmarks**: CPC $1.50–4, CPM $9–19, CPA varies with AOV. ROAS target 3–8x.
- **Budget start**: $50–100/day per ad group for learning. Scale 20–30% after 3–4 days of stable CPA.

## Medium Marginality (Consumer Ecom, Apps, Media)
- **Objective**: WEBSITE_CLICKS (LINK_CLICKS or SITE_VISITS) or APP_INSTALLS.
- **Tracking**: Pixel for site visits / purchases. Remarketing audiences.
- **Creative**: Image/video with clear product benefit. Carousel for features.
- **Benchmarks**: CPC $0.30–1.50, CPM $5–13. CTR 0.75–2.5% optimal.
- **Budget**: $20–50/day test.

## Lower Marginality / Awareness (Reach, Video Views, Engagements)
- **Objective**: REACH (CPM), VIDEO_VIEWS, ENGAGEMENTS.
- **Use case**: Top-of-funnel for later conversion retargeting. Not primary for direct ROAS.
- **Benchmarks**: CPM $5–8, video views ~$0.01–0.06.
- **Creative**: Native-feeling, conversation-aligned. Brand in first 3s of video.

## General Rules Across Categories
1. Start with Traffic if pixel has no data; graduate to Conversions.
2. Minimum 6-week flight for conversion stabilization where possible.
3. Always draft PAUSED via MCP; review then activate.
4. Refresh creative before frequency >3.
5. Pair paid with organic / community (e.g. CMC collab).
6. Buffer 25% on top-up to avoid mid-flight failures.
7. Collect open-market benchmarks continuously to refine ROI calculator.

## MCP Configuration Tips
- create_line_item: set objective, goal, placements (e.g. ALL_ON_TWITTER), bid_strategy=AUTO, primary_web_event_tag for conversions.
- Use list_line_item_placements to validate combinations.
