/* Anything on the page can open the walkthrough (the Grand Mosque button, Honours' "See the model") without importing it. */
export const WALK_EVENT = 'dao:walkthrough';
export const openWalkthrough = () => window.dispatchEvent(new Event(WALK_EVENT));
