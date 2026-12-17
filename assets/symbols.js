// Interface symbols. All role artwork is loaded from roles/<id>.svg.
const strokes={
 rows:'M4 5h16M4 12h16M4 19h16',
 offline:'M4 14v5h16v-5M12 3v11m-5-5 5 5 5-5',
 next:'M4 12H20M14 6L20 12 14 18',back:'M20 12H4M10 6 4 12 10 18',down:'M6 9 12 15 18 9',
 close:'M6 6L18 18M6 18 18 6',check:'m4 12 5 5 11-11',more:'m9 5 7 7-7 7',
 book:'M12 6C10 4 5 4 2 5v14c3-1 8-1 10 1 2-2 7-2 10-1V5c-3-1-8-1-10 1v14M6 9h2m8 0h2',
 file:'M4 4h6l2 3h9v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5zM3 10h18',
 log:'M6 3h14v18H6zM3 7h5M3 12h5M3 17h5M11 8h5M11 12h5M11 16h3',
 edit:'m4 15 12-12 5 5L9 20l-6 1zM14 5l5 5M4 15l5 5',
 settings:'M4 6h9m5 0h2M4 12h3m5 0h8M4 18h9m5 0h2M13 4h4v4h-4zM7 10h4v4H7zM13 16h4v4h-4z',
 lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
 shield:'M12 2q5 3 9 3v6q0 6-9 11-9-5-9-11V5q4 0 9-3Zm-4 9 3 3 5-5',
 fire:'M12 22C3 22 1 13 7 6Q7 11 10 11Q15 7 11 2Q19 5 20 13Q21 21 12 22ZM12 22C8 22 8 17 13 14Q17 20 12 22Z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 shuffle:'M4 10A8 8 0 0 1 18 6l2 3m0-5v5h-5M20 14A8 8 0 0 1 6 18l-2-3m0 5v-5h5',
 star:'M12 2 15 9l7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z',
 award:'M7 3h10v5q0 6-5 7-5-1-5-7Zm0 2H3v2q0 5 6 5m8-7h4v2q0 5-6 5m-3 3v6m-5 0h10',
 people:'M4 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2M10 3a4 4 0 1 0 .01 0M17 4a4 4 0 0 1 0 7M18 14q4 1 3 6',
 search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6', clock:'M12 3a9 9 0 1 0 .01 0M12 7v6l4 2',
 bell:'M4 18h16l-2-4v-4a6 6 0 0 0-12 0v4zM12 2v2m-2 17h4',
 door:'M2 21h20M5 21V3h14v18m-4-8h1M9 7h6',
 hand:'M8 13V5a1.5 1.5 0 0 1 3 0v6M11 6V3.5a1.5 1.5 0 0 1 3 0V11M14 6a1.5 1.5 0 0 1 3 0v6m0-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7Q9 22 6 17l-3-5q1-3 5 1',
 erase:'M3 13 14 2l8 8-11 11H8l-5-5Zm5-5 8 8m-7 5h12',
 pin:'m14 2 8 8m-2-2-7 8v4l-9-9h4l8-7m-7 12-6 6',
 select:'M4 3 20 10l-7 3 6 6-3 3-6-6-3 5Z',
 info:'M12 3a9 9 0 1 0 .01 0M12 11v6m0-10v.25',
 home:'m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9',
 eye:'M2 12Q12-3 22 12 12 27 2 12ZM12 8.5a3.5 3.5 0 1 0 .01 0',
 chain:'m9 9 4-4a4.3 4.3 0 0 1 6 6l-4 4M9 9l-4 4a4.3 4.3 0 1 0 6 6l4-4m-6 0 6-6',
 blood:'M12 2C9 8 5 11 5 15a7 7 0 0 0 14 0C19 11 15 8 12 2ZM9 14q-1 3 2 4',
 tower:'M4 22h16m-14 0V10H4l8-8 8 8h-2v12M6 10h12M12 13a3 3 0 1 0 .01 0',
 fog:'M3 7h13m3 0h2M6 12h15M3 17h6m4 0h5',
 skull:'M8 21h8v-4C25 13 20 3 12 3S-1 13 8 17Zm1-11v1m6-1v1m-3 7v3',
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 stamp:'M3 19v-4h4q5-1 2-7a4 4 0 1 1 6 0q-3 6 2 7h4v4ZM6 22h12',
 undo:'M8 4 3 9l5 5M3 9h11q7 0 7 6t-7 6H9',
 note:'M4 3h16v12l-6 6H4ZM14 21v-6h6M8 8h8m-8 4h4',
 alert:'M12 2 1 21h22ZM12 9v4m0 4v.2',
 trash:'M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7',
 sound:'M11 5 6 9H3v6h3l5 4ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
 mute:'M11 5 6 9H3v6h3l5 4ZM22 9l-6 6M16 9l6 6'
};
function icon(name){
  return `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
}
const artFailures = new Set();
function roleArt(r){
  if (typeof r === 'string') r = ROLES[r];
  if (!r) return '';
  const fallback = `<span class="emoji" aria-hidden="true">${r.glyph}</span>`;
  if (APP.meta.emojiOnly || artFailures.has(r.id)) return `<span class="art">${fallback}</span>`;
  const slug = r.id.toLowerCase().replace(/ /g,'-');
  return `<span class="art"><img width="64" height="64" src="./assets/roles/${slug}.svg" alt="" draggable="false" onerror="artFailures.add('${r.id}');this.remove()">${fallback}</span>`;
}
function obscuredArt(){
  const fallback = `<span class="emoji" aria-hidden="true">🌫️</span>`;
  if (APP.meta.emojiOnly || artFailures.has('obscured')) return `<span class="art">${fallback}</span>`;
  return `<span class="art"><img width="64" height="64" src="./assets/obscured.svg" alt="" draggable="false" onerror="artFailures.add('obscured');this.remove()">${fallback}</span>`;
}
const locationAtlas='./assets/locations.webp';
function visualArt(vis){
  if (vis.roleId) return roleArt(vis.roleId);
  if (vis.obscured) return obscuredArt();
  const type = {'🔍':'search','🔔':'bell','🕰️':'tower','🩸':'blood','☠️':'skull','🔒':'lock','⛓️':'chain','🌫️':'fog'}[vis.glyph];
  const place=vis.cls?.split(' ')[0];
  if(['loc-crime','loc-clock','loc-blood'].includes(place)){
    const image=artFailures.has('atlas')?'':`<img src="${locationAtlas}" alt="" draggable="false" onerror="artFailures.add('atlas');this.remove()">`;
    return `<span class="place-view ${place}" aria-hidden="true">${icon(type)}${image}</span>`;
  }
  return icon(type || 'door');
}
