/* Project pages. Every claim traces to the project's own report, drawing or data. */
export interface Pic { src: string; alt: string; w: number; h: number; cap?: string }
export type Block =
  | { t: 'text'; h: string; p: string[] }
  | ({ t: 'img'; as: 'full' | 'wide' | 'paper' } & Pic)
  | { t: 'pair'; crop?: boolean; items: Pic[] }
  | { t: 'video'; src: string; poster: string; alt: string; w: number; h: number; tall?: boolean }
  | { t: 'live'; id: 'streets' | 'growth' | 'forest' | 'cover' };
export interface Work {
  slug: string; title: string; field: string; lead: string; facts: [string, string][];
  thumb: string; alt: string; contain?: boolean; light?: boolean; links?: [string, string][]; blocks: Block[]; credit?: string;
}
const W = '/work/';
export const work: Work[] = [
  {
    slug: 'aether-urban', title: 'Aether Urban', field: 'Spatial analysis',
    thumb: W + 'streets-thumb.webp', alt: 'Streets around Pettah, Colombo, lifted by walking time', light: true,
    lead: 'A planner asks a question about Colombo in plain words. The answer comes back as a map.',
    facts: [['Team', 'Three people, University of Moratuwa'], ['Built with', 'Python, FastAPI, GeoPandas, OSMnx, NetworkX'], ['Study area', 'Colombo Municipal Council']],
    links: [['Source code', 'https://github.com/miralamendra/Aether-Urban']],
    blocks: [
      { t: 'live', id: 'streets' },
      { t: 'text', h: 'Walking time, measured on the street', p: ['A circle on a map says everyone within 800 metres can reach the market. The street network is less generous: canals, railways and walls send people the long way round.', 'The map above follows the streets of Colombo at 4.8 kilometres an hour. Choose another corner to start from and the reachable area is worked out again.'] },
      { t: 'text', h: 'A question, a tool, a result', p: ['In Aether Urban a language model decides which spatial tool a question needs. It never works out the numbers itself. Counts, areas and routes come from Python running on the project data.', 'The prototype covers walking access, land use, building condition and zoning checks, and exports any result for use in QGIS or ArcGIS.'] },
      { t: 'img', as: 'wide', src: W + 'aether-ui.webp', alt: 'Conversation panel beside a satellite map of Colombo in the Aether Urban prototype', w: 1600, h: 900 },
    ],
    credit: 'Street data © OpenStreetMap contributors, available under the Open Database Licence. The walking map leaves out crossing delays and closures.',
  },
  {
    slug: 'ragama-market', title: 'Fast flow, slow flow', field: 'Urban design',
    thumb: W + 'ragama-aerial.webp', alt: 'Aerial view of the proposed Ragama market with roof gardens and courts',
    lead: 'A market between Ragama railway station and the teaching hospital, planned for people in a hurry and people who have to wait.',
    facts: [['Role', 'Individual studio proposal'], ['Site', '3.7 acres, Ragama'], ['Scope', 'Analysis, master plan, financing']],
    blocks: [
      { t: 'img', as: 'full', src: W + 'ragama-street.webp', alt: 'Visitors walking through the arcades and stalls of the proposed market', w: 2125, h: 1231 },
      { t: 'text', h: 'Two speeds on one street', p: ['Commuters cross Ragama to catch a train. Hospital visitors stay for hours. Today both share the same narrow ground with traffic, traders and the flyover.', 'The proposal separates them by level. The ground floor gives commuters short, direct routes past quick shops. An upper terrace links the station to the hospital with shade, seating and places to wait.'] },
      { t: 'img', as: 'paper', src: W + 'ragama-plan.webp', alt: 'Plan of the market showing three pavilions around a court, linked to the railway station and the hospital', w: 2000, h: 1619 },
      { t: 'text', h: 'Starting from water and heat', p: ['The site sits at the edge of a wetland. Surface temperature, flood vulnerability and drainage were mapped before any building was placed, and they set what could be built where.', 'The lowest corner became a rain garden. The open ground to the north holds a weekly fair, with parking on other days.'] },
      { t: 'pair', crop: true, items: [
        { src: W + 'ragama-landuse.webp', alt: 'Land use in Ragama: commercial spine, wetland, institutions and housing', w: 1100, h: 974, cap: 'Land use' },
        { src: W + 'ragama-heat.webp', alt: 'Land surface temperature around Ragama', w: 1100, h: 1100, cap: 'Surface temperature' },
        { src: W + 'ragama-flood.webp', alt: 'Flood vulnerability index around Ragama', w: 1100, h: 1100, cap: 'Flood vulnerability' },
      ] },
      { t: 'img', as: 'paper', src: W + 'ragama-axon.webp', alt: 'Axonometric drawing of the market blocks, terraces and rain garden', w: 2200, h: 1345 },
      { t: 'img', as: 'full', src: W + 'ragama-aerial.webp', alt: 'Aerial view of the proposed market beside the railway', w: 2125, h: 1227 },
    ],
    credit: 'Student proposal. Visualisations show design intent.',
  },
  {
    slug: 'urban-growth', title: 'How a province grows', field: 'Simulation and research',
    thumb: W + 'growth-thumb.webp', alt: 'Dot map of built-up land in the Western Province', light: true,
    lead: 'An agent-based model of the Western Province that asks how much urban growth organises itself, and where planning has to step in.',
    facts: [['Role', 'First of three authors'], ['Presented', 'IOCUS 2026, MDPI Sciforum'], ['Method', 'Agent-based modelling in Python']],
    links: [['Read the paper', 'https://sciforum.net/paper/30979']],
    blocks: [
      { t: 'live', id: 'growth' },
      { t: 'text', h: 'From 143 to 787 square kilometres', p: ['That is how far the built-up area of the province spread between 1990 and 2025. It did not spread evenly. Shops gathered near transport corridors, density built up around existing towns, and ribbons of development followed the main roads.', 'The model gives simulated agents three rules, based on the behaviour of the organism Physarum polycephalum. They move towards places with stronger attraction, reinforce the places they return to, and let weak pressure fade.'] },
      { t: 'text', h: 'What the model explains, and what it misses', p: ['Starting from the towns of 1990, the model placed 49 percent of the growth that was later observed, with a Figure of Merit of 0.428 and a Kappa value of 0.574. Agreement is strongest around Colombo and along the corridors. Closeness to roads carried the most weight.', 'Of the growth it missed, 62 percent lies in isolated fragments. Those scattered places follow a different logic, and they are where closer local study and regulation may be needed.'] },
    ],
    credit: 'Miral Seneviratne, N.B.S. Madusanka and Priyanwada I. Singhapathirana, Department of Town and Country Planning, University of Moratuwa. Maps redrawn from the conference poster.',
  },
  {
    slug: 'coexistence', title: 'Shared ground', field: 'Research',
    thumb: W + 'land-family.webp', alt: 'A family of elephants walking through grassland',
    lead: 'Research on how children in Sri Lanka can learn to live alongside elephants.',
    facts: [['Role', 'Research Assistant, 2026 to now'], ['With', 'Sustainable Coexistence Research & Education Network, University of Moratuwa'], ['Status', 'In development']],
    blocks: [
      { t: 'img', as: 'full', src: W + 'land-herd.webp', alt: 'An elephant calf walking between two adults in morning light', w: 1920, h: 800 },
      { t: 'text', h: 'The same forests, tanks and fields', p: ['In the dry zone, people and elephants depend on the same land. Children grow up beside elephants, yet few lessons explain how a wild elephant behaves or how to keep a safe distance.', 'A child cannot practise meeting an elephant in real life. This research asks whether an interactive story can help, by letting children notice signs, make decisions and see what follows.'] },
      { t: 'img', as: 'wide', src: W + 'land-home.webp', alt: 'A village home among trees in early light', w: 1920, h: 800 },
      { t: 'text', h: 'A landscape built from fieldwork', p: ['The terrain, vegetation and settlement layout come from a field visit to villages, paddy fields and tanks next to elephant habitat in the Galgamuwa area.', 'I build the environment and work on the study that will ask what children take away from it. No results have been published yet.'] },
      { t: 'img', as: 'wide', src: W + 'land-path.webp', alt: 'A red earth track through woodland with sunlight between the trees', w: 1920, h: 800 },
      { t: 'img', as: 'full', src: W + 'land-dusk.webp', alt: 'A watch hut and a tall tree over the paddy at dusk', w: 1920, h: 800 },
    ],
    credit: 'The images are computer-generated scenes made for the research.',
  },
  {
    slug: 'forest-cover', title: 'Ninety years of forest', field: 'Environmental mapping',
    thumb: W + 'forest-thumb.webp', alt: 'Dot map of forest cover in Sri Lanka',
    lead: 'Forest cover across Sri Lanka, decade by decade, read alongside the places elephants live.',
    facts: [['Role', 'Individual mapping study'], ['Data', 'HILDA+ land cover, 1 km resolution'], ['Period', '1929 to 2019']],
    blocks: [
      { t: 'live', id: 'forest' },
      { t: 'text', h: 'Less forest, in smaller pieces', p: ['The study maps forest at ten points between 1929 and 2019. The total shrinks, and what remains breaks apart. In the map of the north below, dense forest is light green and open forest is dark green.', 'For elephants the gaps matter as much as the loss. When forest is divided, the routes between its parts run through farms and villages.'] },
      { t: 'img', as: 'wide', src: W + 'forest-now.webp', alt: 'Forest in northern Sri Lanka today: dense forest in light green, open forest in dark green', w: 1600, h: 1274 },
      { t: 'text', h: 'What comes next', p: ['The study ends with a proposal: classify present forest types, overlay recorded encounters between people and elephants, and look for the conditions they have in common.'] },
    ],
    credit: 'Forest maps derived from the HILDA+ global land use change dataset.',
  },
  {
    slug: 'dambulla', title: 'Twenty years around Dambulla', field: 'Remote sensing',
    thumb: W + 'dambulla-2020.webp', alt: 'Land cover map of the Dambulla region in 2020', contain: true, light: true,
    lead: 'Five land cover maps, five years apart, showing a market town spreading into its fields.',
    facts: [['Team', 'Studio group, ecology'], ['My part', 'Vegetation change, land fragmentation, flood simulation'], ['Period', '2000 to 2020']],
    blocks: [
      { t: 'live', id: 'cover' },
      { t: 'text', h: 'Reading the change', p: ['Built-up land first follows the main roads, then fills the space between them. Around the town it moves into paddy and bare land, while larger blocks of vegetation hold on the eastern side.', 'Each map sorts the land into vegetation, paddy, bare land, water and built-up areas, so one year can be compared with the next.'] },
    ],
    credit: 'Combined studio, Department of Town and Country Planning, University of Moratuwa. Recoloured for this site.',
  },
  {
    slug: 'moratuwa-3d', title: 'Moratuwa above the sea', field: '3D mapping',
    thumb: W + 'moratuwa.webp', alt: 'Three-dimensional model of University of Moratuwa buildings coloured by roof height',
    lead: 'A 3D model of the University of Moratuwa that measures every roof from sea level.',
    facts: [['Type', 'Interactive web model'], ['Data', 'University elevation model, OpenStreetMap roads'], ['Area', 'University of Moratuwa campus']],
    links: [['Open the model', 'https://miralamendra.github.io/UOM---Roof-levels-above-MSL/'], ['Source code', 'https://github.com/miralamendra/UOM---Roof-levels-above-MSL']],
    blocks: [
      { t: 'img', as: 'full', src: W + 'moratuwa.webp', alt: 'The campus in 3D with the highest rooftops above sea level shown in orange', w: 1700, h: 1076 },
      { t: 'text', h: 'The highest roof may have the fewest floors', p: ['The campus sits on a slope. A low building at the top can reach higher above sea level than a tall one at the bottom, which matters when a height limit is set from sea level.', 'The model adds each building to the ground beneath it. Set a limit and every roof above it stands out.'] },
    ],
    credit: 'Roads © OpenStreetMap contributors.',
  },
  {
    slug: 'last-light', title: 'Last Light', field: 'Film',
    thumb: W + 'last-light.webp', alt: 'Stars seen between dark branches',
    lead: 'A walk through trees at night that ends by looking up.',
    facts: [['Type', 'Environment film'], ['Length', '19 seconds']],
    blocks: [
      { t: 'video', src: '/film/last-light.mp4', poster: W + 'last-light.webp', alt: 'A slow walk through night woodland, then stars between the branches', w: 1600, h: 666 },
      { t: 'text', h: 'Time for the eyes to adjust', p: ['The film starts low in the grass, where there is almost nothing to see. It gives the viewer time to find the trees and the edge of the canopy before the camera lifts to the sky.'] },
    ],
  },
  {
    slug: 'four-dimensions', title: 'Four dimensions', field: 'Creative coding',
    thumb: W + 'cube.webp', alt: 'A projected hypercube drawn in lines',
    lead: 'A four-dimensional cube, turned and projected until it fits on a screen.',
    facts: [['Type', 'Coded animation'], ['Built with', 'Python']],
    blocks: [
      { t: 'video', tall: true, src: '/film/hypercube.mp4', poster: W + 'cube.webp', alt: 'A rotating hypercube animation', w: 720, h: 1280 },
      { t: 'text', h: 'A shadow of a shadow', p: ['A hypercube cannot be seen directly. The code rotates it in four dimensions and projects it down to the flat screen. The inner cube seems to turn inside out, although in four dimensions its edges never change length.'] },
    ],
  },
  {
    slug: 'print', title: 'Posters and invitations', field: 'Graphic design',
    thumb: W + 'print-thumb.webp', alt: 'Cricket match poster with a batter in shadow',
    lead: 'Print work for university events, from a drum concert to a cricket match.',
    facts: [['Type', 'Posters, banners, invitations'], ['For', 'Events at the University of Moratuwa']],
    blocks: [
      { t: 'pair', items: [
        { src: W + 'print-wadaiko.webp', alt: 'Poster for a Japanese taiko drum performance', w: 1400, h: 1980, cap: 'Wadaiko concert' },
        { src: W + 'print-cricket.webp', alt: 'Poster with a batter in shadow and the words Are you ready', w: 1400, h: 1750, cap: 'Student society cricket match' },
      ] },
      { t: 'text', h: 'One idea, many sizes', p: ['The Wadaiko artwork had to work as a poster, a tall banner, volunteer cards and small labels. The lettering and the drummers stay the same and move to suit each shape.', 'I co-led editing for the department event Sankalana in 2023 and led it in 2024, including its invitations and promotional video.'] },
      { t: 'pair', items: [
        { src: W + 'print-sankalana.webp', alt: 'Sinhala invitation for Sankalana set on textured paper', w: 1200, h: 1799, cap: 'Sankalana invitation' },
        { src: W + 'print-banner.webp', alt: 'Tall banner version of the Wadaiko artwork', w: 900, h: 2250, cap: 'Wadaiko banner' },
      ] },
    ],
  },
];

