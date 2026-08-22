# Polar Expedition Logistics — Design Direction

## Three Directional Studies

### 1. Field Cartography
**Very Brief Intro:** An editorial operations interface where a route line becomes the organizing spine. It feels composed for a base commander: calm, legible, rugged, and unmistakably polar.

**Probability:** 0.037

### 2. Ice Archive
**Very Brief Intro:** A pale, archival research folio built from specimen labels, photographic margins, and paper-like layers. The feeling is contemplative and credible rather than software-forward.

**Probability:** 0.081

### 3. Signal at Midnight
**Very Brief Intro:** A high-contrast night operations surface inspired by satellite telemetry and emergency consoles. It uses sparse light, vivid alerts, and energetic data traces.

**Probability:** 0.012

---

## Chosen Direction: Field Cartography

### Design Movement
**Field Cartography** combines contemporary expedition field guides with Swiss information design and scientific chart annotation. It treats the platform as a living operating picture instead of a conventional SaaS dashboard.

### Core Principles
1. **Operational calm:** Critical conditions are easy to identify at a glance; visual urgency is reserved for genuine exceptions.
2. **Narrative movement:** The page is navigated like a route—from mission overview, to live operating picture, to capability, to delivery plan.
3. **Tactile evidence:** Thin rule lines, coordinate labels, depth markers, and measured spacing make the experience feel field-tested rather than decorative.
4. **Purposeful asymmetry:** Large imagery and information panels offset one another along an implied longitude line instead of sitting in identical centered cards.

### Color Philosophy
The base palette is a deep ink navy that evokes polar night without turning cyberpunk. Glacial blue creates navigational depth, bone white provides a calm reading surface, and a precise rescue orange is reserved for safety action and key status markers. The orange is an operational signal, never a casual decorative color.

### Layout Paradigm
The desktop experience uses a **longitudinal route spine** running down the left side. Section labels, vertical distance markers, and an intermittent dashed route line anchor scrolling. Primary content alternates between wide narrative fields and attached operational panels, resembling a field map with observations pinned along a traverse.

### Signature Elements
1. A fine **meridian line** with waypoint dots and coordinate callouts that connects every major section.
2. **Contour-line topography** in subdued blue-grey, used as background texture and in panel headers.
3. **Field tags**—small monospace labels with dates, status codes, and bearings—used to frame actionable information.

### Interaction Philosophy
Interactions should feel like inspecting a prepared field log. Users can switch the command-dashboard scenario, select each module card, and scrub the program roadmap. Every interaction should reveal relevant operational context immediately, without a maze of modal windows or decorative effects.

### Animation
Route dashes and background contours drift subtly at rest only where motion preferences permit. Dashboard scenario transitions use short opacity and transform changes (180–260ms) with a deliberate, weighted easing. Cards lift by only a few pixels on hover, while route milestones illuminate when selected. Emergency cues use a restrained pulse rather than flashing.

### Typography System
**DM Sans** supplies practical, highly legible interface copy and numerals. **Fraunces** supplies expressive, weathered display headings with its softer, expedition-journal character. **IBM Plex Mono** supports location codes, status labels, and compact data annotations. Headings use Fraunces at large scales, body copy uses DM Sans, and all field tags are in compact Plex Mono with tracked capitals.

### Brand Essence
**Polar Expedition Logistics is the offline-ready operating picture for teams that cannot afford a blind spot.**

Personality adjectives: **resolute, exacting, composed**.

### Brand Voice
Headlines are direct and mission-led; CTAs speak in operational language rather than marketing language. Microcopy clarifies state, provenance, and next action in a compact, confident tone.

Example lines: “Every pallet, person, and plan—on the same bearing.” and “See the field before the weather closes in.”

### Wordmark & Logo
The logo is a single **north-arrow beacon**: an open compass diamond threaded by a descending route line, with a small rescue-orange waypoint where the line changes direction. It remains recognizable without a wordmark and appears generously sized in the masthead and favicon.

### Signature Brand Color
**Beacon Orange — #F05A36.** This belongs exclusively to safety calls, active waypoints, and decisive calls to action.

## Style Decisions

- The north-arrow beacon is deliberately oversized, ringed with a thin pale instrument line, and placed in a dark translucent field in the masthead. This keeps the mark spare while making it immediately identifiable as the expedition brand rather than a decorative utility icon.
