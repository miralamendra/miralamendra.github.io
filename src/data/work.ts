/* Project pages. Every claim traces to the project's own report, drawing or data. */
import sizes from './sizes.json';

type Key = [string, string][];
export interface Pic { src: string; alt: string; w: number; h: number; cap?: string; /** The map's own colour scale, low to high. */ scale?: string[]; ends?: [string, string] }
/** The ground behind a map: the map's own, so that its edge does not show. */
export type Ground = 'night' | 'white';
/** What stands on the right of a project page, one tile after another. */
export type Tile =
  | ({ t: 'pic'; half?: boolean; whole?: boolean } & Pic)
  | { t: 'text'; h: string; p: string[]; half?: boolean; links?: Key }
  | { t: 'steps'; h: string; items: Key }
  | { t: 'list'; h: string; items: Key }
  | { t: 'maps'; items: Pic[]; legend?: Key; cols?: number; on?: Ground }
  | { t: 'seq'; steps: string[]; rows: { cap?: string; alt: string; src: string[] }[]; w: number; h: number; legend?: Key; on?: Ground; wipe?: 'down' | 'right'; pace?: number; scale?: string[]; ends?: [string, string]; ramps?: { scale: string[]; ends: [string, string] }[] }
  | { t: 'yt'; id: string; alt: string; half?: boolean }
  | { t: 'video'; src: string; poster: string; alt: string; w: number; h: number; half?: boolean }
  | { t: 'streets' }
  | { t: 'forest' };
export interface Work {
  slug: string; title: string;
  /** Kept off the homepage and reached from the web maps page. */
  other?: boolean;
  /** Beside the name on the homepage wheel, and the place at its right edge. */
  cat: string; where: string;
  /** Colour of the information sheet. */
  paper: string;
  lead: string; facts: Key; art: Pic; links?: Key; tiles: Tile[]; credit: string;
}

const art = (n: string, alt: string, w = 1600, h = 1600): Pic => ({ src: `/art/${n}.webp`, alt, w, h });
const sq = (n: string, alt: string, half = true): Tile => ({ t: 'pic', half, ...art(n, alt) });
const wide = (n: string, alt: string, h = 1082): Tile => ({ t: 'pic', ...art(n, alt, 1600, h) });
const text = (h: string, p: string[], half?: boolean, links?: Key): Tile => ({ t: 'text', h, p, half, links });
/* The maps and designs as they were made, in their own colours */
const size = sizes as unknown as Record<string, [number, number]>;
const m = (n: string, alt: string, cap?: string, scale?: string[], ends?: [string, string]): Pic => ({ src: `/art/m/${n}.webp`, alt, w: size[n][0], h: size[n][1], cap, scale, ends });
const show = (n: string, alt: string, half = false): Tile => ({ t: 'pic', whole: true, half, ...m(n, alt) });
const film = (n: string, alt: string, half = false): Tile => ({ t: 'video', src: `/film/${n}.mp4`, poster: `/art/m/${n}.webp`, alt, w: size[n][0], h: size[n][1], half });

const cover: Key = [['Vegetation', '#e0157f'], ['Paddy', '#ffbf24'], ['Bare land', '#ffe6d4'], ['Water', '#62c8ff'], ['Built up', '#ff5610']];
export const legends: Record<'streets' | 'forest', Key> = {
  streets: [['5 minutes on foot', '#ffc04d'], ['10', '#ff5f2e'], ['15', '#e0218a']],
  forest: [['Forest', '#00ff87'], ['Being lost', '#ff4b14'], ['Coming back', '#3b4dff']],
};
const kinds: Key = [['Dense forest', '#008c00'], ['Open forest', '#38d13a'], ['Other land', '#fbfd96'], ['Water', '#1180cf']];
const uses: Key = [['Homes', '#d8d2cd'], ['Shops', '#d4968a'], ['Institutions', '#aebfd6'], ['Transport', '#e8ad75'], ['Special zones', '#c6b0da'], ['Wetland', '#7aa798']];
const greens = ['#ffffff', '#c7e9c0', '#74c476', '#238b45', '#00441b'], viridis = ['#440154', '#3b528b', '#21918c', '#5ec962', '#fde725'], flame = ['#ffffb2', '#fecc5c', '#fd8d3c', '#f03b20', '#bd0026'], mako = ['#0b0405', '#40498e', '#38aaac', '#def5e5'], turbo = ['#30123b', '#4686fb', '#1ae4b6', '#a2fc3c', '#faba39', '#e4460a', '#7a0403'];
const forests = [1899, ...Array.from({ length: 10 }, (_, i) => 1929 + i * 10)];
const hours = ['00', '02', '04', '06', '08', '10', '12', '13', '14', '16', '17', '18', '19', '20', '22'];
const day = (d: string) => hours.map((h) => `/art/m/day-${d}-${h}.webp`);