/* The rest, as a plain list. */
export const more: { group: string; items: [string, string][] }[] = [
  { group: 'Planning and design', items: [
    ['Badulla city centre', 'Street centrality and visibility analysis, with a team proposal for public space'],
    ['Dambulla transit hub', 'A stop for travellers and a park for residents'],
    ['Dambulla recreation plan', 'Team proposal for a 17-hectare site'],
    ['Thambuttegama development plan', 'Concept maps and 3D views made during an internship'],
    ['Hathbodiyawatta resettlement', 'Compensation framework for a team planning exercise'],
    ['Rawathawaththa land readjustment', 'Team plan that pools plots to make room for streets and open space'],
    ['Kurunegala thermal comfort', 'Team proposal for shade, linear parks and gardens'],
    ['Kalutara park selection', 'Comparing locations with explicit weights'],
  ] },
  { group: 'Movement and access', items: [
    ['Desire Path Lab', 'A simulation of how shortcuts appear as people cross a site'],
    ['Route 120 bus stops', 'Gaps along the Colombo to Piliyandala route, studied by a team of three'],
    ['Western Province road network', 'An interactive map of the streets that carry the most shortest routes'],
    ['Road safety in the Western Province', 'Team study of pedestrian vulnerability'],
    ['Transit development potential', 'Team analysis of built-up land, roads and terminals'],
    ['UrbanPulse', 'Team prototype that routes a resident’s report to the right authority'],
  ] },
  { group: 'Environment and land', items: [
    ['Welioya field mapping', 'More than 100 acres of cultivated land surveyed by GPS with a field team'],
    ['Urban heat and tree cover', 'Sky view from the street, with and without the canopy'],
    ['Colombo air quality', 'Satellite aerosols beside fine particles near the ground'],
    ['Western Region flood exposure', 'Team model of growth and flooding'],
    ['Stormwater flow', 'Rainfall through a drainage network, modelled in SWMM'],
    ['Mahaweli rainfall and runoff', 'Unit hydrograph for a sub-watershed, by a team'],
    ['Dambulla water access', 'Service hours compared with connection coverage'],
    ['Kalutara growth simulation', 'Road-led development in NetLogo'],
  ] },
  { group: 'Data and tools', items: [
    ['District disparities', 'Fifteen indicators across Sri Lanka’s 25 districts'],
    ['Badulla population forecasts', 'Comparing forecasting methods on census data'],
    ['Satellite land classification', 'How samples, bands and algorithms change a map'],
    ['3D reconstruction in Kalutara', 'A point cloud from photographs of a house model by Athula Seneviratne'],
    ['TerraFathom', 'Spatial data in the browser, with method and sources beside the map'],
    ['Nenasa', 'Teaching schoolchildren to draw and work in Photoshop, with friends'],
  ] },
];
