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
 mute:'M11 5 6 9H3v6h3l5 4ZM22 9l-6 6M16 9l6 6',
 music:'M9 18V5l12-2v13M9 18a3 3 0 1 1-2-2.83M21 16a3 3 0 1 1-2-2.83'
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

// The two halves meet at the brass lock. All motion is clipped to the header.
function arrestChainsArt(){
  const link=x=>`<g transform="translate(${x} 13)" stroke-linejoin="round">
    <rect x="-11" y="-6.6" width="22" height="13.2" rx="6" fill="#10171e" stroke="#080f14" stroke-width="3"/>
    <rect x="-9.8" y="-5.3" width="19.6" height="10.6" rx="4.7" fill="none" stroke="#91aabd" stroke-width="3.9"/>
    <path d="M-9.6-1Q-9.3-5.9-5-5.9H5Q9-5.9 9.6-2" stroke="#f1f8fa" stroke-width="1.65" stroke-linecap="round" fill="none"/>
    <path d="M-6 5.8H6" stroke="#617a90" stroke-width="1.3"/>
  </g>`;
  const joint=x=>`<g transform="translate(${x} 13)">
    <rect x="-8" y="-2.9" width="16" height="5.8" rx="2.7" fill="#7990a1" stroke="#101923" stroke-width="1.7"/>
    <path d="M-5-1H5" stroke="#e4f4ff" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
  const side=link(8)+link(34)+joint(21)+joint(47);
  return `<span class="tile-seal seal-chains" aria-hidden="true">
    <svg viewBox="0 0 108 26" preserveAspectRatio="xMidYMid slice">
      <g class="chain-a">${side}</g>
      <g class="chain-b"><g transform="translate(108) scale(-1 1)">${side}</g></g>
      <g class="brass-lock">
        <path d="M47 13V9a7 7 0 0114 0v4" fill="none" stroke="#1b1008" stroke-width="6"/>
        <path d="M47 13V9a7 7 0 0114 0v4" fill="none" stroke="#ffe1a0" stroke-width="3.3"/>
        <rect x="42.5" y="9.4" width="23" height="15.5" rx="3" stroke="#160f0b" stroke-width="2" fill="#bd732a"/>
        <rect x="43.5" y="10" width="21" height="12.8" rx="2" fill="#ffc560"/>
        <path d="M45 11H63M45 13V20" stroke="#fff0b8" stroke-width="1.8" stroke-linecap="round"/>
        <path fill="#412919" d="M52.6 17.5a2.9 2.9 0 113 0l1.1 4h-5.1Z"/>
      </g>
    </svg></span>`;
}

// Local SVG artwork, with its origin at the grip and the anvil at y=76.
// No fragment IDs: two identical blood traces can be drawn without a clue.
function gavelArt(){
  return `<svg viewBox="0 -13 120 109" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="38" cy="89" rx="34" ry="4.5" fill="#100d21" opacity=".8"/>
    <path d="M10 82L16 76H60L66 82V88H10Z" fill="#593466" stroke="#170d20" stroke-width="3"/>
    <path d="M11 82L17 76H59L65 82Z" fill="#ffe2a0"/>
    <path d="M10 84H66V88H10Z" fill="#a36543"/>
    <path d="M12 85H63" stroke="#ffd57b" stroke-width="2"/>
    <rect x="15" y="74" width="46" height="5" rx="2.4" fill="#c494ea" stroke="#231129" stroke-width="1.7"/>
    <path d="M19 75.5H56" stroke="#fff2cb" stroke-width="2"/>
    <g class="gavel-wave" opacity="0"><ellipse cx="38" cy="76" rx="28" ry="6.6" stroke="#ffdf93" stroke-width="1.9"/></g>
    <g class="gavel-arm">
      <path d="M40 46H70L99 44Q107 40 111 48V56Q108 64 99 60L70 58H40Z" fill="#623973" stroke="#130c21" stroke-width="3.3"/>
      <path d="M55 47L102 45Q106 44 109 48L60 51Z" fill="#dab3fb"/>
      <path d="M59 55L106 56L104 59L60 57Z" fill="#3c254a"/>
      <path d="M64 46L72 47V57L64 58Z" fill="#f4b35d" stroke="#2d1731" stroke-width="1.5"/>
      <path d="M67 47V55M104 45V55" stroke="#ffebae" stroke-width="2.6"/>
      <rect x="20" y="33" width="34" height="38" rx="4" fill="#552872" stroke="#180e26" stroke-width="3.5"/>
      <path d="M21 37H49V67H21Z" fill="#9153b1"/>
      <path d="M23 37H32V67H23Z" fill="#c78de7"/>
      <path d="M25 37V67" stroke="#f3d8ff" stroke-width="2.4"/>
      <path d="M47 38V65" stroke="#69377d" stroke-width="2"/>
      <rect x="17" y="39" width="40" height="6" rx="2" fill="#ffc269" stroke="#391c2b" stroke-width="2"/>
      <rect x="17" y="59" width="40" height="6" rx="2" fill="#ffc269" stroke="#391c2b" stroke-width="2"/>
      <path d="M20 41H42M20 61H42" stroke="#fff2bc" stroke-width="2"/>
      <path d="M37 45L44 52L37 59L30 52Z" fill="#fff0b2" stroke="#49253c" stroke-width="1.8"/>
      <path d="M37 48L41 52L37 56L33 52Z" fill="#864185"/>
      <rect x="14" y="28" width="46" height="11" rx="4" fill="#ba773e" stroke="#231424" stroke-width="3"/>
      <rect x="14" y="65" width="46" height="11" rx="3.7" fill="#b87447" stroke="#231424" stroke-width="3"/>
      <path d="M17 30H53L50 36H17ZM17 67H53L50 73H17Z" fill="#f6bc63"/>
      <path d="M19 31H41M19 68H41" stroke="#fff4c9" stroke-width="2.8"/>
    </g>
    <g class="gavel-rays" opacity="0" stroke="#ffda7c" stroke-width="3.2">
      <path d="M12 68L3 61M10 74H3M66 69L78 62M69 75H88M68 81L77 84" />
      <path d="M6 47V55M2 51H10M90 64V73M86 68H94" stroke="#fff8cf" stroke-width="2.5"/>
      <path d="M16 76H59" stroke="#fff8e2" stroke-width="4"/>
    </g>
  </svg>`;
}

// Noir graphic-novel gunshot hole, torn paper burst & crimson blood splatter for killed roles
function killShotArt() {
  return `<span class="tile-seal seal-shot" aria-hidden="true"><svg viewBox="0 0 100 100" preserveAspectRatio="none">`
    + `<g class="shot-blood">`
    + `<path fill="#d82c34" fill-opacity=".9" d="M44 37 54 1 63 5 51 39Z"/>`
    + `<path fill="#e3484c" fill-opacity=".82" d="M48 36 65 24 72 29 85 20 89 27 72 41 75 56 52 57 44 47Z"/>`
    + `<path fill="#d62830" fill-opacity=".92" d="M13 28 35 27 42 18 50 32 42 45 23 42Z"/>`
    + `<path fill="#dc3138" fill-opacity=".9" d="M34 44-2 57 2 67 37 52Z"/>`
    + `<path fill="#e54d50" fill-opacity=".78" d="M35 51 17 69 24 74 40 55Z"/>`
    + `<path fill="#df3d42" fill-opacity=".8" d="M47 52 60 66 52 70 43 57Z"/>`
    + `<path fill="#e14348" fill-opacity=".84" d="M18 11 25 10 27 16 21 18 16 14Z"/>`
    + `<path fill="#dc3238" fill-opacity=".85" d="M4 27 10 28 6 31Z"/>`
    + `<path fill="#e44b4f" fill-opacity=".76" d="M76 47 83 45 84 52 79 54Z"/>`
    + `<path fill="#e44b4f" fill-opacity=".68" d="M46 77 52 76 53 83 48 84Z"/>`
    + `</g>`
    + `<g class="shot-drip">`
    + `<path fill="#d4272f" fill-opacity=".94" d="M39.5 52 45.5 52 47 101 38 101Z"/>`
    + `<path fill="#b31b22" fill-opacity=".55" d="M44 53 45.5 53 47 101 44.5 101Z"/>`
    + `</g>`
    + `<g class="shot-hole">`
    + `<path fill="#6d161a" fill-opacity=".35" transform="translate(1.5 1.8)" d="M42 22 46 31 55 24 52 35 61 36 53 42 60 49 50 49 54 58 45 53 42 64 38 53 29 59 32 49 23 48 31 42 22 36 32 35 28 26 37 31Z"/>`
    + `<path fill="#c2c8cc" stroke="#181c20" stroke-width=".6" stroke-linejoin="round" d="M42 22 46 31 55 24 52 35 61 36 53 42 60 49 50 49 54 58 45 53 42 64 38 53 29 59 32 49 23 48 31 42 22 36 32 35 28 26 37 31Z"/>`
    + `<path fill="#d9dfe3" d="M42 28 45 34 51 30 49 37 55 38 49 42 54 47 47 47 49 53 44 49 42 56 39 49 33 53 35 46 29 45 34 42 29 38 35 37 33 31 39 34Z"/>`
    + `<path fill="#080a0c" d="M35 39 39 35 45 36 48 34 47 39 49 44 45 48 39 49 35 46 34 42Z"/>`
    + `</g>`
    + `</svg></span>`;
}

// Post-game Reveal All ("檢視真相") comic-noir status stickers
function truthSkullArt() {
  return `<span class="truth-mark mark-skull" title="已身亡" aria-hidden="true"><svg viewBox="0 0 36 36">`
    + `<g transform="rotate(-5 18 18)">`
    + `<path fill="#ea7870" stroke="#080b0e" stroke-width="2.7" stroke-linejoin="round" d="M7 15C7 7 12 4 19 4C27 4 31 8 31 15C31 20 29 24 25 25.5V31H21.5V27.5H18.5V31H15V27.5H12.5V31H10V25C7.8 23.2 7 19.5 7 15Z"/>`
    + `<path fill="#f5a19a" opacity=".55" d="M12 8.5C15 6.8 21 6.8 25 9C22 8.8 15.5 9.2 12 12Z"/>`
    + `<polygon fill="#080b0e" points="10.5,14.5 16,15.5 14.8,21 10.5,19.8"/>`
    + `<polygon fill="#080b0e" points="21.5,15.2 27,13.5 27.5,19 22.8,20.5"/>`
    + `</g></svg></span>`;
}

function truthTaintArt() {
  return `<span class="truth-mark mark-taint" title="被玷汙" aria-hidden="true"><svg viewBox="0 0 42 36">`
    + `<g fill="#be8ef5" stroke="#080b0e" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">`
    + `<text x="9.5" y="21" font-family="Georgia,sans-serif" font-weight="900" font-size="16" text-anchor="middle" transform="rotate(-24 9.5 15)">?</text>`
    + `<text x="21.5" y="29" font-family="Georgia,sans-serif" font-weight="900" font-size="28" text-anchor="middle" transform="rotate(4 21.5 18)">?</text>`
    + `<text x="33" y="29.5" font-family="Georgia,sans-serif" font-weight="900" font-size="15.5" text-anchor="middle" transform="rotate(28 33 24)">?</text>`
    + `</g></svg></span>`;
}

