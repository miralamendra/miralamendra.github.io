/* Who, where and when. Facts from the CV only. */
export const person = {
  name: 'Miral Amendra',
  full: 'Miral Amendra Seneviratne',
  role: 'Urban researcher and planner',
  place: 'Sri Lanka',
  email: 'miralamendra@gmail.com',
  linkedin: 'https://www.linkedin.com/in/miral-amendra',
  github: 'https://github.com/miralamendra',
};

export const nav: [string, string][] = [['Work', '/'], ['Index', '/work/'], ['Research', '/research/'], ['About', '/about/']];

/* The index is sorted by these. */
export type StrandId = 'places' | 'people' | 'land' | 'making';
export const strands: { id: StrandId; title: string; intro: string }[] = [
  { id: 'places', title: 'How places grow', intro: 'Towns spread along roads and into fields. I map where that has happened, and build models that test why.' },
  { id: 'people', title: 'How people move', intro: 'Commuters, hospital visitors and people on foot need different things from a street. I study what they can reach, and how long it takes.' },
  { id: 'land', title: 'How we share the land', intro: 'Villages, farms, forests and elephants depend on the same ground. My current research looks at how children can learn to live there safely.' },
  { id: 'making', title: 'Design, film and code', intro: 'Posters, short films and small programs, made alongside the planning work.' },
];

export const experience: [string, string, string][] = [
  ['2026 to now', 'Research Assistant', 'Sustainable Coexistence Research & Education Network, University of Moratuwa'],
  ['2025', 'GIS and Spatial Planning Intern', 'Mahaweli Authority of Sri Lanka'],
  ['2022 to 2026', 'BSc (Hons) Urban Informatics and Planning', 'University of Moratuwa, GPA 3.79'],
];
export const alongside: [string, string, string][] = [
  ['2023 to now', 'Student Member', 'Institute of Town Planners Sri Lanka'],
  ['2024 to now', 'Video editor and graphic designer', 'Freelance'],
  ['2023 to 2024', 'Editor', 'Town and Country Planning Students’ Society'],
  ['2023 and 2024', 'Co-lead editor, then lead editor', 'Sankalana, the department’s event'],
];
export const tools: [string, string][] = [
  ['Spatial analysis', 'ArcGIS Pro, QGIS, Google Earth Engine, spatial statistics'],
  ['Modelling', 'Agent-based models, cellular automata, network analysis'],
  ['Remote sensing', 'Sentinel-2, Landsat, MODIS, LiDAR, elevation models'],
  ['Code and data', 'Python, GeoPandas, R, machine learning'],
  ['Design', 'AutoCAD, SketchUp, Blender, Illustrator, Photoshop'],
  ['Languages', 'Sinhala, English'],
];
export const paper = {
  title: 'From Self-Organization to Regulation: A Bio-Inspired Agent-Based Model for Integrated Urban Planning and Growth Management in Western Province, Sri Lanka',
  by: 'Miral Seneviratne, N.B.S. Madusanka, Priyanwada I. Singhapathirana',
  venue: '1st International Online Conference on Urban Sciences (IOCUS 2026), MDPI Sciforum, May 2026',
  url: 'https://sciforum.net/paper/30979',
};
