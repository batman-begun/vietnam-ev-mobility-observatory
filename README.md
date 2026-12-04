# Vietnam EV Mobility Observatory

Issue 01, December 2026. An open, public-source commercial assessment of electric two-wheelers for ride-hailing and instant delivery in Vietnam. Research by Tâm Lê Minh.

[Interactive report and downloads](https://vietnam-ev-mobility-observatory.batmanbegun.chatgpt.site)

## Reproduce

Use Node.js 20+ and run `npm ci` followed by `npm run build`. Serve `dist/` over HTTP. The build validates research outputs and copies the pinned Three.js modules and license locally. Open the map at `/` and the full interactive report at `/report.html`. Both support `?lang=vi|en|zh`. The optional PDF step requires Python 3 with ReportLab and DejaVu fonts. Run `python pdf.py` after the Node build. Existing PDFs are also available on the public site.

| File | Contents |
|---|---|
| sources.json | Public source IDs, titles and canonical URLs |
| evidence.json | Observations, chronology, product configurations and company watchlist |
| geography.csv | Province-level crosswalk under Resolution 202/2025/QH15. Huế uses its province-level name immediately before reorganisation. This does not convert district, ward or catchment data. |
| copy.json | Release content and UI translations. All language editions use the same model. |
| dist/model.js | Quarterly reference-fleet scenarios, vehicle-month model, pilot cash flow and Selex tariff |
| dist/quarterly.csv | 180 records across three areas, three scenarios and 20 quarters |
| dist/pnl.csv | 60 records across three illustrative commercial scenarios |
| dist/evidence.csv | Source-linked observations and attached definitions |
| dist/events.csv | Dated market and policy events and their status |
| dist/vehicle-catalog.csv | Vehicle configurations, price basis and public references |

## Diorama

The fictional city is a spatial directory for five sections of the research. Its buildings, roads, station, depot, vegetation and waterfront are generated from a seeded layout in `dist/world.js`. `dist/map-camera.js` handles the orthographic camera, gestures and WebGL rendering. `dist/map.js` contains localized wayfinding. Canvas rendering retains the same camera and world coordinates on devices without WebGL2. The 3D street arrangement does not encode real geographic or fleet data.

Touch: drag to orbit, or pinch and move two fingers to zoom and pan. Mouse: drag, scroll, or Shift+drag to pan. Keyboard: focus the canvas and use arrows, Shift+arrows, plus/minus and Home. District shortcuts and the full report use native controls.

## Evidence and methodology

All factual inputs are publicly documented. The project does not use private Grab, ShopeeFood or other corporate operating reports. Public partnership announcements show what was announced. Estimates of active vehicles, driver deduplication, local coverage and conversion may require separate measurement. Prices are shown for the identified trim and offer. Nominal ranges retain their original test basis; fleet routes require loaded validation. Market sales, OEM deliveries and in-service stock have different units and scopes.

The baseline dates are 14 August 2023 for GSM's first operating 2W and 4W combination, and 1 July 2025 for operation under the reorganised province boundaries. Earlier policy and market events remain visible. Crosswalk additive quantities only when the population, unit and period are aligned. Never sum shares, averages, duplicate drivers or service areas across former jurisdictions.

The Q1 2027–Q4 2031 model assumes a constant 10,000 reference vehicles. Each quarter a fraction of the fleet retires uniformly. The electric replacement share is the smaller of an assumed infrastructure cap and organic choice plus the policy adjustment. Policy inputs are bounded scenario parameters informed by published stages; they are not estimated causal coefficients. Shifting the timing or size of the policy term is a scenario sensitivity, not a legal prediction. The results have not been validated against measured commercial fleet stock.

The quarterly pilot schedule does not model a financing draw. Charge an imputed funding cost against the average depreciable asset basis; track this consistently in cashflow for capital planning. There are separate rows for initial purchases, replacement at 36 months, disposal proceeds and working capital additions. Continuing cohorts retain their working capital. No terminal sale proceeds are included at 2031. Economic pre-tax income is before country-specific tax and recoverable VAT adjustments.

For future issues, update dated price and policy records, reconcile old and new boundaries, rerun the reference checks and record any changed denominators. Derived values inherit uncertainty from their inputs. No probabilities are assigned to scenario bounds.

## Reuse

Research and tools are free to read and use. Third-party linked materials retain their original terms. The repository includes derived observations and attribution, not copies of third-party reports.