function truthCuffsArt() {
  return `<span class="truth-mark mark-cuffs" title="已逮捕" aria-hidden="true"><svg viewBox="0 0 38 36">`
    + `<g stroke="#080b0e" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">`
    + `<path fill="none" stroke="#080b0e" stroke-width="5.2" d="M16.2 20 21.8 15.6"/>`
    + `<path fill="none" stroke="#d9e3ea" stroke-width="2.1" d="M16.2 20 21.8 15.6"/>`
    + `<path fill-rule="evenodd" fill="#e6eef3" d="M11.5 16.7a7.8 7.8 0 1 0 0 15.6a7.8 7.8 0 1 0 0-15.6ZM11.5 20.5a4 4 0 1 1 0 8a4 4 0 1 1 0-8Z"/>`
    + `<path fill-rule="evenodd" fill="#e6eef3" d="M26.5 3.9a7.6 7.6 0 1 0 0 15.2a7.6 7.6 0 1 0 0-15.2ZM26.5 7.7a3.8 3.8 0 1 1 0 7.6a3.8 3.8 0 1 1 0-7.6Z"/>`
    + `</g></svg></span>`;
}

function truthObscuredArt() {
  return `<span class="truth-mark mark-obscured" title="被遮蔽" aria-hidden="true"><svg viewBox="0 0 36 36">`
    + `<circle cx="18" cy="18" r="14" fill="#eef3f6" stroke="#080b0e" stroke-width="2.8"/>`
    + `<circle cx="18" cy="18" r="9.6" fill="none" stroke="#080b0e" stroke-width="2.3"/>`
    + `<path d="M12.8 12.8 23.2 23.2M23.2 12.8 12.8 23.2" stroke="#080b0e" stroke-width="3.2" stroke-linecap="round"/>`
    + `</svg></span>`;
}
