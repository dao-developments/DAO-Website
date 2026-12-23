import type home from '../../content/home.json';
import { cms } from './cms';

export type Home = typeof home;
/** the home page's content (and the footer's), from the editor: content/home.json holds its shape */
export const getHome = (): Home => cms().home;
