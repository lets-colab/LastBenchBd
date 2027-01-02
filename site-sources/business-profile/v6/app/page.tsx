"use client";
/* eslint-disable @next/next/no-img-element -- local, pre-compressed brand and portrait assets use art-directed CSS crops */

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";

const engines = [
  {
    id: "make", number: "01", label: "CLASS[Λ]", verb: "DEVELOP",
    wing: "SKILL LAB · HUMAN CAPABILITY",
    title: "Acquire. Apply. Advance.",
    description: "Develop practical AI capability, build a personal second brain and AI Twin, and demonstrate skills through real work.",
    detail: "20 classes · 20 builds · 1 venture",
    image: "/visuals/class-a.webp", tone: "dark",
  },
  {
    id: "monetize", number: "02", label: "Co.Lab", verb: "BUILD",
    wing: "BUSINESS LAB · ECONOMIC OWNERSHIP",
    title: "Build businesses. Automate operations.",
    description: "A venture and commercial laboratory for builders, founders and existing businesses to validate, create and deliver products and services.",
    detail: "Ventures · Projects · Services · Community",
    image: "/visuals/colab.webp", tone: "green",
  },
  {
    id: "intelligence", number: "03", label: "co.rtex", verb: "CONNECT",
    wing: "SHARED FOUNDATION · COLLECTIVE INTELLIGENCE",
    title: "One connected intelligence architecture.",
    description: "The ONENESS knowledge and intelligence architecture connects the two laboratories, DR.X, PROXY, OmneX and authorized systems without unrestricted knowledge sharing.",
    detail: "Governed memory · orchestration · collaboration · verification",
    image: "/visuals/contours-dark.webp", tone: "dark",
  },
];

const lifecycle = [
  ["01", "ACQUIRE", "Learn practical AI skills"],
  ["02", "APPLY", "Build second brains and AI Twins"],
  ["03", "PROVE", "Demonstrate verifiable work"],
  ["04", "PUBLISH", "Build a professional PROXY identity"],
  ["05", "BUILD", "Create a venture or deliver a service"],
  ["06", "AUTOMATE", "Improve operating workflows"],
  ["07", "EARN", "Create measurable economic value"],
  ["08", "COMPOUND", "Reuse verified learning with consent"],
];

const intelligenceFunctions = [
  ["JeX", "DECIDE", "Research, evaluate and make evidence-backed recommendations."],
  ["MeX", "REMEMBER", "Maintain governed knowledge, provenance and relationships."],
  ["VeX", "VERIFY", "Challenge claims and independently verify evidence."],
  ["CroX", "CREATE", "Develop creative work, experiences and product design."],
  ["DeveX", "BUILD", "Engineer, test and maintain technical systems."],
  ["EvoX", "HEAL", "Diagnose, heal, learn and evolve continuously."],
  ["ProspeX", "PROSPER", "Advance commercial value and sustainable economics."],
  ["CapeX", "ACCELERATE", "Discover funding, investors, incubators and growth opportunities."],
  ["AuteX", "AUTOMATE", "Discover, execute, monitor and improve workflows."],
];

const platforms = [
  ["co.found", "Human × AI workspace", "Dashboard and PROXY; from a one-person business to collaborative teams. Overview, Workspace, Workspace Tools and Workspace Studio."],
  ["co.mpass", "Temporal intelligence", "Research, simulate, map and guide. Time Machine maps historical decisions, present state and simulated future branches; backcast promising routes to execution. ROOM, MAP and FOCUS retain native ownership here."],
  ["co.mmunity", "Community", "Connect. Collaborate. Create. Customers, creators, influencers, ambassadors and advisors."],
  ["co.ntent", "Creative studio", "Create yourself, together or for us; human × AI creative services and production."],
  ["co.mmerce", "Marketplace", "Discover, buy and sell authorized services and products; shared listings and order records."],
  ["co.ntract", "Trust hub", "Agreements, approvals, consent and certification with human signing authority."],
  ["co.pay", "Payment and earnings experience", "Transparent budgets, earnings, commissions and payment integrations via authorized providers, subject to regulatory requirements. Not a bank or unlicensed custody service."],
];

