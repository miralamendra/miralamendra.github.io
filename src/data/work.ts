/* Project pages. Every claim traces to the project's own report, drawing or data. */
import type { StrandId } from './site';

export interface Pic { src: string; alt: string; w: number; h: number; cap?: string }
/** What stands on the right of a project page, one tile after another. */
export type Tile =
  | ({ t: 'pic'; half?: boolean } & Pic)
  | { t: 'text'; h: string; p: string[]; half?: boolean }
  | { t: 'maps'; items: Pic[]; legend?: [string, string][] }
  | { t: 'video'; src: string; poster: string; alt: string; w: number; h: number; half?: boolean }
  | { t: 'streets' }
  | { t: 'forest' };
export interface Work {
  slug: string; strand: StrandId; title: string;
  /** Beside the name on the homepage wheel, and the place at its right edge. */
  cat: string; where: string;
  /** Colour of the information sheet. */
  paper: string;
  lead: string; facts: [string, string][]; art: Pic; links?: [string, string][]; tiles: Tile[]; credit: string;
}

const art = (n: string, alt: string, w = 1600, h = 1600): Pic => ({ src: `/art/${n}.webp`, alt, w, h });
const sq = (n: string, alt: string, half = true): Tile => ({ t: 'pic', half, ...art(n, alt) });
const wide = (n: string, alt: string, h = 1082): Tile => ({ t: 'pic', ...art(n, alt, 1600, h) });
const text = (h: string, p: string[], half?: boolean): Tile => ({ t: 'text', h, p, half });
const infra = 'Colours follow infrared satellite images, where living plants show as magenta.';

const growth: [string, string][] = [['Built up by 1990', '#fff0e2'], ['Built up since', '#ff5f1c'], ['Other land', '#f07bab']];
const cover: [string, string][] = [['Vegetation', '#e0157f'], ['Paddy', '#ffbf24'], ['Bare land', '#ffe6d4'], ['Water', '#62c8ff'], ['Built up', '#ff5610']];
export const legends = {
  streets: [['5 minutes on foot', '#ffc04d'], ['10', '#ff5f2e'], ['15', '#e0218a']] as [string, string][],
  forest: [['Forest', '#e0218a'], ['Lost since 1929', '#ffb52e']] as [string, string][],
};

