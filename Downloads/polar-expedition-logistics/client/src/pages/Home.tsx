/** Field Cartography style: polar field-guide hierarchy, route-led composition, and restrained rescue-orange signals. */
import { useState } from "react";
import { Link } from "wouter";
import { ArrowDownRight, ArrowRight, Box, ChevronLeft, ChevronRight, Compass, Crosshair, Fuel, Menu, Radio, ShieldAlert, Snowflake, Users, X } from "lucide-react";

const heroImage = "/images/image 1.webp";
const cargoImage = "/images/image 2.jpg";
const traverseImage = "/images/image7.png";
const logoImage = "/images/image7.png";

type Scenario = "base" | "transit" | "response";
const scenarioData: Record<Scenario, { label: string; status: string; tone: string; title: string; copy: string; cards: [string, string, string][]; events: [string, string, string][] }> = {
  base: { label: "Base command", status: "All systems nominal", tone: "calm", title: "Morning operating picture", copy: "A connected view of field teams, essential stock, and the next safe movement window.", cards: [["Personnel tracked", "46 / 46", "last check-in 08:42"], ["Cargo in motion", "18 units", "3 handoffs today"], ["Fuel cover", "19 days", "across 4 locations"]], events: [["08:42", "Traverse Team Echo checked in at W-14", "received"], ["08:15", "Resupply flight manifest cleared for loading", "cleared"], ["07:50", "South Camp medical cache reconciled", "received"]] },
  transit: { label: "Transit view", status: "Weather window active", tone: "watch", title: "Resupply corridor in motion", copy: "Aircraft, cargo and receiving camp share one chain of custody throughout the weather window.", cards: [["Flight PX-17", "En route", "ETA 10:26 local"], ["Manifest match", "98.7%", "1 item flagged for review"], ["Landing margin", "3h 18m", "wind threshold monitored"]], events: [["09:03", "PX-17 departed staging point", "in transit"], ["08:54", "Pallet S-12 reweighed within aircraft limit", "cleared"], ["08:37", "South Camp confirms receiving crew ready", "received"]] },
  response: { label: "Response drill", status: "Response path prepared", tone: "critical", title: "One operating picture, when minutes matter", copy: "A simulated incident view connects a declared alert to nearby people, assets and evacuation capability.", cards: [["Nearest team", "12 min", "Team Delta · 6.2 km"], ["Medical cache", "8.4 km", "South Ridge cache"], ["Aircraft capacity", "4 seats", "PX-17 return leg"]], events: [["09:12", "Simulation declared for Team Echo route", "declared"], ["09:13", "Location, profile and nearby assets surfaced", "prioritized"], ["09:14", "Response brief ready for base command", "ready"]] },
};

const modules = [
  ["01 / Expedition planning", "Plan the season", "Build routes, resource plans, permit checks and contingency options before departure.", "Scenario-ready itineraries make each alternate route visible before a decision becomes urgent.", Compass],
  ["02 / Cargo tracking", "Follow every handoff", "Track manifest, weight, condition and chain of custody from staging to final delivery.", "Barcode and RFID events create one reconciled cargo record through constrained connectivity.", Box,traverseImage],
  ["03 / Inventory management", "See stock before it becomes a problem", "Forecast consumables and safety-critical equipment across camps, caches and mobile platforms.", "Consumption trends and expiry checks make a shortfall visible while it is still recoverable.", Fuel],
  ["04 / Personnel movement", "Keep the field accounted for", "Connect movement plans, check-ins, buddy pairs and return-time alerts.", "Role-aware records protect sensitive profiles while keeping the right people informed.", Users,traverseImage],
  ["05 / Emergency response", "Respond from one brief", "Bring people, locations, medical information and nearby assets into a single response view.", "Safety-critical data moves first, so the essential picture arrives over limited links.", ShieldAlert],
] as const;