const founders = [
  {
    id: "sayem",
    number: "01",
    name: "SAYEM AHMED",
    role: "CO-FOUNDER & CEO",
    archetype: "THE TRUST-BUILDER",
    image: "/people/sayem.webp",
    story:
      "Leads company strategy, stakeholder trust and responsible growth. His mandate connects ambition with accountable decisions and capital discipline.",
    mandates: ["Vision + capital", "Strategic partnerships", "Public trust"],
    protects: "The promise.",
  },
  {
    id: "fahim",
    number: "02",
    name: "FAHIM SHAHBAZ MAHMUD",
    role: "CO-FOUNDER & COO",
    archetype: "THE OPERATOR",
    image: "/people/fahim.webp",
    story:
      "Turns strategy into repeatable delivery across the laboratories and optional services, connecting company commitments to real customer outcomes.",
    mandates: ["Operations + delivery", "Quality + compliance", "Execution cadence"],
    protects: "The experience.",
  },
  {
    id: "erfan",
    number: "03",
    name: "ERFAN UDDIN",
    role: "CO-FOUNDER & CHIEF BUSINESS & INNOVATION OFFICER",
    archetype: "THE SYSTEM ARCHITECT",
    image: "/people/erfan.webp",
    story:
      "Connects business, brand, product and innovation in ONENESS: develop people, build businesses and connect intelligence.",
    mandates: ["Business + brand", "Innovation + growth", "Product ecosystem"],
    protects: "The evolution.",
  },
];

const classStudios = [
  ["01", "AI FLUENCY", "Research, prompting, judgment and responsible AI workflows."],
  ["02", "SECOND BRAIN", "Organize personal knowledge, memory, context and evidence."],
  ["03", "PERSONAL AI TWIN", "Build and govern PROXY, a personal assistant with demonstrated capabilities."],
  ["04", "CREATIVE + TECHNICAL BUILDS", "Create useful artifacts, automation and business solutions."],
  ["05", "PROOF + BUSINESS", "Publish evidence of skills and pursue commercial opportunities."],
];

const classLevels = ["ACQUIRE", "APPLY", "BUILD", "PROVE", "ADVANCE"];

const colabGates = [
  ["01", "SELECT", "A real problem, commitment and appropriate capability."],
  ["02", "VALIDATE", "Problem, buyer and willingness to pay."],
  ["03", "DESIGN", "Offer, brand, economics and operating workflows."],
  ["04", "AUTOMATE", "Build and verify repeatable execution and operations."],
  ["05", "LAUNCH", "Deliver, measure outcomes and improve."],
];

const revenueStreams = [
  {horizon: "CORE", engine: "CLASS[Λ]", title: "Capability products", lines: ["Cohort tuition", "Practical learning and assessment", "Potential B2B capability programs"]},
  {horizon: "CORE", engine: "Co.Lab", title: "Business value", lines: ["Client projects and services", "Venture incubation and automation", "Validated commercial arrangements"]},
  {horizon: "LATER", engine: "Co.Lab platforms", title: "Platform economics", lines: ["Workspace and service subscriptions", "Marketplace fees where validated", "Licensing or integrations where appropriate"]},
  {horizon: "OPTIONAL", engine: "Education & Mobility", title: "Student support", lines: ["Optional education guidance", "Mobility and admissions support", "Not a prerequisite or core growth pillar"]},
];

const roadmap = [
  {period:"FOUNDATION", phase:"RECONCILE", promise:"Make the architecture coherent.", actions:["Reconcile founder-approved scope, ownership and boundaries", "Consolidate existing co.rtex and DR.X integrations", "Verify task, memory, access and recovery invariants"], proof:"Authoritative source reconciliation and reproducible evidence."},
  {period:"PILOT", phase:"VALIDATE", promise:"Prove human-to-business value.", actions:["Pilot CLASS[Λ] practical builds and personal PROXY identities", "Validate one commercial Co.Lab use case with human oversight", "Measure delivery quality, costs and realized outcomes"], proof:"Verified skills, accepted deliverables and measured economics."},
  {period:"PRODUCTIZE", phase:"CONNECT", promise:"Turn proof into repeatable execution.", actions:["Improve co.found collaborative workspace and authorized integrations", "Validate the seven-platform business-lab experience", "Reuse verified workflows and lessons with permission"], proof:"Repeatable delivery, reliable workflows and clear source ownership."},
  {period:"SCALE", phase:"COMPOUND", promise:"Expand only after evidence.", actions:["Grow from individual businesses to teams and partnerships", "Validate marketplace, opportunity and commercial systems", "Scale only with reliable governance and positive unit economics"], proof:"Repeat customers, sustainable economics and verified operating reliability."},
];

const scorecard = [
  ["CAPABILITY", "Practical build completion", "Evidence-backed skills and applied outcomes"],
  ["INTELLIGENCE", "Governed memory retrieval", "Verification, recovery and consent"],
  ["VENTURES", "Validated offers and accepted delivery", "Realized revenue, margin and survival"],
  ["AUTOMATION", "Successful workflow execution", "Verified time or cost saved"],
  ["ECOSYSTEM", "Active collaborative relationships", "Repeat participation and outcomes"],
  ["ECONOMICS", "Recognized revenue and profit", "Cash discipline and unit economics"],
];

