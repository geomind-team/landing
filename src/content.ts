export const APP_URL = import.meta.env.VITE_APP_URL ?? 'https://geomind.team';
export const GITHUB_URL = 'https://github.com/geomind-team';

export const steps = [
  {
    title: 'Give it your files',
    text: 'Upload a brief and a demand series, then say in chat what you want.',
  },
  {
    title: 'Agents set the case and design',
    text: 'The agents set the case, then design and size a geothermal heating and cooling plant.',
  },
  {
    title: 'The digital twin checks it',
    text: 'Every design is checked with the GEMINI digital twin before the agents report it.',
  },
] as const;

export type Team = 'Project' | 'Case' | 'Design' | 'Analysis' | 'Support';

/** Every agent role, its team and its job, as the geomind package describes them. */
export const agents = [
  {
    name: 'Coordinator',
    team: 'Project',
    role: 'Routes each message: answers it directly, or chooses the loop and the agent.',
  },
  {
    name: 'ProjectLead',
    team: 'Project',
    role: "Plans the teams' work, writes each a brief, routes each failure to its owner and decides the end.",
  },
  {
    name: 'Reviewer',
    team: 'Project',
    role: "Runs gemini's checks on the final design and reviews what gemini cannot see.",
  },
  {
    name: 'Explainer',
    team: 'Project',
    role: 'Explains the verified design: capacities, schematic, costs, checks and each major decision.',
  },
  {
    name: 'CaseLead',
    team: 'Case',
    role: "Sets the case from the project's files: demand, site, requirements and time, with assumptions for what they lack.",
  },
  {
    name: 'Geoscientist',
    team: 'Case',
    role: 'Reads the reports for the ground, the reservoir, the brine and its gas, with the source of every value.',
  },
  {
    name: 'DesignLead',
    team: 'Design',
    role: 'Leads the design team, reviews the assembled plant, then sizes, checks and optimises it.',
  },
  {
    name: 'ProcessEngineer',
    team: 'Design',
    role: "Chooses the modules for the case's services, with a reason for each.",
  },
  {
    name: 'IntegrationEngineer',
    team: 'Design',
    role: 'Connects the chosen modules into one plant: ports, streams, boundaries and the flow diagram.',
  },
  {
    name: 'ReservoirEngineer',
    team: 'Design',
    role: 'Fills the reservoir side: doublets, spacing, flow, reservoir cooling and the brine limits.',
  },
  {
    name: 'WellEngineer',
    team: 'Design',
    role: 'Fills the wells: depth, well path and diameters, the pump and its setting depth.',
  },
  {
    name: 'EnergySystemsEngineer',
    team: 'Design',
    role: 'Fills the surface energy system: heat pump, chiller, boiler, storage, exchangers and network.',
  },
  {
    name: 'AnalysisLead',
    team: 'Analysis',
    role: 'Answers questions about a plant with numbers that come from gemini through tools.',
  },
  {
    name: 'Economist',
    team: 'Analysis',
    role: 'Costs a verified design with gemini, compares it and tests its uncertainty.',
  },
  {
    name: 'SupportLead',
    team: 'Support',
    role: 'Takes support requests from the other leads, routes each to a member and checks the result.',
  },
  {
    name: 'Curator',
    team: 'Support',
    role: "Keeps the general lessons of a run for each role, and the user's facts, as experience.",
  },
  {
    name: 'Summarizer',
    team: 'Support',
    role: 'Compresses older turns of a long chat into one summary.',
  },
] as const satisfies readonly { name: string; team: Team; role: string }[];

export const skills = [
  'calculator',
  'comparing-designs',
  'connectors',
  'designing-a-plant',
  'economics',
  'evaluating-a-module',
  'finding-sources',
  'gemini-units',
  'memory',
  'python',
  'reading-results',
  'report',
  'setting-the-case',
  'simulating-a-plant',
  'web-search',
  'working-in-a-team',
] as const;

export const loops = [
  {
    name: 'DesignLoop',
    text: 'Drives a design to a verified result: the design lead optimises, the reviewer checks, gemini decides.',
  },
  {
    name: 'CompareLoop',
    text: 'Designs each alternative on its own, verifies each, then compares them.',
  },
] as const;