export const work: Work[] = [
  {
    slug: 'coexistence', strand: 'land', title: 'Shared ground', cat: 'Field research', where: 'Galgamuwa', paper: '#ffd7e6',
    lead: 'Research on how children in Sri Lanka can learn to live alongside elephants.',
    facts: [['Role', 'Research Assistant, 2026 to now'], ['With', 'Sustainable Coexistence Research & Education Network, University of Moratuwa'], ['Status', 'In development']],
    art: art('land', 'A thatched watch hut on stilts beside a large magenta tree, in open fields under a cobalt sky'),
    tiles: [
      text('The same forests, tanks and fields', ['In the dry zone, people and elephants depend on the same land. Children grow up beside elephants, yet few lessons explain how a wild elephant behaves or how to keep a safe distance.', 'A child cannot practise meeting an elephant in real life. This research asks whether an interactive story can help, by letting children notice signs, make decisions and see what follows.']),
      { t: 'pic', ...art('film-home', 'A village home among palms and large trees', 1920, 800) },
      sq('land-near', 'The watch hut seen from below, with its ladder and lamp'),
      sq('film-path', 'A track through woodland'),
      text('A landscape built from fieldwork', ['The terrain, vegetation and settlement layout come from a field visit to villages, paddy fields and tanks next to elephant habitat in the Galgamuwa area.', 'I build the environment and work on the study that will ask what children take away from it. No results have been published yet.']),
      { t: 'pic', ...art('film-family', 'A family of elephants walking through tall grass', 1920, 800) },
    ],
    credit: `Computer-generated scenes. ${infra}`,
  },
  {
    slug: 'urban-growth', strand: 'places', title: 'How a province grows', cat: 'Urban model', where: 'Western Province', paper: '#ffd8bf',
    lead: 'An agent-based model of the Western Province, checked against 35 years of real growth.',
    facts: [['Role', 'First of three authors'], ['Presented', 'IOCUS 2026, MDPI Sciforum'], ['Method', 'Agent-based modelling in Python']],
    links: [['Read the paper', 'https://sciforum.net/paper/30979']],
    art: art('growth', 'The Western Province as a model: cream blocks for towns built by 1990, orange blocks for growth since'),
    tiles: [
      text('From 143 to 787 square kilometres', ['That is how far the built-up area of the province spread between 1990 and 2025. It did not spread evenly. Shops gathered near transport corridors, density built up around existing towns, and ribbons of development followed the main roads.', 'The study asks how much of this growth organises itself, and where planning has to step in.']),
      wide('growth-near', 'Colombo on the coast, with newer growth behind it'),
      { t: 'maps', legend: growth, items: [
        { ...art('growth-1990', 'Western Province in 1990, with built-up land around Colombo and Negombo', 760, 1440), cap: '1990' },
        { ...art('growth-2025', 'Western Province in 2025, with built-up land spreading inland and along the coast', 760, 1440), cap: '2025' },
        { ...art('growth-simulated', 'The model’s version of 2025, with growth along the main roads', 760, 1440), cap: '2025, simulated' },
      ] },
      text('Three rules', ['The model gives simulated agents three rules, based on the behaviour of the organism Physarum polycephalum. They move towards places with stronger attraction, reinforce the places they return to, and let weak pressure fade.'], true),
      sq('growth-top', 'The same model from above'),
      text('What the model explains, and what it misses', ['Starting from the towns of 1990, the model placed 49 percent of the growth that was later observed, with a Figure of Merit of 0.428 and a Kappa value of 0.574. Agreement is strongest around Colombo and along the corridors. Closeness to roads carried the most weight.', 'Of the growth it missed, 62 percent lies in isolated fragments. Those scattered places follow a different logic, and they are where closer local study and regulation may be needed.']),
    ],
    credit: 'Miral Seneviratne, N.B.S. Madusanka and Priyanwada I. Singhapathirana, Department of Town and Country Planning, University of Moratuwa. Maps redrawn from the conference poster. Block heights are illustrative.',
  },
  {
    slug: 'forest-cover', strand: 'land', title: 'Ninety years of forest', cat: 'Mapping study', where: 'Sri Lanka', paper: '#dfe0fb',
    lead: 'Forest cover across Sri Lanka from 1929 to 2019, read alongside the places elephants live.',
    facts: [['Role', 'Individual mapping study'], ['Data', 'HILDA+ land cover, 1 km resolution'], ['Period', '1929 to 2019']],
    art: art('forest', 'Sri Lanka in a cobalt sea, with magenta trees where forest stood in 2019 and gold where it has gone since 1929'),
    tiles: [
      text('Less forest, in smaller pieces', ['The study maps forest at ten points between 1929 and 2019. The total shrinks, and what remains breaks apart.', 'For elephants the gaps matter as much as the loss. When forest is divided, the routes between its parts run through farms and villages.']),
      { t: 'forest' },
      sq('forest-top', 'The north-east coast, where forest stands in separate blocks'),
      text('What comes next', ['The study ends with a proposal: classify present forest types, overlay recorded encounters between people and elephants, and look for the conditions they have in common.'], true),
      wide('forest-near', 'The south-west, where the hills still carry the densest forest'),
    ],
    credit: 'Forest maps derived from the HILDA+ global land use change dataset. In the 3D views, magenta is forest in 2019 and gold is forest lost since 1929.',
  },
  {
    slug: 'aether-urban', strand: 'people', title: 'Aether Urban', cat: 'Planning tool', where: 'Colombo', paper: '#ffe2a8',
    lead: 'Ask a planning question about Colombo in plain words, and the answer comes back as a map.',
    facts: [['Team', 'Three people, University of Moratuwa'], ['Built with', 'Python, FastAPI, GeoPandas, OSMnx, NetworkX'], ['Study area', 'Colombo Municipal Council']],
    links: [['Source code', 'https://github.com/miralamendra/Aether-Urban']],
    art: art('streets', 'Streets around Pettah, Colombo, raised and lit by how soon they are reached on foot'),
    tiles: [
      text('Walking time, measured on the street', ['A circle on a map says everyone within 800 metres can reach the market. The street network is less generous: canals, railways and walls send people the long way round.', 'The map below follows the streets of Colombo at 4.8 kilometres an hour. Choose another corner to start from and the reachable area is worked out again.']),
      { t: 'streets' },
      sq('streets-top', 'The walking map from above'),
      text('A question, a tool, a result', ['In Aether Urban a language model decides which spatial tool a question needs. It never works out the numbers itself. Counts, areas and routes come from Python running on the project data.', 'The prototype covers walking access, land use, building condition and zoning checks, and exports any result for use in QGIS or ArcGIS.'], true),
      { t: 'pic', ...art('aether-ui', 'Conversation panel beside a satellite map of Colombo in the Aether Urban prototype', 1600, 900) },
    ],
    credit: 'Street data © OpenStreetMap contributors, available under the Open Database Licence. In the 3D view, the higher a street stands, the sooner it is reached. Walking times leave out crossing delays and closures.',
  },
  {
    slug: 'moratuwa-3d', strand: 'places', title: 'Moratuwa above the sea', cat: '3D model', where: 'Moratuwa', paper: '#cfe0ff',
    lead: 'A 3D model of the University of Moratuwa that measures every roof from sea level.',
    facts: [['Type', 'Interactive web model'], ['Data', 'University elevation model, OpenStreetMap roads'], ['Area', 'University of Moratuwa campus']],
    links: [['Open the model', 'https://miralamendra.github.io/UOM---Roof-levels-above-MSL/'], ['Source code', 'https://github.com/miralamendra/UOM---Roof-levels-above-MSL']],
    art: art('campus', 'The University of Moratuwa campus in 3D, with buildings coloured by their number of floors'),
    tiles: [
      text('The highest roof may have the fewest floors', ['The campus sits on a slope. A low building at the top can reach higher above sea level than a tall one at the bottom, which matters when a height limit is set from sea level.', 'The model adds each building to the ground beneath it. Set a limit and every roof above it stands out.']),
      wide('campus-near', 'The campus at roof level'),
      sq('campus-top', 'The campus from above, with roads, courts and the water’s edge', false),
    ],
    credit: `Roads © OpenStreetMap contributors. Heights are drawn slightly taller than life, and the trees are illustrative. ${infra}`,
  },
  {
    slug: 'ragama-market', strand: 'people', title: 'Fast flow, slow flow', cat: 'Market design', where: 'Ragama', paper: '#ffd9cc',
    lead: 'A market between Ragama railway station and the teaching hospital, planned for people in a hurry and people who have to wait.',
    facts: [['Role', 'Individual studio proposal'], ['Site', '3.7 acres, Ragama'], ['Scope', 'Analysis, master plan, financing']],
    art: art('ragama', 'Aerial view of the proposed Ragama market with roof gardens and courts'),
    tiles: [
      text('Two speeds on one street', ['Commuters cross Ragama to catch a train. Hospital visitors stay for hours. Today both share the same narrow ground with traffic, traders and the flyover.', 'The proposal separates them by level. The ground floor gives commuters short, direct routes past quick shops. An upper terrace links the station to the hospital with shade, seating and places to wait.']),
      { t: 'pic', ...art('ragama-street', 'Visitors walking through the arcades and stalls of the proposed market', 1900, 1100) },
      { t: 'pic', ...art('ragama-plan', 'Plan of the market showing three pavilions around a court, linked to the railway station and the hospital', 1600, 1295) },
      text('Starting from water and heat', ['The site sits at the edge of a wetland. Surface temperature, flood vulnerability and drainage were mapped before any building was placed, and they set what could be built where.', 'The lowest corner became a rain garden. The open ground to the north holds a weekly fair, with parking on other days.']),
      { t: 'maps', items: [
        { ...art('ragama-landuse', 'Land use in Ragama: commercial spine, wetland, institutions and housing', 900, 900), cap: 'Land use' },
        { ...art('ragama-heat', 'Land surface temperature around Ragama', 900, 900), cap: 'Surface temperature' },
        { ...art('ragama-flood', 'Flood vulnerability index around Ragama', 900, 900), cap: 'Flood vulnerability' },
      ] },
      { t: 'pic', ...art('ragama-axon', 'Axonometric drawing of the market blocks, terraces and rain garden', 1800, 1100) },
    ],
    credit: 'Student proposal. Visualisations show design intent. In the heat and flood maps, blue is low and yellow is high.',
  },
  {
    slug: 'dambulla', strand: 'places', title: 'Twenty years around Dambulla', cat: 'Land cover study', where: 'Dambulla', paper: '#fbd3ee',
    lead: 'Five land cover maps, five years apart, showing a market town spreading into its fields.',
    facts: [['Team', 'Studio group, ecology'], ['My part', 'Vegetation change, land fragmentation, flood simulation'], ['Period', '2000 to 2020']],
    art: art('dambulla', 'Five land cover maps of Dambulla stacked in order, 2000 at the bottom and 2020 on top'),
    tiles: [
      text('Reading the change', ['Built-up land first follows the main roads, then fills the space between them. Around the town it moves into paddy and bare land, while larger blocks of vegetation hold on the eastern side.', 'Each map sorts the land into vegetation, paddy, bare land, water and built-up areas, so one year can be compared with the next.']),
      { t: 'maps', legend: cover, items: [2000, 2010, 2020].map((y) => ({ ...art(`dambulla-${y}`, `Land cover around Dambulla in ${y}`, 760, 1239), cap: String(y) })) },
      wide('dambulla-near', 'The 2020 map on top of the earlier years'),
    ],
    credit: 'Combined studio, Department of Town and Country Planning, University of Moratuwa. Recoloured for this site.',
  },
  {
    slug: 'print', strand: 'making', title: 'Posters and invitations', cat: 'Print', where: 'Moratuwa', paper: '#ffe9b8',
    lead: 'Print work for university events, from a drum concert to a cricket match.',
    facts: [['Type', 'Posters, banners, invitations'], ['For', 'Events at the University of Moratuwa']],
    art: art('print', 'Three posters standing in a field of magenta and orange shrubs'),
    tiles: [
      text('One idea, many sizes', ['The Wadaiko artwork had to work as a poster, a tall banner, volunteer cards and small labels. The lettering and the drummers stay the same and move to suit each shape.', 'I co-led editing for the department event Sankalana in 2023 and led it in 2024, including its invitations and promotional video.']),
      sq('print-a', 'Poster for a Japanese taiko drum performance', false),
      sq('print-b', 'Poster with a batter in shadow and the words Are you ready'),
      sq('print-c', 'Sinhala invitation for Sankalana'),
    ],
    credit: 'Designed for events at the University of Moratuwa.',
  },
  {
    slug: 'last-light', strand: 'making', title: 'Last Light', cat: 'Film', where: '19 seconds', paper: '#d5d8fb',
    lead: 'A walk through trees at night that ends by looking up.',
    facts: [['Type', 'Environment film'], ['Length', '19 seconds']],
    art: art('night', 'Looking up through magenta trees at a sky full of stars'),
    tiles: [
      { t: 'video', src: '/film/last-light.mp4', poster: '/art/last-light.webp', alt: 'A slow walk through night woodland, then stars between the branches', w: 1600, h: 666 },
      text('Time for the eyes to adjust', ['The film starts low in the grass, where there is almost nothing to see. It gives the viewer time to find the trees and the edge of the canopy before the camera lifts to the sky.']),
      wide('night-low', 'The forest floor at night'),
    ],
    credit: 'Film graded for this site.',
  },
  {
    slug: 'four-dimensions', strand: 'making', title: 'Four dimensions', cat: 'Code', where: 'Python', paper: '#ffd3bd',
    lead: 'A four-dimensional cube, turned and projected until it fits on a screen.',
    facts: [['Type', 'Coded animation'], ['Built with', 'Python']],
    art: art('tess', 'A hypercube of orange and cream rods above a field of coloured shrubs'),
    tiles: [
      text('Projecting a shape you cannot see', ['A hypercube cannot be seen directly. The code rotates it in four dimensions and projects it down to the flat screen. The inner cube seems to turn inside out, although in four dimensions its edges never change length.']),
      { t: 'video', half: true, src: '/film/hypercube.mp4', poster: '/art/hypercube.webp', alt: 'A rotating hypercube animation', w: 720, h: 720 },
      sq('tess-near', 'The hypercube from below'),
    ],
    credit: 'The animation was written in Python.',
  },
];
/** Two digits everywhere: wheel, dial and index use the same numbers. */
export const two = (n: number) => String(n).padStart(2, '0');
export const bySlug = (s: string) => work.find((w) => w.slug === s)!;

