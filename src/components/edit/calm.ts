/* Inside the editor's screen the page stands still: it behaves as for a visitor who asked for less motion, so nothing slides away
   from the pointer. Runs before anything else on the page. Outside the editor (the Preview buttons) the real motion plays. */
export const CALM = `(function(){if(self===top)return;document.documentElement.setAttribute('data-editing','');
var M=function(q){return q.replace(/\\(\\s*prefers-reduced-motion:\\s*reduce\\s*\\)/g,'(min-width:0px)').replace(/\\(\\s*prefers-reduced-motion:\\s*no-preference\\s*\\)/g,'(max-width:0px)')};
var m=window.matchMedia.bind(window);window.matchMedia=function(q){return m(M(q))};
var seen=new WeakSet(),fix=function(L){for(var i=0;i<L.length;i++){var r=L[i];if(r.media&&/reduced-motion/.test(r.media.mediaText))r.media.mediaText=M(r.media.mediaText);if(r.cssRules)fix(r.cssRules)}},all=function(){for(var i=0;i<document.styleSheets.length;i++){var s=document.styleSheets[i];if(seen.has(s))continue;try{fix(s.cssRules);seen.add(s)}catch(e){}}};
all();addEventListener('load',all,true);document.addEventListener('DOMContentLoaded',all);})()`;