/** Screens of the app with sample data, in both themes (public/screens/<id>-<theme>.webp). */
export const screens = [
  {
    id: 'overview',
    label: 'Overview',
    title: 'Five design steps in one place.',
    text: 'Case, plant, study, results and report: each step shows what it still needs.',
    alt: 'The project overview with five design steps, recent chats and the activity feed.',
  },
  {
    id: 'case',
    label: 'Chat and case',
    title: 'Talk to the agents, watch the case fill in.',
    text: 'The agent tree shows who did what, with tokens and cost; the case lists what is still missing.',
    alt: 'A chat with the Coordinator and a designer next to the case, which lists two missing values.',
  },
  {
    id: 'plant',
    label: 'Flowsheet',
    title: 'The plant as a flowsheet you can edit.',
    text: 'Modules from a palette, connected port to port, with the problems listed under the canvas.',
    alt: 'The flowsheet editor with a doublet connected to a heat exchanger and a problems list.',
  },
  {
    id: 'study',
    label: 'Studies',
    title: 'Heavy calculations run in the background.',
    text: 'Sensitivity, optimisation and size studies queue, run and open as results.',
    alt: 'The study list with a blocked sensitivity study and two finished studies.',
  },
  {
    id: 'results',
    label: 'Results',
    title: 'Results you can compare and adopt.',
    text: 'Levelised cost, capacities and emissions per design, and one click to make it the plant.',
    alt: 'The results page with the levelised cost of heat, heat capacity and CO2 of a design.',
  },
  {
    id: 'report',
    label: 'Report',
    title: 'A report, ready to send.',
    text: 'Pick the sections, preview them, export Markdown or PDF.',
    alt: 'The report editor with capacities, design and constraint check sections.',
  },
  {
    id: 'runs',
    label: 'Runs and logs',
    title: 'Every answer on the record.',
    text: 'Each run with its status, tokens and cost, and a full log behind it.',
    alt: 'The runs list with one finished run, its tokens and its cost.',
  },
] as const;

/** What the engine does on every run (gemini/engine, gemini/dispatch). */
export const engineFacts = [
  'Any time step, from 15 minutes to a day',
  'Time zones and daylight saving',
  'Two backends, the same numbers',
  'Bit-exact checkpoints',
  'Module health on replay',
  'Merit-order dispatch with a CO2 price',
  'Mass and energy balance for every module',
  'Parallel studies match serial ones',
] as const;

export const twin = [
  {
    name: 'Simulate',
    text: 'Run the plant over any period, at any time step, from the case demand.',
  },
  {
    name: 'Replay',
    text: 'Feed measured history through the plant, with checkpoints to resume from.',
  },
  { name: 'Live', text: 'Take updates on an external schedule as they arrive.' },
] as const;

/** GeoMind, counted from its source (backend 1.1.135, frontend 1.1.150, geomind 0.4.139). */
export const geomindStats = [
  { value: 17, label: 'agents in five teams' },
  { value: 16, label: 'skills' },
  { value: 95, label: 'API operations' },
  { value: 3048, label: 'automated tests' },
] as const;

/** GEMINI, counted from its source (version 0.6.35). */
export const geminiStats = [
  { value: 48, label: 'modules, 8 of them boundaries' },
  { value: 16, label: 'ready plant classes' },
  { value: 18, label: 'physics topics' },
  { value: 2957, label: 'automated tests' },
] as const;

export const equipment = [
  {
    group: 'Heat and cold',
    items: [
      'HeatPump',
      'HeatExchanger',
      'Boiler',
      'ElectricBoiler',
      'CHP',
      'Cooler',
      'AbsorptionUnit',
      'AdsorptionChiller',
      'ORC',
      'FlashTurbine',
    ],
  },
  {
    group: 'Subsurface',
    items: [
      'ProductionReservoir',
      'InjectionReservoir',
      'ProductionWell',
      'InjectionWell',
      'ThermalDecline',
      'BoreholeField',
      'DownholeHeatExchanger',
      'AquiferStorage',
    ],
  },
  {
    group: 'Pumps and gas',
    items: [
      'ESP',
      'InjectionPump',
      'CentrifugalPump',
      'CirculationPump',
      'LineShaftPump',
      'GasCompressor',
      'GasMakeup',
      'Flare',
    ],
  },
  {
    group: 'Fluid treatment',
    items: ['Separator', 'Degasser', 'Desander', 'Filter', 'InhibitorDosing', 'Blowdown'],
  },
  {
    group: 'Flow and control',
    items: ['Pipe', 'Valve', 'Mixer', 'Splitter', 'PressurizationTank', 'PIDController'],
  },
  { group: 'Storage', items: ['ThermalStorage', 'IceStorage'] },
] as const;

