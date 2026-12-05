import { useRef } from 'react';
import { AgentGraph } from './AgentGraph';
import { ChatDemo } from './ChatDemo';
import { APP_URL, GITHUB_URL } from './content';
import { vars } from './hooks';
import { Features } from './Features';
import { CodeDemo } from './CodeDemo';
import { CtaFlow } from './CtaFlow';
import { Count } from './Gemini';
import { Craft } from './Craft';
import { Equipment, Figures, GeminiStats, PlantMarquee, Studies, Superstructure } from './Gemini';
import { Guardrails } from './Guardrails';
import { Journey } from './Journey';
import { Platform } from './Platform';
import { Stack } from './Stack';
import { Anatomy } from './Anatomy';
import { Speed } from './Speed';
import { Compiler } from './Compiler';
import { Evolve } from './Evolve';
import { engineFacts, geomindStats } from './content';
import { Header } from './Header';
import { HeroScene } from './HeroScene';
import { Loops } from './Loops';
import { Marquee } from './Marquee';
import { Logo } from './Logo';
import { Showcase } from './Showcase';
import { Steps } from './Steps';
import { TwinChart } from './TwinChart';
import { useMotion } from './useMotion';

const Arrow = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" className="arrow">
    <path d="M3 8h9M8.500 4l4 4-4 4" />
  </svg>
);