const executiveSignals = [
  ["SHARED INTELLIGENCE", "co.rtex", "ONENESS · governed knowledge", "#oneness"],
  ["DEVELOP PEOPLE", "CLASS[Λ]", "Skill Lab · AI capability", "#class-a"],
  ["BUILD BUSINESSES", "Co.Lab", "Business Lab · creation + automation", "#colab"],
  ["CONNECT INTELLIGENCE", "PROXY", "Personal AI Twin · proof of work", "#proxy"],
];

function handleTabKeyDown(
  event: KeyboardEvent<HTMLButtonElement>,
  index: number,
  count: number,
  activate: (nextIndex: number) => void,
) {
  let nextIndex = index;

  if (event.key === "ArrowRight") nextIndex = (index + 1) % count;
  if (event.key === "ArrowLeft") nextIndex = (index - 1 + count) % count;
  if (event.key === "Home") nextIndex = 0;
  if (event.key === "End") nextIndex = count - 1;
  if (nextIndex === index) return;

  event.preventDefault();
  activate(nextIndex);
  const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
    '[role="tab"]',
  );
  tabs?.[nextIndex]?.focus();
}

export default function Home() {
  const [activeEngine, setActiveEngine] = useState(0);
  const [activeFounder, setActiveFounder] = useState(0);
  const [activeRoadmap, setActiveRoadmap] = useState(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const engine = engines[activeEngine];
  const founder = founders[activeFounder];
  const phase = roadmap[activeRoadmap];

  useEffect(() => {
    const updateProgress = () => {
      const distance =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = distance > 0 ? window.scrollY / distance : 0;
      progressRef.current?.style.setProperty("--progress", String(progress));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-visible");
        });
      },
      { threshold: 0.05 },
    );

    document
      .querySelectorAll<HTMLElement>("[data-reveal]")
      .forEach((element) => observer.observe(element));
    window.addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateProgress);
    };
  }, []);

  return (
    <main
      className="site-shell"
      style={
        {
          "--pointer-x": "50%",
          "--pointer-y": "20%",
        } as CSSProperties
      }
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          "--pointer-x",
          `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
        );
        event.currentTarget.style.setProperty(
          "--pointer-y",
          `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
        );
      }}
    >
      <div className="scroll-progress" ref={progressRef} />

      <header className="topbar">
        <a className="brand" href="#top" aria-label="Last Bench home">
          <img src="/brand/logo-full.png" alt="Last Bench — Creating a Lasting Benchmark" />
        </a>
        <nav aria-label="Primary navigation">
          <a href="#architecture">System</a>
          <a href="#founders">Founders</a>
          <a href="#class-a">CLASS[Λ]</a>
          <a href="#colab">Co.Lab</a>
          <a href="#roadmap">Roadmap</a>
        </nav>
        <details className="mobile-menu">
          <summary>
            EXPLORE <span aria-hidden="true">+</span>
          </summary>
          <div>
            {[
              ["System", "#architecture"],
              ["Founders", "#founders"],
              ["CLASS[Λ]", "#class-a"],
              ["Co.Lab", "#colab"],
              ["Roadmap", "#roadmap"],
            ].map(([label, href]) => (
              <a
                href={href}
                key={href}
                onClick={(event) =>
                  event.currentTarget.closest("details")?.removeAttribute("open")
                }
              >
                {label}
              </a>
            ))}
            <a href="/downloads/last-bench-master-profile.pdf" target="_blank" rel="noreferrer">
              Open PDF profile ↗
            </a>
          </div>
        </details>
        <a
          className="nav-cta"
          href="/downloads/last-bench-master-profile.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Open PDF profile
          <span aria-hidden="true">↗</span>
        </a>
      </header>

      <section className="hero dark-section" id="top">
        <div className="hero-glow" />
        <div className="hero-copy">
          <p className="eyebrow">INTERACTIVE BUSINESS PROFILE · ONENESS</p>
          <h1 className="mission-headline">
            Develop people. <br />
            <span>Build businesses.</span> <br />
            Connect intelligence.
          </h1>
          <p className="hero-summary">
            In CLASS[Λ], people build a personal second brain and an AI Twin. In Co.Lab, founders and teams use those skills to launch services, automate daily work and build businesses they own.
          </p>
          <div className="hero-actions">
            <a className="button primary" href="#architecture">
              Explore ONENESS <span aria-hidden="true">↓</span>
            </a>
            <a className="button ghost" href="#founders">
              Meet the founders
            </a>
          </div>
        </div>

        <div className="hero-system" aria-label="Last Bench operating system">
          <div className="system-orbit orbit-one" />
          <div className="system-orbit orbit-two" />
          <div className="system-core">
            <img src="/brand/logo-icon.png" alt="Last Bench icon" />
          </div>
          {engines.map((item, index) => (
            <button
              type="button"
              className={`orbit-node node-${index + 1}`}
              aria-pressed={activeEngine === index}
              key={item.id}
              onClick={() => {
                setActiveEngine(index);
                document
                  .getElementById("architecture")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <span>{item.number}</span>
              {item.label}
            </button>
          ))}
        </div>

        <div className="hero-foot">
          <span>BANGLADESH</span>
          <span className="journey-line">
            <i />
          </span>
          <span>THE WORLD</span>
        </div>
      </section>

      <section className="executive-strip" aria-labelledby="executive-strip-title">
        <div className="executive-intro">
          <span>00</span>
          <div>
            <p id="executive-strip-title">BLUEPRINT AT A GLANCE</p>
            <small>STRATEGIC DIRECTION · EVIDENCE BEFORE SCALE</small>
          </div>
        </div>
        {executiveSignals.map(([status, title, description, href]) => (
          <a href={href} key={title}>
            <small>{status}</small>
            <strong>{title}</strong>
            <p>{description}</p>
            <span aria-hidden="true">↘</span>
          </a>
        ))}
      </section>

      <section className="manifesto light-section" id="story">
        <div className="section-index">
          <span>01</span>
          <span>AN ILLUSTRATIVE EXAMPLE</span>
        </div>
        <div className="manifesto-grid" data-reveal>
          <h2>
            FROM A SKILL.
            <br />
            <span>TO A SERVICE.</span>
          </h2>
          <div className="manifesto-copy">
            <p className="lead">Imagine a restaurant losing orders in a busy inbox.</p>
            <p>In the Skill Lab, a builder teaches their AI Twin to turn sample messages into clear order summaries. They test it on missing details and show where a person needs to step in.</p>
            <p>In the Business Lab, that builder could offer a pilot to a restaurant. Staff confirm each order. Both sides compare missed orders, time saved and delivery costs before agreeing on a price.</p>
            <div className="principle-row">
              <span>Build a prototype.</span>
              <span>Test it with people.</span>
              <span>Measure the value.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="architecture dark-section" id="architecture">
        <div className="section-index">
          <span>02</span>
          <span>BRAND + BUSINESS ARCHITECTURE</span>
        </div>
        <div className="section-heading" data-reveal>
          <h2>
            TWO LABORATORIES.
            <br />
            ONE CONNECTED ECOSYSTEM.
          </h2>
          <p>
            Explore the Skill Lab, Business Lab and their shared co.rtex intelligence foundation. Education & Mobility is an optional student service, not a core pillar.
          </p>
        </div>

        <div className="engine-tabs" role="tablist" aria-label="Laboratories and shared intelligence">
          {engines.map((item, index) => (
            <button
              type="button"
              role="tab"
              id={`engine-tab-${item.id}`}
              aria-controls="engine-panel"
              aria-selected={activeEngine === index}
              tabIndex={activeEngine === index ? 0 : -1}
              className={activeEngine === index ? "active" : ""}
              key={item.id}
              onClick={() => setActiveEngine(index)}
              onKeyDown={(event) =>
                handleTabKeyDown(event, index, engines.length, setActiveEngine)
              }
            >
              <span>{item.number}</span>
              <strong>{item.verb}</strong>
              <small>{item.label}</small>
            </button>
          ))}
        </div>

        <article
          className={`engine-stage tone-${engine.tone}`}
          role="tabpanel"
          id="engine-panel"
          aria-labelledby={`engine-tab-${engine.id}`}
        >
          <div className="engine-content">
            <p className="eyebrow">{engine.wing}</p>
            <h3 className={engine.id === "monetize" ? "engine-logo-heading" : undefined}>
              {engine.id === "monetize" ? (
                <>
                  <img src="/brand/co-lab-black.png" alt="" />
                  <span className="sr-only">Co.Lab</span>
                </>
              ) : (
                engine.label
              )}
            </h3>
            <h4>{engine.title}</h4>
            <p>{engine.description}</p>
            <div className="engine-detail">{engine.detail}</div>
          </div>
          <div className="engine-image">
            <img src={engine.image} alt="" />
            <span>{engine.verb}</span>
          </div>
        </article>

        <div className="shared-foundation">
          <span>SHARED FOUNDATION</span>
          <strong>
            co.rtex · connected knowledge · human authority · evidence · privacy · collaboration
          </strong>
        </div>
      </section>

      <section className="oneness light-section" id="oneness">
        <div className="section-index"><span>ONENESS</span><span>THE CONNECTED ARCHITECTURE</span></div>
        <div className="section-heading ink-heading">
          <h2>ONE MISSION. <span>COMPOUNDING INTELLIGENCE.</span></h2>
          <p>Our purpose is to unlock human potential and enable economic ownership. Our vision is a world where an individual&apos;s starting point never limits their potential. Our mission is to develop people, build intelligence, automate businesses and create economic value.</p>
        </div>
        <div className="constitution-tree">
          <div className="tree-root"><strong>LAST BENCH</strong><small>The company</small></div>
          <div className="tree-connector" aria-hidden="true"/>
          <div className="tree-root oneness-root"><strong>ONENESS</strong><small>Constitution · ecosystem architecture · operating principles</small></div>
          <div className="tree-connector" aria-hidden="true"/>
          <div className="cortex-box">
            <div className="cortex-title"><h3>co.rtex</h3><p>Unified, governed knowledge and intelligence architecture</p></div>
            <div className="cortex-grid">
              <article><h4>co.nnect</h4><p>Authorized integration layer</p></article>
              <article><h4>DR.X</h4><p>Master orchestrator and first PROXY; human authority retained.</p></article>
              <article><h4>PROXY</h4><p>Individual AI identity and personal Twin network.</p></article>
              <div className="omnex-box">
                <h4>OmneX</h4><p>Unified compounding intelligence harness · Unify. Compound. Evolve.</p>
                <div className="intelligence-grid">{intelligenceFunctions.map(([name, power, text]) => <article key={name}><h5>{name} <small>{power}</small></h5><p>{text}</p></article>)}</div>
              </div>
              <article className="lab-box"><h4>CLASS[Λ]</h4><p>Skill Lab · acquire, apply and advance through proof.</p><a href="#class-a">Explore the Skill Lab →</a></article>
              <article className="lab-box"><h4>Co.Lab</h4><p>Business Lab · ventures, projects, services and community.</p><div className="nested-platforms">{platforms.map(([name]) => <a key={name} href="#platforms">{name}</a>)}</div><a href="#colab">Explore the Business Lab →</a></article>
            </div>
          </div>
        </div>
        <p className="architecture-note">This is the protected conceptual baseline, not a claim that every feature is deployed. Logical containment does not imply shared private data, legal ownership or unrestricted access. All nine intelligence functions are designed to serve the whole company within governed permissions.</p>
        <article className="optional-service"><img src="/visuals/mobility.webp" alt="Student mobility support illustration"/><div><p className="eyebrow">OPTIONAL STUDENT SERVICE</p><h3>Education &amp; Mobility</h3><p>Education guidance and mobility support for students who choose it. It is not a third laboratory, a core pillar or a prerequisite for CLASS[Λ] or Co.Lab.</p></div></article>
      </section>

      <section className="lifecycle light-section" id="journey">
        <div className="section-index">
          <span>03</span>
          <span>THE HUMAN LIFECYCLE</span>
        </div>
        <div className="section-heading ink-heading" data-reveal>
          <h2>
            NOT A FUNNEL.
            <br />
            <span>A FLYWHEEL.</span>
          </h2>
          <p>
            From practical capability to economic ownership. Participants may enter Co.Lab independently; no mobility service or CLASS[Λ] graduation is required.
          </p>
        </div>
        <div className="lifecycle-track" data-reveal>
          {lifecycle.map(([number, title, description]) => (
            <article key={title}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
        <div className="flywheel-statement">
          <strong>SKILLS</strong>
          <i />
          <strong>INTELLIGENCE</strong>
          <i />
          <strong>BUSINESSES</strong>
          <i />
          <strong>ECONOMIC VALUE</strong>
        </div>
      </section>

      <section className="thesis green-section" id="thesis">
        <div className="section-index">
          <span>04</span>
          <span>THE INVESTMENT THESIS</span>
        </div>
        <div className="thesis-grid" data-reveal>
          <div>
            <p className="eyebrow dark-eyebrow">THE GAP</p>
            <h2>WHAT MAKES A SKILL WORTH PAYING FOR?</h2>
          </div>
          <div className="thesis-answer">
            <p>
              Learning, personal intelligence and business execution are often disconnected. Last Bench is designed to connect practical AI capability with real work, venture creation and economic value.
            </p>
            <div className="thesis-cards">
              <article>
                <span>01</span>
                <strong>CAPABILITY BECOMES INTELLIGENCE</strong>
                <p>Build personal second brains and AI Twins from demonstrated skills.</p>
              </article>
              <article>
                <span>02</span>
                <strong>INTELLIGENCE ENABLES EXECUTION</strong>
                <p>Use governed AI collaboration to build businesses and automate operations.</p>
              </article>
              <article>
                <span>03</span>
                <strong>VERIFIED OUTCOMES COMPOUND</strong>
                <p>Reuse verified knowledge, skills and workflows with consent; measure actual economic outcomes.</p>
              </article>
            </div>
            <div className="convergence-band">
              <span>THE STRATEGIC CONVERGENCE</span>
              <strong>Human capability</strong>
              <i>×</i>
              <strong>AI intelligence</strong>
              <i>×</i>
              <strong>Business ownership</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="founders light-section" id="founders">
        <div className="section-index">
          <span>05</span>
          <span>THE FOUNDERS</span>
        </div>
        <div className="founder-intro" data-reveal>
          <h2>
            THREE FOUNDERS.
            <br />
            <span>ONE SYSTEM.</span>
          </h2>
          <div>
            <p className="founder-origin">
              Last Bench exists to unlock human potential and economic ownership, regardless of a person&apos;s starting point.
            </p>
            <p>
              Sayem protects the promise. Fahim makes it repeatable. Erfan turns
              the vision into an expandable system—from capability and intelligence to business ownership.
            </p>
          </div>
        </div>

        <div className="founder-selector" role="tablist" aria-label="Founders">
          {founders.map((item, index) => (
            <button
              type="button"
              role="tab"
              id={`founder-tab-${item.id}`}
              aria-controls="founder-panel"
              aria-selected={activeFounder === index}
              tabIndex={activeFounder === index ? 0 : -1}
              className={activeFounder === index ? "active" : ""}
              key={item.id}
              onClick={() => setActiveFounder(index)}
              onKeyDown={(event) =>
                handleTabKeyDown(event, index, founders.length, setActiveFounder)
              }
            >
              <span>{item.number}</span>
              <img src={item.image} alt="" />
              <strong>{item.name}</strong>
              <small>{item.role}</small>
            </button>
          ))}
        </div>

        <article
          className="founder-stage"
          role="tabpanel"
          id="founder-panel"
          aria-labelledby={`founder-tab-${founder.id}`}
        >
          <div className="founder-portrait">
            <img src={founder.image} alt={`Portrait of ${founder.name}`} />
            <span>{founder.number}</span>
          </div>
          <div className="founder-story">
            <p className="eyebrow">{founder.archetype}</p>
            <h3>{founder.name}</h3>
            <p className="founder-role">{founder.role}</p>
            <p className="founder-narrative">{founder.story}</p>
            <div className="mandate-grid">
              <div>
                <span>OPERATING MANDATE</span>
                {founder.mandates.map((mandate) => (
                  <strong key={mandate}>{mandate}</strong>
                ))}
              </div>
              <div>
                <span>WHAT THIS FOUNDER PROTECTS</span>
                <strong className="protects">{founder.protects}</strong>
              </div>
            </div>
          </div>
        </article>
        <p className="founder-note">
          From where you are. To what you can build.
        </p>
      </section>

      <section className="class-a dark-section" id="class-a">
        <div className="class-mark" aria-hidden="true">
          Λ
        </div>
        <div className="section-index">
          <span>06</span>
          <span>SKILL LAB · HUMAN CAPABILITY</span>
        </div>
        <div className="class-hero" data-reveal>
          <div>
            <p className="eyebrow">ACQUIRE. APPLY. ADVANCE.</p>
            <h2>CLASS[Λ]</h2>
            <h3>THE SCHOOL FOR PEOPLE WHO WILL BUILD WITH AI.</h3>
          </div>
          <p>
            20 classes. 20 builds. 1 venture. Develop personal second brains and AI assistants, build demonstrable skills and apply them to real-world opportunities. Economic outcomes are not guaranteed.
          </p>
        </div>

        <div className="studio-list">
          {classStudios.map(([number, title, description]) => (
            <article key={title}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>

        <div className="class-progression" data-reveal>
          <p>THE PROGRESSION</p>
          <div>
            {classLevels.map((level, index) => (
              <span key={level}>
                <i>{String(index + 1).padStart(2, "0")}</i>
                {level}
              </span>
            ))}
          </div>
        </div>

        <div className="graduation-rule">
          <span>THE GRADUATION RULE</span>
          <strong>PRACTICAL BUILDS · VERIFIABLE PROOF · PROXY IDENTITY</strong>
        </div>
      </section>

      <section className="colab light-section" id="colab">
        <div className="section-index">
          <span>07</span>
          <span>BUSINESS LAB · ECONOMIC OWNERSHIP</span>
        </div>
        <div className="colab-hero" data-reveal>
          <div>
            <p className="eyebrow">THE BUSINESS LAB</p>
            <h2 className="colab-logo-heading">
              <img src="/brand/co-lab-black.png" alt="" />
              <span className="sr-only">Co.Lab</span>
            </h2>
            <h3>ONE PERSON. A FULL BUSINESS SYSTEM.</h3>
          </div>
          <div className="colab-copy">
            <p>
              Co.Lab develops ventures, executes projects, provides services and connects a community. Builders can progress from CLASS[Λ] or enter independently; businesses can work with the laboratory on real execution and automation.
            </p>
            <div className="admission-rule">
              <span>ENTRY</span>
              <strong>Ventures · Projects · Services · Community. Entry is independent of CLASS[Λ].</strong>
            </div>
          </div>
        </div>

        <div className="gate-grid">
          {colabGates.map(([number, title, description]) => (
            <article key={title}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>

        <div className="one-person-stack" data-reveal>
          <div>
            <p className="eyebrow">CO.FOUND · HUMAN × AI WORKSPACE</p>
            <h3>ONE PERSON TO COLLABORATIVE TEAMS.</h3>
          </div>
          <div className="stack-orbit" aria-label="One-person company system">
            <strong>PROXY</strong>
            {["MARKET", "ACQUISITION", "DELIVERY", "OPERATIONS", "FINANCE", "LEARNING"].map(
              (item, index) => (
                <span className={`stack-node stack-${index + 1}`} key={item}>
                  {item}
                </span>
              ),
            )}
          </div>
        </div>
      </section>

      <section className="platforms dark-section" id="platforms">
        <div className="section-index"><span>CO.LAB</span><span>PRODUCT ARCHITECTURE</span></div>
        <div className="section-heading"><h2>SEVEN CONNECTED PLATFORMS.</h2><p>The Business Lab stewards the following product blueprint. co.found is the human × AI operating workspace where connected tools are accessible without changing their native ownership.</p></div>
        <div className="platform-grid">{platforms.map(([name, title, text]) => <article key={name}><h3>{name}</h3><strong>{title}</strong><p>{text}</p></article>)}</div>
        <article className="workspace-detail">
          <h3>co.found · Dashboard + PROXY</h3>
          <div><h4>Dashboard</h4><p>Overview: reconcile tasks, topics, notes, decisions, projects, progress and automation evidence. Workspace: channels, conversations, rooms, shared work and invitations for authorized humans, AI Twins, agents and bots. Workspace Tools and Workspace Studio: co.rtex 3D Atlas, co.nnect, co.mpass and other authorized tools, customization, and task/automation tracking. Points and progress can reward verified contributions.</p></div>
          <div id="proxy"><h4>PROXY</h4><p>Personal AI Twin and professional identity for humans and AI assistants. Intended to showcase verified skills, builds, task history and evidence; recruiters or collaborators can interact with the identity. Agent Studio and the Agentic Team remain Twin-led, with human inspection and approval.</p></div>
          <div><h4>Governed automation</h4><p>AuteX remains the specialized automation intelligence inside OmneX. Automation tracking, registry, diagnostics, recovery and optimization are designed to be accessible through co.found. The team is still evaluating how these controls should appear in the workspace.</p></div>
        </article>
        <p className="architecture-note">These planned capabilities follow a common rule. People choose what their AI Twin can share and which actions it may take.</p>
      </section>

      <section className="commercial dark-section" id="model">
        <div className="section-index">
          <span>08</span>
          <span>THE COMMERCIAL ARCHITECTURE</span>
        </div>
        <div className="section-heading" data-reveal>
          <h2>
            ECONOMIC VALUE.
            <br />
            EVIDENCE BEFORE SCALE.
          </h2>
          <p>
            The intended core is capability development and business creation. Optional student support remains a service. Platform and venture models must be validated before scale.
          </p>
        </div>
        <div className="revenue-grid">
          {revenueStreams.map((stream, index) => (
            <article key={stream.engine}>
              <div>
                <span className="revenue-number">{String(index + 1).padStart(2, "0")}</span>
                <span className={`horizon horizon-${stream.horizon.toLowerCase()}`}>
                  {stream.horizon}
                </span>
              </div>
              <p>{stream.engine}</p>
              <h3>{stream.title}</h3>
              <ul>
                {stream.lines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="model-note">
          The future revenue architecture is a strategic blueprint, subject to
          validation, regulatory review and board-approved financial planning.
        </p>
      </section>

      <section className="growth light-section" id="growth">
        <div className="section-index">
          <span>09</span>
          <span>GO-TO-MARKET + DEFENSIBILITY</span>
        </div>
        <div className="growth-grid" data-reveal>
          <div className="growth-title">
            <h2>
              TRUST ENTERS.
              <br />
              PROOF TRAVELS.
            </h2>
            <p>
              The intended growth loop turns useful work into verifiable evidence, builds trusted relationships and reuses learning to improve delivery.
            </p>
          </div>
          <div className="growth-loop">
            {[
              ["01", "PARTNERS", "Customers, businesses and strategic partners"],
              ["02", "CONTENT", "Creative content, founder thinking and visible proof"],
              ["03", "COMMUNITY", "Customers, creators, influencers, ambassadors and advisors"],
              ["04", "OUTCOMES", "Skills applied, work accepted, ventures validated"],
            ].map(([number, title, text]) => (
              <article key={title}>
                <span>{number}</span>
                <strong>{title}</strong>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
        <div className="moat-row">
          <span>THE COMPOUNDING ADVANTAGE</span>
          <strong>Trust</strong>
          <i>×</i>
          <strong>Governed intelligence</strong>
          <i>×</i>
          <strong>Proof-of-work</strong>
          <i>×</i>
          <strong>Founder outcomes</strong>
        </div>
      </section>

      <section className="roadmap green-section" id="roadmap">
        <div className="section-index">
          <span>10</span>
          <span>EVIDENCE-GATED EXECUTION BLUEPRINT</span>
        </div>
        <div className="roadmap-heading" data-reveal>
          <h2>BUILD THE SYSTEM IN THE RIGHT ORDER.</h2>
          <p>
            This is a proposed sequence, not a delivery-date commitment. Each phase earns the right to advance through verified evidence.
          </p>
        </div>
        <div className="roadmap-tabs" role="tablist" aria-label="Roadmap phases">
          {roadmap.map((item, index) => (
            <button
              type="button"
              role="tab"
              id={`roadmap-tab-${index}`}
              aria-controls="roadmap-panel"
              aria-selected={activeRoadmap === index}
              tabIndex={activeRoadmap === index ? 0 : -1}
              className={activeRoadmap === index ? "active" : ""}
              onClick={() => setActiveRoadmap(index)}
              onKeyDown={(event) =>
                handleTabKeyDown(event, index, roadmap.length, setActiveRoadmap)
              }
              key={item.phase}
            >
              <span>{item.period}</span>
              <strong>{item.phase}</strong>
            </button>
          ))}
        </div>
        <article
          className="roadmap-stage"
          role="tabpanel"
          id="roadmap-panel"
          aria-labelledby={`roadmap-tab-${activeRoadmap}`}
        >
          <div className="phase-number">
            {String(activeRoadmap + 1).padStart(2, "0")}
          </div>
          <div>
            <p className="eyebrow dark-eyebrow">{phase.period}</p>
            <h3>{phase.phase}</h3>
            <h4>{phase.promise}</h4>
          </div>
          <ol>
            {phase.actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ol>
          <div className="phase-proof">
            <span>EVIDENCE REQUIRED</span>
            <strong>{phase.proof}</strong>
          </div>
        </article>
      </section>

      <section className="scorecard light-section" id="scorecard">
        <div className="section-index">
          <span>11</span>
          <span>THE MANAGEMENT SCORECARD</span>
        </div>
        <div className="scorecard-head" data-reveal>
          <h2>
            WHAT GETS MEASURED
            <br />
            <span>GETS BUILT.</span>
          </h2>
          <p>
            A board-level view of the signals that keep growth honest across
            every engine.
          </p>
        </div>
        <div className="scorecard-grid">
          {scorecard.map(([category, measureOne, measureTwo], index) => (
            <article key={category}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{category}</h3>
              <p>{measureOne}</p>
              <p>{measureTwo}</p>
            </article>
          ))}
        </div>
        <div className="governance-strip">
          <span>GOVERNANCE PRINCIPLE</span>
          <strong>ONE OWNER. ONE NUMBER. ONE REVIEW RHYTHM.</strong>
        </div>
      </section>

      <section className="closing dark-section" id="closing">
        <div className="closing-mark">
          <img src="/brand/logo-icon.png" alt="" />
        </div>
        <p className="eyebrow">THE INVITATION</p>
        <h2>
          BUILD WITH
          <br />
          <span>LAST BENCH.</span>
        </h2>
        <p className="closing-copy">
          Last Bench develops people, builds businesses and connects intelligence to unlock human potential and economic ownership.
        </p>
        <div className="audience-paths" aria-label="Stakeholder pathways">
          <a href="#model">
            <small>FOR INVESTORS</small>
            <strong>Back staged proof and responsible expansion.</strong>
            <span aria-hidden="true">↗</span>
          </a>
          <a href="#architecture">
            <small>FOR PARTNERS</small>
            <strong>Collaborate on real projects, commercial services and opportunities.</strong>
            <span aria-hidden="true">↗</span>
          </a>
          <a href="#class-a">
            <small>FOR TALENT</small>
            <strong>Build the systems behind the next benchmark.</strong>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="closing-actions">
          <a
            className="button primary"
            href="/downloads/last-bench-master-profile.pdf"
            target="_blank"
            rel="noreferrer"
          >
            Open the PDF profile <span aria-hidden="true">↗</span>
          </a>
          <a className="button ghost" href="https://www.lastbenchbd.com">
            Visit lastbenchbd.com
          </a>
        </div>
        <footer>
          <div>
            <strong>LAST BENCH</strong>
            <p>Creating a lasting benchmark.</p>
          </div>
          <div>
            <span>ONLINE</span>
            <a href="https://www.lastbenchbd.com">www.lastbenchbd.com</a>
            <p>@lastbenchbd</p>
          </div>
          <div>
            <span>OFFICE</span>
            <p>Salam Heights, South Khulshi Road 1</p>
            <p>Chittagong 4000 · Lift 10</p>
          </div>
          <a className="back-top" href="#top">
            BACK TO TOP ↑
          </a>
        </footer>
      </section>
    </main>
  );
}