/** Each module's own description, from its docstring, and the model it names. */
export const moduleNotes: Record<string, { text: string; model: string }> = {
  HeatPump: {
    text: 'Electric vapour-compression heat pump; in cooling mode it is an electric chiller.',
    model: 'Carnot or Lorenz COP',
  },
  HeatExchanger: {
    text: 'Two-stream heat exchanger with thermal and fouling diagnostics.',
    model: '',
  },
  Boiler: {
    text: 'Auxiliary gas boiler with a thermal capacity limit, burning co-produced gas first.',
    model: '',
  },
  ElectricBoiler: {
    text: 'Auxiliary electric boiler with a thermal capacity limit; it has no gas ports.',
    model: '',
  },
  CHP: {
    text: 'Gas-engine combined heat and power unit heating a water circuit.',
    model: 'Willans line',
  },
  Cooler: {
    text: 'Dry or wet (evaporative) closed-circuit cooler rejecting heat to ambient air.',
    model: 'IAPWS-IF97',
  },
  AbsorptionUnit: {
    text: 'Single-effect water/LiBr absorption chiller or heat pump driven by hot water.',
    model: 'characteristic equation',
  },
  AdsorptionChiller: {
    text: 'Silica-gel/water adsorption chiller driven by hot water of 55 to 90 °C.',
    model: 'characteristic equation',
  },
  ORC: {
    text: 'Binary ORC plant: the brine heats the cycle, an air-cooled condenser rejects the rest.',
    model: 'Lorenz efficiency',
  },
  FlashTurbine: {
    text: 'Condensing steam turbine and generator fed with dry saturated steam from a separator.',
    model: 'IAPWS-IF97 · Baumann',
  },
  ProductionReservoir: { text: 'Aquifer supplying a production-well sandface stream.', model: '' },
  InjectionReservoir: { text: 'Aquifer receiving the injection-well sandface stream.', model: '' },
  ProductionWell: {
    text: 'Production-well pressure and temperature profile with integrity checks.',
    model: 'Darcy · Beggs–Brill',
  },
  InjectionWell: {
    text: 'Injection-well pressure and temperature profile with integrity checks.',
    model: 'Darcy · Beggs–Brill',
  },
  ThermalDecline: {
    text: 'Cold-front breakthrough and production temperature decline of a balanced doublet.',
    model: 'Gringarten–Sauty',
  },
  BoreholeField: {
    text: 'Closed-loop borehole field (ground-source heat pump field or BTES), lumped ground.',
    model: '',
  },
  DownholeHeatExchanger: {
    text: "Deep coaxial closed-loop heat exchanger with Ramey's quasi-steady rock resistance.",
    model: 'Ramey',
  },
  AquiferStorage: {
    text: 'Balanced ATES well pair storing heat in a warm and cold in a cold aquifer store.',
    model: '',
  },
  ESP: {
    text: 'Electrical submersible pump installed inside a production well.',
    model: 'TNO polynomial · affinity laws',
  },
  InjectionPump: {
    text: 'Raises brine pressure with a simple hydraulic-power estimate.',
    model: '',
  },
  CentrifugalPump: {
    text: 'Centrifugal booster or circulation pump with affinity-law speed control.',
    model: 'affinity laws',
  },
  CirculationPump: {
    text: 'Pump that sets the flow of a closed circuit and draws the electricity for it.',
    model: '',
  },
  LineShaftPump: {
    text: 'Downhole multistage pump driven by a surface motor through a line shaft.',
    model: 'TNO polynomial',
  },
  GasCompressor: {
    text: 'Electric compressor raising the gas from a degasser or separator to a pressure setpoint.',
    model: '',
  },
  GasMakeup: { text: 'A mixer of co-produced gas and grid gas in front of a burner.', model: '' },
  Flare: {
    text: 'Flare burning its inlet gas, with the CO2 and methane its composition gives.',
    model: '',
  },
  Separator: {
    text: 'Flash separator: pressurised geofluid flashes to the separator pressure and splits.',
    model: 'IAPWS-IF97',
  },
  Degasser: {
    text: 'Degasser that removes a share of the inlet free gas and applies a pressure loss.',
    model: '',
  },
  Desander: {
    text: 'Hydrocyclone desander removing a constant share of the produced sand.',
    model: '',
  },
  Filter: {
    text: 'Filter with a quadratic clean-filter pressure loss and a clogging alarm.',
    model: '',
  },
  InhibitorDosing: {
    text: 'Scale or corrosion inhibitor injection proportional to the treated mass flow.',
    model: '',
  },
  Blowdown: { text: 'Continuous blowdown: bleeds a set share of the feed to drain.', model: '' },
  Pipe: {
    text: 'Surface pipeline carrying a single-phase liquid, with friction, elevation and heat loss.',
    model: 'Darcy–Weisbach',
  },
  Valve: {
    text: 'Control valve throttling a liquid stream; isenthalpic, so the temperature is unchanged.',
    model: 'IEC 60534',
  },
  Mixer: { text: 'Adiabatic tee mixing two streams of one fluid into a single outlet.', model: '' },
  Splitter: {
    text: 'Ideal tee dividing a feed into two branches at the commanded mass-flow split.',
    model: '',
  },
  PressurizationTank: {
    text: 'Pressure-maintenance vessel holding a closed circuit at its pressure setpoint.',
    model: '',
  },
  PIDController: {
    text: 'Discrete PID controller with output limits and clamping anti-windup; no fluid ports.',
    model: 'ISA PID',
  },
  ThermalStorage: {
    text: 'Fully mixed hot or chilled water tank with charge and discharge circuits.',
    model: '',
  },
  IceStorage: {
    text: 'Lumped ice store for cooling: a glycol coil freezes or melts a fixed mass of water.',
    model: '',
  },
};