export function App() {
  useMotion();
  const ctaCard = useRef<HTMLDivElement>(null);

  return (
    <>
      <Header />

      <main id="top">
        <section className="hero slide">
          <div className="hero-glow g1" aria-hidden="true" />
          <div className="hero-glow g2" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="pill">
                <span className="pulse" />
                Geothermal heating and cooling
              </p>
              <h1>
                Design a geothermal plant by <span className="grad">talking to agents.</span>
              </h1>
              <p className="lead">
                Give GeoMind a brief and a demand series. AI agents set the case, design and size a
                plant, check it with the GEMINI digital twin and report the result.
              </p>
              <div className="actions">
                <a className="button" href={APP_URL}>
                  Open the app <Arrow />
                </a>
                <a className="button ghost" href="#app">
                  See the app
                </a>
              </div>
              <ol className="flow-steps" aria-label="The five design steps">
                {['Case', 'Plant', 'Study', 'Results', 'Report'].map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="hero-stage">
              <div className="stage-clip">
                <HeroScene />
              </div>
              <ChatDemo />
            </div>
          </div>
        </section>

        <Marquee />

        <section id="stack" className="section slide">
          <div className="container stack-grid">
            <div className="intro left" data-reveal>
              <p className="eyebrow">Two products, one stack</p>
              <h2>Agents that design. A twin that checks.</h2>
              <p className="sub">
                GeoMind is the workspace and the team of agents you talk to. GEMINI is the
                geothermal digital twin underneath: the physics, the plants and the studies. The
                agents never guess a number; they ask GEMINI.
              </p>
              <div className="chapter-links">
                <a href="#geomind" className="chapter-link geo">
                  <span className="mono">01</span>
                  <strong>GeoMind</strong>
                  <span>The agent workspace</span>
                </a>
                <a href="#gemini" className="chapter-link gem">
                  <span className="mono">02</span>
                  <strong>GEMINI</strong>
                  <span>The digital twin</span>
                </a>
              </div>
            </div>
            <div data-reveal>
              <Stack />
            </div>
          </div>
        </section>

        {/* ================= Chapter 01: GeoMind ================= */}
        <section id="geomind" className="chapter geo slide">
          <div className="container">
            <div className="chapter-head" data-reveal>
              <span className="chapter-num" aria-hidden="true">
                01
              </span>
              <div>
                <p className="eyebrow">Chapter one</p>
                <h2 className="chapter-title">
                  <span className="grad">GeoMind</span>, the agent workspace
                </h2>
                <p className="sub">
                  A design office in your browser: seventeen agents, the five design steps, and you
                  in control of every value that goes in.
                </p>
              </div>
            </div>
            <ul className="stats">
              {geomindStats.map((s, i) => (
                <li key={s.label} data-reveal style={vars({ i })}>
                  <strong>
                    <Count to={s.value} />
                  </strong>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="app" className="section slide">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">The app</p>
              <h2>One workspace for the whole design.</h2>
              <p className="sub">The chat, the case, the plant, the studies and the report.</p>
            </div>
            <div data-reveal>
              <Showcase />
            </div>
          </div>
        </section>

        <section id="how" className="section alt slide">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">How it works</p>
              <h2>From a brief to a checked design.</h2>
            </div>
            <Steps />
          </div>
        </section>

        <section id="journey" className="section long">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">The five design steps</p>
              <h2>A design, step by step.</h2>
              <p className="sub">Scroll through one design, from the case to the report.</p>
            </div>
            <Journey />
          </div>
        </section>

        <section id="agents" className="section alt slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Agents</p>
              <h2>An engineering team of seventeen agents.</h2>
              <p className="sub">
                Five teams, each with a lead, the way a real design office works.
              </p>
            </div>
            <div data-reveal>
              <AgentGraph />
            </div>
          </div>
        </section>
        <section id="loops" className="section slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Loops</p>
              <h2>Two loops drive every design.</h2>
              <p className="sub">
                One drives a design to a verified result, the other designs each alternative and
                compares them.
              </p>
            </div>
            <Loops />
          </div>
        </section>

        <section id="trust" className="section alt slide">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">Guardrails</p>
              <h2>Every value has a source. Nothing is guessed.</h2>
              <p className="sub">
                The agents look for a value in a fixed order: what you said, your files, the
                knowledge base, your connectors, and only then they ask you.
              </p>
            </div>
            <Guardrails />
          </div>
        </section>

        <section id="features" className="section slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Features</p>
              <h2>Everything a design needs, in one workspace.</h2>
            </div>
            <Features part={1} />
          </div>
        </section>
        <section id="features-2" className="section alt slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">More features</p>
              <h2>Reports, connectors, knowledge and the record of every run.</h2>
            </div>
            <Features part={2} />
          </div>
        </section>
        <section id="features-3" className="section slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Tools and teams</p>
              <h2>Tools for the agents, projects for the team.</h2>
            </div>
            <Features part={3} />
          </div>
        </section>

        <section id="platform" className="section alt slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Under the hood</p>
              <h2>Built like production software, because it is.</h2>
              <p className="sub">
                A typed API, workers that survive a restart and a live stream of every step.
              </p>
            </div>
            <Platform part="arch" />
          </div>
        </section>
        <section id="quality" className="section slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Engineering</p>
              <h2>Tested, evaluated and kept in check.</h2>
            </div>
            <Platform part="detail" />
          </div>
        </section>

        {/* ================= Chapter 02: GEMINI ================= */}
        <section id="gemini" className="chapter gem slide">
          <div className="container">
            <div className="chapter-head" data-reveal>
              <span className="chapter-num" aria-hidden="true">
                02
              </span>
              <div>
                <p className="eyebrow">Chapter two</p>
                <h2 className="chapter-title">
                  <span className="grad">GEMINI</span>, the digital twin
                </h2>
                <p className="sub">
                  The physics and engine library under GeoMind: composable geothermal equipment,
                  plants built from data and one engine for every study. It is the source of truth
                  for plant, case, units and economics.
                </p>
              </div>
            </div>
            <GeminiStats />
          </div>
        </section>

        <section id="code" className="section gem-sec slide">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">A Python library</p>
              <h2>A plant in a few lines.</h2>
              <p className="sub">
                <span className="mono">import gemini as gm</span>: real calls from GEMINI&apos;s
                guide and examples.
              </p>
            </div>
            <div data-reveal>
              <CodeDemo />
            </div>
          </div>
        </section>
        <section id="anatomy" className="section alt gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Inside a module</p>
              <h2>A module is a pure function, with ports.</h2>
              <p className="sub">
                Real source from GEMINI: ports in, one forward(), ports out. The same code runs on
                one value, a whole year of rows or a traced graph.
              </p>
            </div>
            <div data-reveal>
              <Anatomy />
            </div>
          </div>
        </section>
        <section id="speed" className="section gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Speed</p>
              <h2>A year, hour by hour, in a fraction of a second.</h2>
              <p className="sub">Measured on our server with GEMINI’s own benchmark.</p>
            </div>
            <div data-reveal>
              <Speed />
            </div>
          </div>
        </section>
        <section id="compiler" className="section alt gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">The compiler</p>
              <h2>A plant becomes one computation graph.</h2>
              <p className="sub">
                Traced once, simplified, cached, then run on whole arrays: the reason a year takes
                milliseconds.
              </p>
            </div>
            <div data-reveal>
              <Compiler />
            </div>
          </div>
        </section>
        <section id="evolve" className="section gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Genetic search</p>
              <h2>Structure and sizes, searched together.</h2>
              <p className="sub">
                An NSGA-II genetic algorithm finds the designs where cost and CO2 cannot both
                improve.
              </p>
            </div>
            <div data-reveal>
              <Evolve />
            </div>
          </div>
        </section>

        <section id="equipment" className="section alt gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Equipment</p>
              <h2>Composable equipment, from the reservoir to the grid.</h2>
            </div>
            <div data-reveal>
              <Equipment />
            </div>
          </div>
        </section>
        <section id="plants" className="section gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Plants</p>
              <h2>Sixteen plants, and every structure in between.</h2>
              <p className="sub">
                Start from a single doublet or a full district energy plant, or let the search
                choose from a superstructure.
              </p>
            </div>
            <PlantMarquee />
            <div data-reveal>
              <Superstructure />
            </div>
          </div>
        </section>

        <section id="twin" className="section alt gem-sec slide">
          <div className="container">
            <div className="twin-grid">
              <div className="intro" data-reveal>
                <p className="eyebrow">The engine</p>
                <h3 className="h3-big">One engine, four ways to run</h3>
                <p className="sub">
                  Simulate a period, replay measured history, take live updates on an external
                  schedule, or resume from a checkpoint. Start and end at any time step.
                </p>
                <ul className="engine-facts">
                  {engineFacts.map((f, i) => (
                    <li key={f} style={vars({ i })}>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div data-reveal>
                <TwinChart />
              </div>
            </div>
          </div>
        </section>

        <section id="studies" className="section gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Studies</p>
              <h2>Studies that answer real questions.</h2>
              <p className="sub">
                Six kinds of study, plus calibration that fits a plant to measured data. In every
                search, a design that misses a requirement ranks after every design that meets them.
              </p>
            </div>
            <Studies />
          </div>
        </section>

        <section id="physics" className="section alt gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Figures and physics</p>
              <h2>Numbers you can defend.</h2>
              <p className="sub">Every figure with its unit, every module with its model.</p>
            </div>
            <Figures part="figures" />
          </div>
        </section>
        <section id="guarantees" className="section gem-sec slide">
          <div className="container">
            <div className="intro compact" data-reveal>
              <p className="eyebrow">Guarantees</p>
              <h2>Built to be trusted.</h2>
            </div>
            <Figures part="guarantees" />
            <ul className="pkg" data-reveal>
              <li>
                <strong>Python 3.11 to 3.14</strong>
                <span>Apache-2.0</span>
              </li>
              <li>
                <strong>5 core dependencies</strong>
                <span className="mono">numpy · scipy · pandas · pydantic · pytz</span>
              </li>
              <li>
                <strong>10 JSON schemas</strong>
                <span>case, plant, study, economics and more</span>
              </li>
              <li>
                <strong>39 error codes</strong>
                <span>each one names the path it is about</span>
              </li>
            </ul>
          </div>
        </section>

        <section id="craft" className="section alt slide">
          <div className="container">
            <div className="intro" data-reveal>
              <p className="eyebrow">This page</p>
              <h2>This page is part of the demo.</h2>
              <p className="sub">
                The same care that went into the app went into the page you are reading.
              </p>
            </div>
            <Craft />
          </div>
        </section>

        <section className="section slide">
          <div className="container">
            <div className="hack" data-reveal>
              <p className="eyebrow">The competition</p>
              <h2>Built for the SPE Europe Energy GeoHackathon.</h2>
              <p>
                GeoMind is the team&apos;s entry to the SPE Europe Energy GeoHackathon on the GEMINI
                geothermal digital twin. The product is general, geothermal first; the competition
                is one example input.
              </p>
            </div>
          </div>
        </section>

        <section className="cta slide">
          <CtaFlow card={ctaCard} />

          <div className="container">
            <div ref={ctaCard} className="cta-card">
              <p className="eyebrow">Your turn</p>
              <h2>
                Try it on <span className="grad">your own case.</span>
              </h2>
              <p className="lead-sm">
                Open an example project without an account, or sign up and bring your own model.
              </p>
              <div className="actions center">
                <a className="button big" href={APP_URL}>
                  Open the app <Arrow />
                </a>
                <a className="button ghost big" href={GITHUB_URL}>
                  View on GitHub
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container bar">
          <span className="brand">
            <Logo size={22} />
            GeoMind
          </span>
          <span>Designed with agents, checked by a digital twin.</span>
          <a href={GITHUB_URL}>GitHub</a>
        </div>
      </footer>
    </>
  );
}
