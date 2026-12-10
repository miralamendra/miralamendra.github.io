/* Content shared by the meadow designs. Plain, professional copy from the CV. */
export const person = {
  name: 'Miral Seneviratne',
  full: 'Miral Amendra Seneviratne',
  role: 'Urban informatics and planning',
  place: 'Sri Lanka',
  now: 'Research Assistant, University of Moratuwa',
  email: 'miralamendra@gmail.com',
  linkedin: 'https://www.linkedin.com/in/miral-amendra',
};
export const headline = ['I study how places change,', 'and build ways to see it.'];
export const publication = {
  title: 'From Self-Organization to Regulation: A Bio-Inspired Agent-Based Model for Integrated Urban Planning and Growth Management in Western Province, Sri Lanka',
  short: 'From Self-Organization to Regulation',
  authors: ['Miral Seneviratne', 'N.B.S. Madusanka', 'Priyanwada I. Singhapathirana'],
  venue: 'Proceedings of the 1st International Online Conference on Urban Sciences (IOCUS 2026)',
  session: 'Urban Planning and Design Session',
  publisher: 'MDPI Sciforum',
  date: 'May 2026',
  url: 'https://sciforum.net/paper/30979',
  summary: 'An agent-based model built on the adaptive behaviour of Physarum polycephalum. It compares self-organised, market-driven growth with regulated growth across the Western Province, as a tool for integrated urban planning and growth management.',
  cite: 'Seneviratne, M., Madusanka, N. B. S., & Singhapathirana, P. I. (2026). From self-organization to regulation: A bio-inspired agent-based model for integrated urban planning and growth management in Western Province, Sri Lanka. Proceedings of the 1st International Online Conference on Urban Sciences (IOCUS 2026). MDPI Sciforum. https://sciforum.net/paper/30979',
};
export const projects = [
  { n: '01', title: 'A bio-inspired model of regional growth', kind: 'Agent-based modelling', status: 'Published',
    text: 'An agent-based model built on the adaptive behaviour of Physarum polycephalum, comparing self-organised and regulated growth in the Western Province.',
    spec: [['Field', 'Agent-based modelling'], ['Tools', 'Python'], ['Outcome', 'IOCUS 2026, MDPI Sciforum', '/publication']] },
  { n: '02', title: 'Land use change in Dambulla', kind: 'Remote sensing', status: 'Research',
    text: 'Multi-temporal satellite imagery used to map land use transformation, urban expansion and its environmental impact.',
    spec: [['Field', 'Remote sensing'], ['Data', 'Sentinel, Landsat'], ['Outcome', 'Land use change model']] },
  { n: '03', title: 'Human–elephant conflict in Sri Lanka', kind: 'Spatial assessment', status: 'Research',
    text: 'The Land Use Conflict Identification Strategy applied to habitat fragmentation and conflict zones, informing conservation planning and mitigation.',
    spec: [['Field', 'Spatial assessment'], ['Method', 'LUCIS, GIS'], ['Outcome', 'Conservation planning inputs']] },
  { n: '04', title: 'Coexistence, learned through play', kind: 'Serious games', status: 'Current',
    text: 'An AI-integrated serious game grounded in behavioural ecology and spatial dynamics, evaluating decision-making and coexistence literacy across conflict-prone landscapes.',
    spec: [['Field', 'Serious games'], ['Approach', 'AI, behavioural ecology'], ['Status', 'In development']] },
];
export const about = 'I am an urban informatics and planning graduate of the University of Moratuwa and a Research Assistant with the Sustainable Coexistence Research & Education Network. My work combines GIS, remote sensing, agent-based modelling and machine learning to study land use change and human–wildlife coexistence.';
export const facts = [
  ['Education', 'BSc (Hons.) Urban Informatics and Planning, University of Moratuwa, 2026 · GPA 3.79'],
  ['Membership', 'Institute of Town Planners Sri Lanka'],
  ['Languages', 'Sinhala, English'],
];
export const experience = [
  { when: '2026 — Present', role: 'Research Assistant', org: 'Sustainable Coexistence Research & Education Network, University of Moratuwa',
    text: 'An AI-integrated serious game for scenario-based decision-making and human–elephant coexistence literacy.' },
  { when: '2025', role: 'GIS & Spatial Planning Intern', org: 'Mahaweli Authority of Sri Lanka',
    text: 'Land-use assessments for the Thambuttegama and Weli Oya townships, cadastral documentation in SLD99, and drone and LiDAR surveys in Dambulla.' },
  { when: '2026 — Publication', role: 'From Self-Organization to Regulation', org: 'IOCUS 2026, MDPI Sciforum · with N.B.S. Madusanka and P.I. Singhapathirana', href: '/publication',
    text: 'A bio-inspired agent-based model for integrated urban planning and growth management in the Western Province.' },
];
export const capabilities = [
  ['Geospatial analysis', 'ArcGIS Pro, QGIS, Google Earth Engine, spatial statistics'],
  ['Modelling', 'Agent-based models, cellular automata, urban growth simulation'],
  ['Remote sensing', 'Sentinel-2, Landsat, MODIS, LiDAR, DEM analysis'],
  ['Data science', 'Python, GeoPandas, R, machine learning, SHAP'],
];