export const grids = [
  'ElectricityGrid',
  'GasGrid',
  'HeatingGrid',
  'CoolingGrid',
  'WasteGrid',
  'ChemicalGrid',
  'Atmosphere',
  'Formation',
] as const;

export const plants = [
  'Doublet',
  'DoubletHeatPlant',
  'NodalDoublet',
  'MultiWellPlant',
  'ATESPlant',
  'HeatingPlant',
  'HeatingCoolingPlant',
  'HeatingFullCoolingPlant',
  'HeatingAbsorptionCoolingPlant',
  'HeatingHeatPumpCoolingPlant',
  'HeatingSubstation',
  'CoolingSubstation',
  'ParallelExchangerPlant',
  'BoilerChpPlant',
  'DistrictEnergyPlant',
  'DistrictNetwork',
] as const;

/** The study kinds, titled as gemini titles them. */
export const studyKinds = [
  {
    id: 'run',
    method: 'every time step',
    title: 'Run the design',
    text: 'Simulates the plant over the whole period: what it delivers, costs and emits, and whether the requirements are met.',
  },
  {
    id: 'minimize',
    method: 'differential evolution + local polish',
    title: 'Find the best design',
    text: 'Searches the open ranges and choices for the design with the lowest value of one figure, such as the cost of heat.',
  },
  {
    id: 'evolve',
    method: 'NSGA-II · Pareto front',
    title: 'Find the best structure',
    text: 'A genetic algorithm picks equipment and alternatives; with several figures it gives the designs where none can improve without another getting worse.',
  },
  {
    id: 'sample',
    method: 'Monte Carlo · p5, p50, p95',
    title: 'Test the uncertainty',
    text: 'Draws the uncertain inputs at random, runs each draw and reports the average and the range most draws fall in.',
  },
  {
    id: 'sensitivity',
    method: 'one at a time · tornado',
    title: 'Rank what matters most',
    text: 'Moves each uncertain input to its low and high value, one at a time, and ranks them by effect.',
  },
  {
    id: 'size',
    method: 'physics-based first sizing',
    title: 'Size the equipment',
    text: 'Sets equipment capacity from the demand, so every study starts from a sensible design.',
  },
] as const;

export const kpis = [
  'CAPEX',
  'OPEX',
  'Annualised cost',
  'LCOH',
  'LCOC',
  'LCTS',
  'NPV',
  'Payback',
  'CO2 emitted',
  'Methane emitted',
  'Heating coverage',
  'Cooling coverage',
  'COP',
  'Peak heat',
  'Peak cold',
  'Electricity bought',
  'Electricity sold',
  'Gas bought',
] as const;

export const physics = [
  'chemistry',
  'combustion',
  'corrosion',
  'cycles',
  'diagnostics',
  'energy',
  'erosion',
  'fluid',
  'gas',
  'geometry',
  'ground',
  'heat transfer',
  'hydraulics',
  'psychrometrics',
  'pumps',
  'refrigeration',
  'separation',
  'steam',
] as const;

/** Standards and correlations named in gemini's physics and modules. */
export const standards = [
  'IAPWS-IF97',
  'NORSOK M-506',
  'de Waard–Lotz',
  'DNV RP O501',
  'API RP 14E',
  'IEC 60534',
  'Darcy–Weisbach',
  'Swamee–Jain',
  'Beggs–Brill',
  'Gringarten–Sauty',
  'Ramey',
  'Willans line',
  "Henry's law",
  'Carnot and Lorenz COP',
] as const;

export const guarantees = [
  {
    title: 'No hidden defaults',
    text: 'A value the user must decide is never filled in: a missing value is an error with its path.',
  },
  {
    title: 'Every value has a unit',
    text: 'Values travel as value and unit and convert automatically; free text like "150 m3/h" is refused.',
  },
  {
    title: 'Balances close',
    text: 'Mass and energy balances are checked on every run, and requirements give a clear verdict.',
  },
  {
    title: 'Failing designs rank last',
    text: 'In every search, a design that misses a requirement ranks after every design that meets them.',
  },
] as const;