export const work: Work[] = [
  {
    slug: 'coexistence', title: 'Behavioural learning for human–wildlife coexistence', cat: 'Field research', where: 'Galgamuwa', paper: '#ffd7e6',
    lead: 'My research on a playable learning tool that builds knowledge of elephant behaviour, and empathy for living beside elephants.',
    facts: [['Role', 'Research Assistant and Game Developer, 2026 to now'], ['With', 'Sustainable Coexistence Research & Education Network, University of Moratuwa'], ['Status', 'Funded, in progress']],
    art: art('land', 'A thatched watch hut on stilts beside a large magenta tree, in open fields under a cobalt sky'),
    tiles: [
      text('The same forests, tanks and fields', ['In the dry zone, people and elephants depend on the same land. Children grow up beside elephants, yet few lessons explain how a wild elephant behaves or how to keep a safe distance.', 'Nobody can practise meeting a wild elephant. My study builds a learning application, with AI inside it, set in a dry-zone landscape shared with elephants. Children and young professionals learn by noticing signs, making decisions and seeing what follows.']),
      { t: 'pic', ...art('film-home', 'A village home among palms and large trees', 1920, 800) },
      { t: 'steps', h: 'The study', items: [['Question', 'Whether learning by doing raises knowledge of elephant behaviour and empathy for coexistence, and how to measure it.'], ['Fieldwork', 'Visits to villages, paddy fields and tanks beside elephant habitat in the Galgamuwa area.'], ['Landscape', 'Terrain, vegetation and settlement layout, built in 3D from what was recorded there.']] },
      film('teaser-land', 'Elephants by a misty tank at dawn, a village home, a calf and its herd in tall grass, then the tank at night'),
      film('way-home', 'Walking a dirt track towards the paddy fields at sunset', true),
      film('borrowed-sky', 'Palms and evening sky reflected in a village tank', true),
      text('Not published yet', ['The study has not been released. Its methods and findings will be added here once they are published.']),
      { t: 'pic', ...art('film-family', 'A family of elephants walking through tall grass', 1920, 800) },
    ],
    credit: '',
  },
  {
    slug: 'urban-growth', title: 'Physarum-inspired modelling of urban growth', cat: 'Urban model', where: 'Western Province', paper: '#ffd8bf',
    lead: 'An agent-based model that grows the towns of the Western Province from 1990 to 2025, using the way Physarum, a slime mould, searches for food.',
    facts: [['Role', 'Main author'], ['Presented', 'Conference poster and published abstract, IOCUS 2026'], ['Method', 'Agent-based modelling in Python']],
    links: [['Abstract and poster', 'https://sciforum.net/paper/30979']],
    art: art('growth', 'The Western Province as a model: cream blocks for towns built by 1990, orange blocks for growth since'),
    tiles: [
      text('From 143 to 787 square kilometres', ['That is how far the built-up area of the province spread between 1990 and 2025. Shops gathered near transport corridors, density built up around existing towns, and ribbons of development followed the main roads.', 'The study asks how much of this growth organises itself, and where planning has to step in.']),
      { t: 'seq', steps: ['1990', '2025'], wipe: 'right', pace: 1800, w: 1100, h: 1961, rows: [{ alt: 'Built-up land in the Western Province in 1990 and in 2025', src: ['/art/m/gro-e1990.webp', '/art/m/gro-e2025.webp'] }], legend: [['Built up', '#2e7d32'], ['Water', '#2458a6']] },
      text('What draws a town outward', ['Built-up land for both years comes from satellite images. These layers describe what makes the rest of the land attractive to build on.']),
      { t: 'maps', cols: 4, items: [
        m('gro-amen', 'Access to services across the province, highest around Colombo', 'Access to services', ['#0d0887', '#7e03a8', '#cc4778', '#f89540', '#f0f921']),
        m('gro-land', 'Land value across the province, highest in Colombo', 'Land value', ['#006837', '#66bd63', '#d9ef8b', '#fee08b', '#f46d43', '#a50026']),
        m('gro-dens', 'A mix of network centrality measures across the province', 'Combined network centrality', ['#ffffe5', '#fec44f', '#ec7014', '#662506']),
        m('gro-slope', 'Slope suitability across the province, higher near the coast', 'Slope suitability', ['#ffffcc', '#feb24c', '#fc4e2a', '#800026']),
      ] },
      text('Borrowed from Physarum', ['Physarum polycephalum is a single-celled organism. It spreads out to look for food, strengthens the paths that work and lets the others fade. The model gives towns the same simple rule.']),
      { t: 'steps', h: 'How the model works', items: [['Start', 'Simulated agents set off from the edges of the towns of 1990.'], ['Search', 'Each one moves towards more attractive ground.'], ['Reinforce', 'Places that many agents return to grow stronger. The rest fade.'], ['Build', 'Where the pressure holds, land turns urban, until the total matches 2025.']] },
      { t: 'maps', cols: 2, items: [
        m('gro-attr', 'All the layers combined: darkest around Colombo and along the main roads', 'All layers combined', ['#fcfdbf', '#fe9f6d', '#de4968', '#641a80', '#000004']),
        m('gro-visit', 'Where the agents went: dense around Colombo, then in corridors inland', 'Where the agents went', ['#ffffff', '#ffff00', '#ff7a00', '#d40000', '#2a0000']),
      ] },
      text('Beside the real map', ['One map shows the growth seen from space, the other what the model built. It finds Colombo, the coast and the main corridors. Scattered building in the countryside follows a different logic, and that is where closer local planning may be needed.']),
      { t: 'maps', cols: 2, legend: [['Built up by 1990', '#2e7d32'], ['Observed growth', '#9c27b0'], ['Simulated growth', '#ff5a24'], ['Water', '#2458a6']], items: [
        m('gro-obs', 'Observed growth since 1990 in purple, spread across the province', 'Observed'),
        m('gro-sim', 'Simulated growth since 1990 in orange, in corridors and around Colombo', 'Simulated'),
      ] },
      wide('growth-near', 'Colombo on the coast, with newer growth behind it'),
    ],
    credit: 'Miral Seneviratne, N.B.S. Madusanka and Priyanwada I. Singhapathirana, Department of Town and Country Planning, University of Moratuwa. A journal paper is in preparation, and the full method and results will appear there. In the 3D views, block heights are illustrative.',
  },
  {
    slug: 'forest-cover', title: '120 years of forest loss and fragmentation', cat: 'Mapping study', where: 'Sri Lanka', paper: '#f9d2c4',
    lead: 'Forest cover across Sri Lanka from 1899 to 2019, read alongside the places elephants live.',
    facts: [['Role', 'Individual mapping study'], ['Data', 'HILDA+ land cover, 1 km resolution'], ['Period', '1899 to 2019']],
    art: art('forest', 'Sri Lanka in a cobalt sea, with magenta trees where forest stood in 2019 and gold where it has gone since 1929'),
    tiles: [
      text('Less forest, in smaller pieces', ['The total shrinks, and what remains breaks apart. For elephants the gaps matter as much as the loss: when forest is divided, the routes between its parts run through farms and villages.']),
      { t: 'forest' },
      { t: 'maps', cols: 6, on: 'night', legend: [['Forest', '#00ff87'], ['Lost, 1959 to 2019', '#e8440f'], ['Gained', '#2b3cff']], items: [...forests.map((y) => m(`for-${y}`, `Forest cover in ${y}`, String(y))), m('for-change', 'Forest that stayed, was lost and was gained between 1959 and 2019', 'Change')] },
      text('What changed in sixty years', ['Comparing 1959 with 2019, cell by cell, separates forest that stayed from forest that was lost or gained. The losses gather around the central hills and along the edges of the south-eastern forests.']),
      { t: 'maps', cols: 1, on: 'night', legend: [['Forest that stayed', '#1ff08a'], ['Lost', '#e8440f'], ['Gained', '#2b3cff']], items: [m('for-change', 'Change in forest between 1959 and 2019')] },
      text('Along the field route', ['The same comparison for the south-east, drawn as a poster with the roads, towns and reservoirs of the field route.'], true),
      show('for-route', 'Poster of forest cover that stayed, was lost and was gained in the south-east between 1959 and 2019, with the field route marked', true),
      text('The forest that is left', ['A closer map of the dry zone sorts the land into dense forest, open forest, other land and water. Elephant movement paths, laid over it, leave the cover. They link Somawathiya, Wasgamuwa, Maduru Oya, Gal Oya and Yala, and cross open and farmed land in between.']),
      { t: 'seq', steps: ['Forest types', 'Elephant paths'], wipe: 'down', pace: 1800, w: 1200, h: 1950, on: 'night', rows: [{ alt: 'Forest types across the dry zone of Sri Lanka, then the same map with elephant movement paths', src: ['/art/m/for-types.webp', '/art/m/for-paths.webp'] }], legend: [...kinds, ['Elephant paths', '#ff5a1f']] },
      text('Two forests up close', ['The same forest types at a closer scale: Wilpattu on the north-west coast, then Yala and Lunugamvehera in the south-east.']),
      { t: 'seq', steps: ['North-west', 'South-east'], wipe: 'right', pace: 1800, w: 1800, h: 1357, on: 'night', rows: [{ alt: 'Forest types around Wilpattu in the north-west, then around Yala and Lunugamvehera in the south-east', src: ['/art/m/for-north.webp', '/art/m/for-south.webp'] }], legend: kinds },
      { t: 'steps', h: 'How I made it', items: [['Collect', 'Yearly land cover from the HILDA+ dataset, at one kilometre.'], ['Separate', 'Forest cells taken out for each decade and drawn in one style.'], ['Compare', 'Two years overlaid to find what stayed, what went and what came back.'], ['Connect', 'Present forest types read against elephant movement paths and national parks.']] },
      wide('forest-near', 'The island from the west, with the forest thickest over the central hills'),
    ],
    credit: 'Forest maps derived from the HILDA+ global land use change dataset. In the 3D views, magenta is forest in 2019 and gold is forest lost since 1929.',
  },
  {
    slug: 'overlap', title: 'Where human–elephant conflict overlaps', cat: 'Conflict mapping', where: 'Dry zone', paper: '#f3e4cb',
    lead: 'A land use model that finds the places suited to elephants, farming and homes all at once. I worked on the land use and elephant habitat analysis.',
    facts: [['Role', 'Land use analysis and elephant habitat analysis'], ['Team', 'Studio group'], ['Method', 'LUCIS, land use conflict identification'], ['Built with', 'QGIS, satellite and terrain data']],
    art: art('overlap', 'Relief of Sri Lanka at night, with the elephant habitat suitability map laid over the dry zone in green'),
    tiles: [
      text('One piece of land, three claims', ['Conflict between people and elephants is often mapped after it happens. This model starts earlier. It asks how well each place suits elephants, farming and homes, then looks for land that suits all three.']),
      text('Forest, sorted by type', ['Elephants use each kind of forest differently, so the first map separates dry forest, open scrub, evergreen forest, plantations and mangroves across the dry zone.']),
      { t: 'maps', cols: 1, on: 'night', legend: [['Dry and thorny forest', '#00c020'], ['Open and sparse vegetation', '#ccff90'], ['Evergreen and moist forest', '#007a1e'], ['Plantations', '#ff9e7a'], ['Mangrove and marsh', '#87ceeb']], items: [m('luc-types', 'Types of forest across the dry zone of Sri Lanka')] },
      text('What makes good habitat', ['Among the layers behind the habitat map are canopy height, distance from forest, temperature, elevation and slope. Each was sampled on one grid, rescaled and weighted in a QGIS model.']),
      { t: 'maps', cols: 5, on: 'night', items: [
        m('luc-i-canopy', 'Tree canopy height', 'Canopy height', mako), m('luc-i-forest', 'Distance from forest', 'Forest distance', ['#def5e5', '#60ceac', '#3482a4', '#413d7b']), m('luc-i-temp', 'Annual temperature', 'Temperature', mako), m('luc-i-height', 'Elevation', 'Elevation', ['#000000', '#ffffff']), m('luc-i-slope', 'Slope', 'Slope', ['#000004', '#721f81', '#f1605d', '#fcfdbf']),
      ] },
      text('Where elephants would choose to live', ['The combined result. The darker the green, the better the ground suits elephants.']),
      { t: 'maps', cols: 1, on: 'night', items: [m('luc-eleph', 'Elephant habitat suitability, highest in the east and south-east', undefined, greens, ['Low', 'High'])] },
      text('Laid over recorded conflict', ['The team then set the habitat map against the farming and settlement maps. The white areas are overlaps. The colour beneath them is the density of recorded incidents between people and elephants.']),
      { t: 'seq', steps: ['Farming and elephants', 'Homes and elephants', 'All three'], pace: 1650, w: 1200, h: 1950, on: 'night', rows: [{ alt: 'Overlap areas in white over the density of recorded conflict', src: ['/art/m/luc-o-agri.webp', '/art/m/luc-o-sett.webp', '/art/m/luc-o-all.webp'] }], legend: [['Overlap', '#ffffff']], scale: mako, ends: ['Few incidents', 'Many'] },
      text('A quarter of the incidents', ['In the team’s detailed study area in the north-west, land that suits all three covers 16 percent of the ground and holds 24 percent of the recorded incidents. Knowing where that land is gives planners a place to start.']),
      { t: 'maps', cols: 2, on: 'night', legend: [['Elephants only', '#5fbf42'], ['Elephants and farming', '#04b157'], ['Elephants and homes', '#f00c0c'], ['Farming and homes', '#ffa41c'], ['All three', '#c8e20a']], items: [m('luc-where', 'The detailed study area on the map of Sri Lanka', 'The study area'), m('luc-detail', 'The detailed study area in the north-west, coloured by which uses overlap', 'Close up')] },
    ],
    credit: 'Eco-sensitive Regional Planning and Design Studio, Department of Town and Country Planning, University of Moratuwa. Land use and elephant habitat analysis by Miral Seneviratne. Individual incident locations are not shown.',
  },
  {
    slug: 'aether-urban', title: 'Aether Urban, a conversational GIS for city planning', cat: 'Planning tool', where: 'Colombo', paper: '#ffe2a8',
    lead: 'Ask a planning question about Colombo in plain words, and the answer comes back as a map.',
    facts: [['Role', 'Developer'], ['Team', 'University project by three people'], ['Built with', 'Python, FastAPI, GeoPandas, OSMnx, NetworkX, Leaflet'], ['Study area', 'Colombo Municipal Council']],
    links: [['Source code', 'https://github.com/miralamendra/Aether-Urban']],
    art: art('streets', 'Colombo around Pettah at dusk, with streets glowing by how soon they are reached on foot'),
    tiles: [
      text('Simple questions, slow answers', ['How many buildings in Pettah are in poor condition? What can someone reach on foot in ten minutes? Does this design break the zoning rules? Planners usually need a GIS analyst to find out.', 'I developed Aether to answer in a conversation. It picks the right spatial tool, runs the analysis and draws the result beside the chat.']),
      { t: 'pic', ...art('aether-ui', 'Conversation panel beside a satellite map of Colombo in Aether Urban', 1600, 900) },
      { t: 'steps', h: 'From question to map', items: [['Ask', 'A question in plain English, such as what is within a ten-minute walk.'], ['Choose', 'A language model picks one of twelve spatial tools. It never works out the numbers itself.'], ['Run', 'Python does the counting, measuring and routing on the project data.'], ['See', 'The answer arrives while its layer appears on the map. Any result can be taken into QGIS or ArcGIS.']] },
      text('What it knows about Colombo', ['Behind the conversation are 90,310 building footprints, land use plot by plot, the city’s zoning plan and its walking network.']),
      { t: 'maps', cols: 3, legend: [['Homes', '#e06c75'], ['Business', '#61afef'], ['Education', '#e5c07b'], ['Mixed zone, religious', '#c678dd'], ['Industry and port', '#d19a66'], ['Institutions, water', '#56b6c2'], ['Open space', '#50fa7b'], ['Other', '#888888']], items: [
        m('ae-buildings', 'Every building in Colombo, coloured by its use', 'Buildings'), m('ae-landuse', 'Land use in Colombo, plot by plot', 'Land use'), m('ae-zoning', 'The zoning plan of Colombo', 'Zoning'),
      ] },
      text('Walking time, measured on the street', ['A circle on a map says everyone within 800 metres can reach the market. The street network is less generous: canals, railways and walls send people the long way round.', 'The map below follows the streets of Colombo at 4.8 kilometres an hour. Choose another corner to start from and the reachable area is worked out again.']),
      { t: 'streets' },
    ],
    credit: 'Street data © OpenStreetMap contributors, available under the Open Database Licence. In the 3D view, street colour shows walking time from Pettah and building heights are estimates. Walking times leave out crossing delays and closures.',
  },
  {
    slug: 'ragama-market', title: 'Urban transit design for Ragama market', cat: 'Urban design', where: 'Ragama', paper: '#ffd9cc',
    lead: 'A market between Ragama railway station and the teaching hospital, planned for people in a hurry and people who have to wait.',
    facts: [['Role', 'Individual studio proposal'], ['Site', '3.7 acres, Ragama'], ['Scope', 'Analysis, master plan, financing']],
    art: art('ragama', 'Aerial view of the proposed Ragama market with roof gardens and courts'),
    tiles: [
      text('Two speeds on one street', ['Commuters cross Ragama to catch a train. Hospital visitors stay for hours. Today both share the same narrow ground with traffic, traders and the flyover.', 'The proposal separates them by level: quick, direct routes on the ground, and a calm terrace above.']),
      { t: 'pic', ...art('ragama-street', 'Visitors walking through the arcades and stalls of the proposed market', 1900, 1100) },
      text('A town made by its station', ['The railway came in 1874 and a second line in 1907. The hospital followed around 1950, the flyover in the 1990s. Each one added movement, and none repaired the ground between them.']),
      { t: 'seq', steps: ['1890', '1920', '1950', '2026'], pace: 1000, w: 1400, h: 1400, rows: [{ alt: 'Streets and buildings around Ragama station at four dates', src: ['1890', '1920', '1950', '2026'].map((y) => `/art/m/rag-${y}.webp`) }], legend: [['Roads and railway', '#ffa9b4'], ['Buildings', '#a6a6a6']] },
      show('rag-context', 'Ragama among the roads, railway and towns north of Colombo'),
      show('rag-site', 'The site today, between the railway station, the hospital, the flyover and the wetland'),
      text('Shops, wetland and wards', ['Shops line one road, the hospital sits behind them, and wetland runs through all of it. Pulling the layers apart shows where each one presses against the water.']),
      { t: 'maps', cols: 1, on: 'white', legend: uses, items: [m('rag-landuse', 'Land use in Ragama and the surrounding area')] },
      { t: 'seq', steps: ['Shops', 'Homes', 'Institutions'], pace: 1300, w: 1450, h: 1414, on: 'white', legend: [uses[1], uses[0], uses[2], uses[5]], rows: [{ alt: 'The shopping strip, then homes, then institutions, each against the wetland around Ragama', src: ['com', 'res', 'ins'].map((k) => `/art/m/rag-wet-${k}.webp`) }] },
      { t: 'maps', cols: 1, on: 'white', legend: uses, items: [{ src: '/art/m/rag-wet-all.webp', alt: 'Every land use together around Ragama station: shops along the main road, homes, institutions, transport, special zones and wetland', w: 1800, h: 1273 }] },
      { t: 'maps', cols: 1, on: 'white', legend: [['To visit, 58%', '#1db46c'], ['To live, 37%', '#ff375f'], ['To work, 5%', '#1f3cab']], items: [m('rag-mix', 'What each building within 500 metres is used for')] },
      text('Easy to reach, hard to cross', ['On the street network, blue marks the roads that are closest to everywhere else. Ragama sits in the middle of them, which is why so much movement passes through.']),
      { t: 'maps', cols: 1, items: [m('rag-integration', 'Street integration around Ragama, with the town centre closest to everything else')] },
      text('A day in 3.3 million phone records', ['Mobile device records show where people gather, hour by hour. The station and the hospital light up. The market between them stays quiet for much of the day.']),
      { t: 'seq', steps: hours, pace: 650, w: 414, h: 288, rows: [{ cap: 'Wednesday', alt: 'Activity in Ragama through a Wednesday', src: day('wed') }, { cap: 'Saturday', alt: 'Activity in Ragama through a Saturday', src: day('sat') }, { cap: 'Sunday', alt: 'Activity in Ragama through a Sunday', src: day('sun') }], scale: turbo, ends: ['Quiet', 'Busy'] },
      { t: 'seq', steps: ['6 to 8 am', '2 to 4 pm', '4 to 6 pm'], pace: 1300, w: 2000, h: 1414, rows: [{ alt: 'Morning activity at the station and the hospital, afternoon movement round the market, evening movement along the flyover', src: ['a', 'b', 'c'].map((k) => `/art/m/rag-flow-${k}.webp`) }] },
      text('150 metres apart, 325 on foot', ['The station and the hospital stand either side of the market, yet people walk round it along the flyover. The proposal opens a direct way through the middle.']),
      { t: 'seq', steps: ['Today', 'Proposed'], wipe: 'right', pace: 1800, w: 1800, h: 1301, rows: [{ alt: 'Walking routes between the station and the hospital, today and in the proposal', src: ['/art/m/rag-now.webp', '/art/m/rag-then.webp'] }], legend: [['Main walking route', '#fff200'], ['Other routes', '#ffffff'], ['Straight line', '#17e67d']] },
      text('Starting from water and heat', ['The town centre is 2 to 7 degrees warmer than the wetland beside it. Temperature, drainage and flood risk were mapped before any building was placed, and they set what could be built where.']),
      show('rag-heat', 'Land surface temperature around Ragama, with a profile from the wetland through the town centre'),
      { t: 'maps', cols: 1, legend: uses, items: [m('rag-water', 'The direction water flows across Ragama', 'Which way the water runs')] },
      { t: 'seq', steps: ['Flood vulnerability', 'Building suitability'], pace: 1300, w: 1280, h: 1272, rows: [{ alt: 'Flood vulnerability around Ragama, highest along the valleys, then where the ground can take new building', src: ['/art/m/rag-flood.webp', '/art/m/rag-suit.webp'] }], ramps: [{ scale: turbo, ends: ['Low', 'High'] }, { scale: ['#68e0b0', '#7040e8', '#d8c020'], ends: ['Needs care', 'Safe'] }] },
      { t: 'maps', cols: 2, items: [
        m('rag-wetness', 'Ground wetness, highest along the valleys', 'Ground wetness', ['#e04a33', '#fee9a0', '#66b2ab'], ['Low', 'High']), m('rag-slope', 'Slope around Ragama', 'Slope', ['#000000', '#ffffff'], ['Flat', 'Steep']),
      ] },
      text('Three blocks, one terrace', ['Quick shops face the station. Pharmacies, food and quiet seating face the hospital. The main market stands between them, and a first-floor terrace links all three.', 'The lowest corner becomes a rain garden. The open ground to the north holds a weekly fair, with parking on other days.']),
      show('rag-plan', 'Master plan of the market, linked to the railway station and the hospital'),
      { t: 'steps', h: 'Reading the plan', items: [['01', 'Station side, with small shops for people on the move.'], ['02', 'Central market, around a court.'], ['03', 'Hospital side, with pharmacies, food and places to wait.'], ['04', 'First-floor terrace for slower movement.'], ['05', 'Park and rain garden for shade and cooling.'], ['06', 'Open ground for the weekly fair and parking.'], ['07, 08', 'First-floor links to the station and the hospital.']] },
      { t: 'pic', ...art('ragama-axon', 'Axonometric drawing of the market blocks, terraces and rain garden', 1800, 1100) },
    ],
    credit: 'Student proposal. Visualisations show design intent. The report also covers phasing, stakeholders and a cost estimate.',
  },
  {
    slug: 'design', title: 'Graphic design and film', cat: 'Graphic design, video', where: 'Since 2023', paper: '#ffe9b8',
    lead: 'Posters, greetings and short films, for planning students and for a series of my own.',
    facts: [['Role', 'Graphic designer and video editor'], ['For', 'My own series, Town and Country Planning Students’ Society (as editor), Young Planners Forum'], ['Work', 'Posters, print, editing, motion graphics']],
    art: art('print', 'Three of my posters, lit up and standing over dark water'),
    tiles: [
      text('Cold & Cloudy', ['My own poster series, made in Photoshop. Each one starts from a word or a feeling.']),
      show('des-sinner', 'Sinner: a stone face looking up under tall lettering, with a saint in a halo above', true), show('des-lost', 'All Is Lost: a hooded figure in armour bowed in a field of daisies', true),
      show('des-swirl', 'A turquoise spiral of stars turning over an empty desert road', true), show('des-vertigo', 'Vertigo: a dark profile with a finger to the lips', true),
      show('des-layernine', 'Layer.Nine: a figure in a field under a column of night sky', true), show('des-war', 'War: mirrored blue forms', true),
      show('des-shore', 'Poster 006: people at the edge of a burning sea', true), show('des-burn', 'Poster 006: a white flame breaking over the dark', true),
      show('des-road', 'Poster 003: a figure on a desert road under the curve of the Earth', true), show('des-heart', 'Forgotten Heart: a soft shape of light over lines of type', true),
      show('des-green', 'Poster 002: a portrait in green, with the eyes left in colour', true), show('des-soon', 'Coming soon: three blurred faces turning in the same body', true),
      text('Town and Country Planning Students’ Society', ['I was an editor of the society: posters for the degree and its events, greetings through the year, and Sankalana, the department’s stage event, whose editing I co-led in 2023 and led in 2024.']),
      show('des-planning', 'Poster introducing the Town and Country Planning degree, with a city and forest growing out of an open book', true), show('des-monk', 'Vesak poster: a monk walking down a temple colonnade, half in warm light and half in grey', true),
      show('des-sankalana', 'Sankalana poster: the event mark cast in bronze over radios, cassettes and records', true), show('des-days', 'Sankalana countdown poster: dancers in warm light behind a large number two', true),
      show('des-colours', 'Colours Awards 2023 poster congratulating the planning students honoured for sport', true), show('des-sun', 'Sinhala and Tamil New Year greeting with a drawn sun on gold paper', true),
      show('des-chapter', 'New Year greeting: two white books for 2024 and 2025', true), show('des-tree', 'Christmas greeting in glass lettering over a decorated tree', true),
      show('des-press', 'Poster sharing a newspaper story about planning students learning from elephant experts, laid over blurred newsprint'),
      film('sankalana-reveal', 'The Sankalana mark coming out of the dark in gold light', true), film('sankalana-mark', 'The Sankalana mark assembling in 3D', true),
      film('sankalana-grid', 'The opening of the Sankalana film, moving across a grid of stage photographs'),
      text('Listen up, next president', ['Posters for the Young Planners Forum of the Institute of Town Planners, Sri Lanka, before the 2024 election: a call for volunteers, and a comic about how what is planted today is what the country eats tomorrow.']),
      show('des-volunteers', 'Call for volunteers poster: three caped figures before a crowd under the flag of Sri Lanka', true),
      show('des-election', 'Comic poster: a young man ignoring the fields while a woman with a bowl of rice warns there will be no food left', true),
      text('Game teaser', ['Cut from the teaser I made for the learning game in my current research.']),
      film('teaser-day', 'A trunk above still water, an elephant close up, then golden fields turning to dusk'),
      text('Films for planning students', ['Two films I edited for the planning students’ channel: one walks through the university, the other explains the planning degree.']),
      { t: 'yt', id: 'xNQjYPs6uJU', alt: 'Beauty of Mora, a film about the University of Moratuwa', half: true }, { t: 'yt', id: 'QcZInLtYmFo', alt: 'Overview of the planning degree at the University of Moratuwa', half: true },
      text('Badulla', ['Animation and editing for a documentary about a planning studio in the hill town of Badulla.']),
      film('badulla', 'A red line drawing the route from Moratuwa to Badulla across a dark map'),
      text('Last Light', ['Nineteen seconds at night. The film starts low in the grass and gives the eyes time to adjust before the camera lifts to the sky.']),
      { t: 'video', src: '/film/last-light.mp4', poster: '/art/last-light.webp', alt: 'A slow walk through night woodland, then stars between the branches', w: 1600, h: 666 },
    ],
    credit: 'Films are shown as short silent clips.',
  },
  {
    slug: 'other', title: 'Web maps, 3D models and studies', cat: 'Tools and studies', where: 'Sri Lanka', paper: '#ffdcc2',
    lead: 'Web maps, small models and shorter studies.',
    facts: [['Type', 'Web tools, 3D models, studio work'], ['Code', 'Open on GitHub']],
    links: [['GitHub', 'https://github.com/miralamendra']],
    art: art('campus', 'The University of Moratuwa in 3D, with buildings coloured by their number of floors'),
    tiles: [
      show('web-campus', 'The university register, with a list of buildings beside a 3D map'),
      text('University register', ['A 3D map of the University of Moratuwa that finds a faculty, laboratory or hostel by name.'], false, [['Open the map', 'https://miralamendra.github.io/Spatial-Planning-and-Asset-Information/'], ['Source code', 'https://github.com/miralamendra/Spatial-Planning-and-Asset-Information']]),
      show('web-conflict', 'The conflict map, with divisions coloured by number of incidents'),
      text('Conflict mapping', ['A web map of 1,754 recorded incidents between people and elephants, counted by division or drawn as density.'], false, [['Open the map', 'https://conflict-mapping-mu.vercel.app'], ['Source code', 'https://github.com/miralamendra/ConflictMapping']]),
      show('screen-site', 'The opening of the SCREEN website, with a herd crossing open grassland at Kaudulla National Park'),
      text('SCREEN', ['The website of the Sustainable Coexistence Research & Education Network, which I developed. It holds the network’s research, talks, podcast and events.'], false, [['Visit screensl.org', 'https://screensl.org/']]),
      sq('campus-top', 'The university from above, with roads, courts and the water’s edge'),
      text('Roof heights above sea level', ['Every roof at the University of Moratuwa measured from sea level, for height limits that are set the same way.'], true, [['See the project', '/work/moratuwa-3d/']]),
      text('Two decades of land cover change in Dambulla', ['Five land cover maps that show a market town spreading into its fields.'], true, [['See the project', '/work/dambulla/']]),
      sq('dambulla', 'Relief of Greater Dambulla with its land cover in 2020'),
      show('web-terra', 'The opening page of TerraFathom'),
      text('TerraFathom', ['A workspace for spatial data in the browser, with 3D buildings, layers and filters.'], false, [['Open the tool', 'https://miralamendra.github.io/TerraFathom/'], ['Source code', 'https://github.com/miralamendra/TerraFathom']]),
      sq('tess', 'A hypercube of orange and cream rods above a field of coloured shrubs'),
      text('Projecting a four-dimensional cube', ['A four-dimensional cube, turned and projected in Python until it fits on a screen.'], true, [['See the project', '/work/four-dimensions/']]),
      { t: 'list', h: 'Shorter studies', items: [
        ['Badulla city centre', 'Street centrality and visibility, with a team proposal for public space'],
        ['Western Region flood exposure', 'Team model of urban growth and flooding together'],
        ['Urban heat and tree cover', 'Sky view from the street, with and without the canopy'],
        ['Dambulla recreation plan', 'Team proposal for a 17-hectare site'],
        ['Thambuttegama development plan', 'Concept maps and 3D views made during an internship'],
        ['UrbanPulse', 'Team prototype that sends a resident’s report to the right authority'],
        ['Colombo air quality', 'Satellite aerosols beside fine particles near the ground'],
      ] },
    ],
    credit: `Map data © OpenStreetMap contributors. Elephant photograph on the SCREEN website © Rohitvarma, CC BY-SA 4.0.`,
  },
  {
    slug: 'moratuwa-3d', other: true, title: 'Roof heights above sea level, University of Moratuwa', cat: '3D model', where: 'Moratuwa', paper: '#ffe0bd',
    lead: 'A 3D model of the University of Moratuwa that measures every roof from sea level.',
    facts: [['Type', 'Interactive web model'], ['Data', 'University elevation model, OpenStreetMap roads'], ['Area', 'University of Moratuwa']],
    links: [['Open the model', 'https://miralamendra.github.io/UOM---Roof-levels-above-MSL/'], ['Source code', 'https://github.com/miralamendra/UOM---Roof-levels-above-MSL']],
    art: art('campus', 'The University of Moratuwa in 3D, with buildings coloured by their number of floors'),
    tiles: [
      text('The highest roof may have the fewest floors', ['The university sits on a slope. A low building at the top can reach higher above sea level than a tall one at the bottom, which matters when a height limit is set from sea level.', 'The model adds each building to the ground beneath it. Set a limit and every roof above it stands out.']),
      wide('campus-near', 'The university at roof level'),
      sq('campus-top', 'The university from above, with roads, courts and the water’s edge', false),
    ],
    credit: `Roads © OpenStreetMap contributors. Heights are drawn slightly taller than life, and the trees are illustrative.`,
  },
  {
    slug: 'dambulla', other: true, title: 'Two decades of land cover change in Dambulla', cat: 'Land cover study', where: 'Dambulla', paper: '#ffd5d3',
    lead: 'Five land cover maps, five years apart, showing a market town spreading into its fields.',
    facts: [['Team', 'Studio group, ecology'], ['My part', 'Vegetation change, land fragmentation, flood simulation'], ['Period', '2000 to 2020']],
    art: art('dambulla', 'Relief of Greater Dambulla with its land cover in 2020: vegetation in magenta, paddy in gold, built-up land in orange'),
    tiles: [
      text('Reading the change', ['Built-up land first follows the main roads, then fills the space between them. Around the town it moves into paddy and bare land, while larger blocks of vegetation hold on the eastern side.', 'Each map sorts the land into vegetation, paddy, bare land, water and built-up areas, so one year can be compared with the next.']),
      { t: 'maps', legend: cover, items: [2000, 2010, 2020].map((y) => ({ ...art(`dambulla-${y}`, `Land cover around Dambulla in ${y}`, 760, 1239), cap: String(y) })) },
      wide('dambulla-near', 'Greater Dambulla in 2020, with its tanks and roads between the hills'),
    ],
    credit: 'Combined studio, Department of Town and Country Planning, University of Moratuwa. Recoloured for this site.',
  },
  {
    slug: 'four-dimensions', other: true, title: 'Projecting a four-dimensional cube', cat: 'Code', where: 'Python', paper: '#ffd3bd',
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
export const two = (n: number) => String(n).padStart(2, '0');
export const bySlug = (s: string) => work.find((w) => w.slug === s)!;
/** On the homepage, in this order, with the portrait in the middle of the nine. */
export const main = ['coexistence', 'urban-growth', 'aether-urban', 'overlap', 'forest-cover', 'ragama-market', 'design', 'other'].map(bySlug);
/** Main projects lead to each other. Smaller ones lead on among themselves, then back to the web maps page. */
export const after = (w: Work) => { const set = w.other ? [...work.filter((x) => x.other), bySlug('other')] : main; return set[(set.indexOf(w) + 1) % set.length]; };
/** What each project is, in plain words: the titles alone do not say it. */
export const plain: Record<string, string> = { coexistence: 'Field research, SCREEN', 'urban-growth': 'Agent-based model, Western Province', 'forest-cover': 'Mapping study, Sri Lanka', overlap: 'Habitat suitability maps', 'aether-urban': 'AI planning tool', 'ragama-market': 'Urban design proposal', design: 'Posters, identities and video', other: 'Tools and shorter work' };
export const nine = main.map((w) => ({ slug: w.slug, href: `/work/${w.slug}/`, name: w.title, what: plain[w.slug], src: w.art.src.slice(0, -5) }));
nine.splice(4, 0, { slug: 'about', href: '/about/', name: 'Miral Seneviratne', what: 'Profile', src: '/art/me' });
