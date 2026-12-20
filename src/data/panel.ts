/* The left panel of the homepage: a quote for the day, the work now, the year, and how to get in touch. */
import { person } from './site';
/* Checked in the original texts (Project Gutenberg), except Whyte (Project for Public Spaces) and the last Muir line (Sierra Club) */
export const quotes: [string, string][] = [
  ['A city is more than a place in space, it is a drama in time.', 'Patrick Geddes, Civics'],
  ['When we try to pick out anything by itself, we find it hitched to everything else in the universe.', 'John Muir, My First Summer in the Sierra'],
  ['What is the city but the people?', 'William Shakespeare, Coriolanus'],
  ['Heaven is under our feet as well as over our heads.', 'Henry David Thoreau, Walden'],
  ['What attracts people most, it would appear, is other people.', 'William H. Whyte, The Social Life of Small Urban Spaces'],
  ['In Wildness is the preservation of the World.', 'Henry David Thoreau, Walking'],
  ['Houses make a town, but citizens a city.', 'Jean-Jacques Rousseau, The Social Contract'],
  ['The clearest way into the Universe is through a forest wilderness.', 'John Muir, John of the Mountains'],
];
export const current = { text: 'A playable learning tool for knowledge of elephant behaviour and empathy for coexistence.', by: 'Research Assistant, SCREEN, University of Moratuwa', href: '/work/coexistence/' };
const card = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Amendra;Miral', `FN:${person.name}`, 'TITLE:Researcher in urban informatics and planning', `EMAIL:${person.email}`, 'URL:https://miralamendra.github.io', 'END:VCARD', ''].join('\r\n');
export const vcard = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(card);