/* Smaller projects, listed in the index without a page of their own. */
export const more: Record<StrandId, [string, string][]> = {
  places: [
    ['Thambuttegama development plan', 'Concept maps and 3D views made during an internship'],
    ['Dambulla recreation plan', 'Team proposal for a 17-hectare site'],
    ['Hathbodiyawatta resettlement', 'Compensation framework for a team planning exercise'],
    ['Rawathawaththa land readjustment', 'Team plan that pools plots to make room for streets and open space'],
    ['Kalutara park selection', 'Comparing locations with explicit weights'],
    ['Kalutara growth simulation', 'Road-led development in NetLogo'],
    ['Western Region flood exposure', 'Team model of growth and flooding'],
    ['District disparities', 'Fifteen indicators across Sri Lanka’s 25 districts'],
    ['Badulla population forecasts', 'Comparing forecasting methods on census data'],
    ['Satellite land classification', 'How samples, bands and algorithms change a map'],
    ['3D reconstruction in Kalutara', 'A point cloud from photographs of a house model by Athula Seneviratne'],
    ['TerraFathom', 'Spatial data in the browser, with method and sources beside the map'],
  ],
  people: [
    ['Route 120 bus stops', 'Gaps along the Colombo to Piliyandala route, studied by a team of three'],
    ['Desire Path Lab', 'A simulation of how shortcuts appear as people cross a site'],
    ['Badulla city centre', 'Street centrality and visibility analysis, with a team proposal for public space'],
    ['Western Province road network', 'An interactive map of the streets that carry the most shortest routes'],
    ['Road safety in the Western Province', 'Team study of pedestrian vulnerability'],
    ['Transit development potential', 'Team analysis of built-up land, roads and terminals'],
    ['Dambulla transit hub', 'A stop for travellers and a park for residents'],
    ['UrbanPulse', 'Team prototype that routes a resident’s report to the right authority'],
  ],
  land: [
    ['Welioya field mapping', 'More than 100 acres of cultivated land surveyed by GPS with a field team'],
    ['Urban heat and tree cover', 'Sky view from the street, with and without the canopy'],
    ['Kurunegala thermal comfort', 'Team proposal for shade, linear parks and gardens'],
    ['Colombo air quality', 'Satellite aerosols beside fine particles near the ground'],
    ['Dambulla water access', 'Service hours compared with connection coverage'],
    ['Stormwater flow', 'Rainfall through a drainage network, modelled in SWMM'],
    ['Mahaweli rainfall and runoff', 'Unit hydrograph for a sub-watershed, by a team'],
  ],
  making: [['Nenasa', 'Teaching schoolchildren to draw and work in Photoshop, with friends']],
};
export const inStrand = (id: StrandId) => work.filter((w) => w.strand === id);
export const count = (id: StrandId) => inStrand(id).length + more[id].length;
export const total = work.length + Object.values(more).flat().length;

/* The number a project carries in the index, by its slug or by its title */
export const numberOf = (s: string) => { const i = work.findIndex((w) => w.slug === s), j = Object.values(more).flat().findIndex(([a]) => a === s); return two(i >= 0 ? i + 1 : work.length + j + 1); };