const roadmap = [
  ["01", "Months 1–3", "Foundation", "Shared data core, roles, planning and offline-sync framework."],
  ["02", "Months 4–6", "Asset visibility", "Cargo, inventory, scanning workflows and field-device rollout."],
  ["03", "Months 7–9", "People & safety", "Movement, satellite positioning and overdue-check workflows."],
  ["04", "Months 10–11", "Emergency response", "Agency notification paths and unified command view."],
  ["05", "Month 12", "Hardening & launch", "Live-condition testing, training and operational launch."],
] as const;

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export default function Home() {
  const [scenario, setScenario] = useState<Scenario>("base");
  const [selectedModule, setSelectedModule] = useState(0);
  const [roadmapIndex, setRoadmapIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeScenario = scenarioData[scenario];
  const activeModule = modules[selectedModule];
  const activeRoadmap = roadmap[roadmapIndex];
  const ModuleIcon = activeModule[4];

  const nav = (section: string) => { go(section); setMenuOpen(false); };

  return <main className="site-shell">
    <div className="route-spine" aria-hidden="true"><i /><b /><i /><b /><i /></div>
    <header className="masthead">
      <button className="brand-lockup" onClick={() => go("top")} aria-label="Go to start"><img src={logoImage} alt="" /><span><strong>POLAR</strong><small>EXPEDITION LOGISTICS</small></span></button>
      <nav className="desktop-nav"><button onClick={() => go("command")}>Command view</button><button onClick={() => go("modules")}>Modules</button><button onClick={() => go("roadmap")}>Roadmap</button><Link href="/dashboard">Live dashboard</Link></nav>
      <button className="header-cta" onClick={() => { setScenario("response"); go("command"); }}>Explore response view <ArrowDownRight size={16} /></button>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      {menuOpen && <div className="mobile-nav"><button onClick={() => nav("command")}>Command view</button><button onClick={() => nav("modules")}>Modules</button><button onClick={() => nav("roadmap")}>Roadmap</button></div>}
    </header>

    <section className="hero" id="top"><img src={heroImage} alt="Polar expedition field camp on an ice shelf" /><div className="hero-wash" />
      <div className="hero-content"><div className="eyebrow light"><i />Integrated expedition operations</div><h1>Every pallet, person,<br /><em>and plan—</em><br />on the same bearing.</h1><p>A unified operating picture for polar teams managing uncertainty between the staging floor and the farthest field camp.</p><div className="hero-actions"><button className="primary-button" onClick={() => go("command")}>Open command concept <ArrowRight size={18} /></button><button className="text-button" onClick={() => go("modules")}>Explore five modules <ArrowDownRight size={18} /></button></div></div>
      <div className="hero-coordinates">78° 14′ S &nbsp;/&nbsp; 166° 28′ E<br /><span>Field view · August 2026</span></div>
      <div className="hero-stats"><div><strong>12</strong><span>months to launch</span></div><div><strong>5</strong><span>connected modules</span></div><div><strong>01</strong><span>source of truth</span></div></div>
    </section>

    <section className="intro section-wrap"><div className="section-mark"><b>01</b><span>Mission rationale</span></div><div className="intro-layout"><div><div className="eyebrow">When the weather closes in</div><h2>Fragmented information is not just an inefficiency. It is a field risk.</h2></div><div className="intro-copy"><p>Polar operations still move through spreadsheets, radio checks and isolated manifests. The platform brings planning, cargo, stock, personnel and incidents into a shared data core—designed for intermittent connectivity and decisions that cannot wait.</p><div className="principle-list"><div><b>01</b><p><strong>Offline-first by design.</strong> Field devices continue working through a lost connection and synchronize when bandwidth returns.</p></div><div><b>02</b><p><strong>Safety data goes first.</strong> Check-ins and incident declarations outrank routine sync activity.</p></div><div><b>03</b><p><strong>One record, many actions.</strong> A cargo, person or asset update becomes useful across every function.</p></div></div></div></div></section>

    <section className="command section-wrap" id="command"><div className="section-mark light"><b>02</b><span>Interactive operating picture</span></div><div className="command-intro"><div><div className="eyebrow light">Concept dashboard</div><h2>See the field before the weather closes in.</h2></div><p>This interactive concept reframes the same shared records for different operational moments.</p></div><div className="scenario-tabs" role="tablist">{(Object.keys(scenarioData) as Scenario[]).map(key => <button key={key} onClick={() => setScenario(key)} className={scenario === key ? "selected" : ""} role="tab" aria-selected={scenario === key}>{scenarioData[key].label}<ArrowDownRight size={14} /></button>)}</div>
      <div className="command-board"><div className="board-map"><div className="map-ruler">ROSS SHELF FIELD NETWORK <span>NOTIONAL VIEW</span></div><div className="contour one" /><div className="contour two" /><div className="contour three" /><svg viewBox="0 0 600 400" preserveAspectRatio="none"><path d="M 35 300 C 126 268, 132 184, 225 200 S 300 85, 395 128 S 500 92, 570 45" /></svg><div className="map-pin base"><i /><span><strong>BASE ALPHA</strong><small>Operational hub</small></span></div><div className="map-pin echo"><i className={scenario === "response" ? "alert" : ""} /><span><strong>TEAM ECHO</strong><small>{scenario === "response" ? "Response point" : "On traverse"}</small></span></div><div className="map-pin camp"><i /><span><strong>SOUTH CAMP</strong><small>Receiving site</small></span></div><div className="map-pin flight"><i /><span><strong>PX-17</strong><small>{scenario === "transit" ? "En route" : "Standby"}</small></span></div><div className="map-scale"><i />10 km</div></div>
        <aside className="board-side" aria-live="polite"><div className="board-status"><span className={`status-chip ${activeScenario.tone}`}><i />{activeScenario.status}</span><span className="sync"><Radio size={13} /> Priority sync</span></div><h3>{activeScenario.title}</h3><p>{activeScenario.copy}</p><div className="metric-list">{activeScenario.cards.map(([label, value, sub], index) => <div className="metric" key={label}><span className="metric-icon">{index === 0 ? <Users size={17} /> : index === 1 ? <Box size={17} /> : <Fuel size={17} />}</span><div><small>{label}</small><strong>{value}</strong><em>{sub}</em></div></div>)}</div><button className="board-action" onClick={() => setScenario(scenario === "response" ? "base" : "response")}>{scenario === "response" ? "Return to base command" : "Run response drill"}<ArrowRight size={16} /></button></aside>
        <div className="event-strip"><div className="event-title"><Crosshair size={15} /> Event log</div>{activeScenario.events.map(([time, text, state]) => <div className="event" key={time}><time>{time}</time><span>{text}</span><em>{state}</em></div>)}</div></div><div className="concept-note"><Snowflake size={15} /> This is a proposal concept using notional field data; a production system would connect to approved operational sources.</div>
    </section>

    <section className="modules section-wrap" id="modules"><div className="section-mark"><b>03</b><span>Five connected modules</span></div><div className="modules-header"><div><div className="eyebrow">Shared data core</div><h2>Plan once.<br />Act everywhere.</h2></div><p>Each capability works independently. Together, they turn isolated field updates into an authoritative operating picture across base, transit and camp.</p></div><div className="modules-layout"><div className="module-rail" role="tablist">{modules.map(([tag, title, , , Icon], index) => <button key={title} onClick={() => setSelectedModule(index)} className={index === selectedModule ? "selected" : ""} role="tab" aria-selected={index === selectedModule}><b>0{index + 1}</b><Icon size={19} /><span>{title}</span><ArrowRight size={16} /></button>)}</div><div className="module-feature"><span>{activeModule[0]}</span><ModuleIcon size={39} /><h3>{activeModule[1]}</h3><p>{activeModule[2]}</p><div><small>Field note</small><p>{activeModule[3]}</p></div></div><div className="module-image"><img src={cargoImage} alt="Expedition cargo in a polar field setting" /><span>Shared record<br /><i>trusted at the edge</i></span></div></div></section>

    <section className="architecture section-wrap"><div className="section-mark light"><b>04</b><span>Architecture for the edge</span></div><div className="architecture-layout"><div><div className="eyebrow light">Built for disconnected operations</div><h2>Reliable when the connection is not.</h2><p>Ruggedized field terminals capture scans, updates and messages locally. A conflict-aware synchronization layer then prioritizes the records base command needs first.</p></div><div className="layers"><article><span>01 / Field layer</span><strong>Offline terminal</strong><small>Camp · vessel · aircraft · team</small></article><div className="bridge"><Radio size={15} />Priority sync</div><article><span>02 / Integration layer</span><strong>Conflict-aware sync</strong><small>Satellite · local network · provider APIs</small></article><div className="bridge">✓ Reconciled record</div><article><span>03 / Core platform</span><strong>Command dashboard</strong><small>Role-based, multi-agency view</small></article></div></div></section>

    <section className="roadmap section-wrap" id="roadmap"><div className="section-mark"><b>05</b><span>Delivery route</span></div><div className="roadmap-header"><div><div className="eyebrow">Working capability at every stop</div><h2>A 12-month route to launch.</h2></div><p>The delivery sequence builds the safety-critical response module on top of proven planning, asset and people workflows.</p></div><div className="roadmap-ui"><div className="roadmap-track">{roadmap.map(([phase], index) => <button key={phase} onClick={() => setRoadmapIndex(index)} className={roadmapIndex === index ? "selected" : ""}>{phase}<i /></button>)}</div><article className="roadmap-card"><div><small>{activeRoadmap[1]}</small><h3>{activeRoadmap[2]}</h3><p>{activeRoadmap[3]}</p></div><div className="roadmap-controls"><button onClick={() => setRoadmapIndex((roadmapIndex - 1 + roadmap.length) % roadmap.length)} aria-label="Previous phase"><ChevronLeft size={20} /></button><span>{roadmapIndex + 1} / {roadmap.length}</span><button onClick={() => setRoadmapIndex((roadmapIndex + 1) % roadmap.length)} aria-label="Next phase"><ChevronRight size={20} /></button></div></article></div></section>

    <section className="closing"><div><div className="eyebrow light">Ready for operational review</div><h2>Make the next<br /><em>field season</em> more knowable.</h2><p>From first expedition plan to final incident report, the platform is designed to reduce friction, preserve accountability and make decisive action easier.</p><button className="primary-button" onClick={() => go("top")}>Return to mission brief <ArrowDownRight size={18} /></button></div><aside><img src={logoImage} alt="" /><span>78° 14′ S<br />166° 28′ E</span></aside></section>
    <footer><span><img src={logoImage} alt="" /> POLAR / EXPEDITION LOGISTICS</span><small>Integrated operations proposal · v1.0</small><small>August 2026</small></footer>
  </main>;
}
