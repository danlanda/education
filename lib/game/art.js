/* איורים – מצוירים בקוד (SVG), בלי קבצי תמונה */

let GID = 0;
function rng(seed){ let s = 7; for(const c of seed) s = (s*31 + c.charCodeAt(0)) >>> 0; return ()=>{ s = (s*1664525 + 1013904223) >>> 0; return s/4294967296; }; }
export const star4 = (x,y,r,fill='#fff6c8',op=1)=>`<path d="M${x} ${y-r}L${x+r*.22} ${y-r*.22}L${x+r} ${y}L${x+r*.22} ${y+r*.22}L${x} ${y+r}L${x-r*.22} ${y+r*.22}L${x-r} ${y}L${x-r*.22} ${y-r*.22}Z" fill="${fill}" opacity="${op}"/>`;

export function sky(id, night, top, bottom, seed, sun){
  const t = night ? '#0b0a2a' : top, b = night ? '#3a2c70' : bottom;
  let s = `<defs><linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <radialGradient id="${id}glow"><stop offset="0" stop-color="#fff7c2" stop-opacity=".95"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient></defs>
    <rect width="800" height="320" fill="url(#${id}sky)"/>`;
  if(night){
    const r = rng(seed);
    for(let i=0;i<46;i++) s += `<circle cx="${(r()*800).toFixed(0)}" cy="${(r()*190).toFixed(0)}" r="${(r()*1.6+.5).toFixed(1)}" fill="#fff" opacity="${(r()*.6+.4).toFixed(2)}"/>`;
    s += `<circle cx="660" cy="80" r="80" fill="url(#${id}glow)" opacity=".5"/><circle cx="660" cy="80" r="28" fill="#fdf3c4"/><circle cx="650" cy="74" r="5" fill="#efe2a8"/><circle cx="668" cy="90" r="4" fill="#efe2a8"/>`;
  } else if(sun){
    s += `<circle cx="${sun[0]}" cy="${sun[1]}" r="120" fill="url(#${id}glow)" opacity=".8"/><circle cx="${sun[0]}" cy="${sun[1]}" r="38" fill="#fff4b8"/>`;
  }
  return s;
}
export function eraserFig(x,y,s=1,op=1){
  return `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}">
    <ellipse cx="0" cy="48" rx="46" ry="7" fill="#000" opacity=".35"/>
    <path d="M0 -72C-24 -72 -36 -50 -36 -28L-50 46Q0 58 50 46L36 -28C36 -50 24 -72 0 -72Z" fill="#0d0716"/>
    <path d="M-36 -10Q-60 10 -52 40L-40 40Q-44 14 -30 0Z" fill="#160c24"/><path d="M36 -10Q60 10 52 40L40 40Q44 14 30 0Z" fill="#160c24"/>
    <path d="M0 -62C-15 -62 -22 -48 -22 -34Q0 -20 22 -34C22 -48 15 -62 0 -62Z" fill="#000"/>
    <ellipse cx="-8" cy="-40" rx="7" ry="4" fill="#ff4d6d" opacity=".35"/><ellipse cx="8" cy="-40" rx="7" ry="4" fill="#ff4d6d" opacity=".35"/>
    <ellipse cx="-8" cy="-40" rx="3.4" ry="1.8" fill="#ff8095"/><ellipse cx="8" cy="-40" rx="3.4" ry="1.8" fill="#ff8095"/>
  </g>`;
}
function boat(x,y,k,sail){
  return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-34 0L34 0L26 14Q0 20 -26 14Z" fill="#6b3f22" stroke="#3a2414" stroke-width="2.5"/>
    <path d="M0 0V-46" stroke="#3a2414" stroke-width="3"/><path d="M-22 -40H22V-8H-22Z" fill="${sail}" stroke="#3a2414" stroke-width="1.5" opacity=".95"/></g>`;
}
function camel(x,y,s,c){
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
    <ellipse cx="0" cy="0" rx="24" ry="11"/><ellipse cx="3" cy="-9" rx="11" ry="10"/>
    <path d="M-18 -4Q-27 -10 -28 -25L-22 -27Q-20 -13 -11 -6Z"/><ellipse cx="-30" cy="-27" rx="8" ry="4.5"/>
    <rect x="-17" y="5" width="3.5" height="24" rx="1.5"/><rect x="-10" y="5" width="3.5" height="24" rx="1.5"/>
    <rect x="9" y="5" width="3.5" height="24" rx="1.5"/><rect x="15" y="5" width="3.5" height="24" rx="1.5"/>
    <path d="M23 -2Q30 4 27 12" stroke="${c}" stroke-width="2" fill="none"/>
    <rect x="-4" y="-24" width="14" height="8" rx="3" fill="#b03a2e" opacity=".85"/></g>`;
}
function horse(x,y,s,c,flip){
  return `<g transform="translate(${x} ${y}) scale(${flip?-s:s} ${s})" fill="${c}">
    <ellipse cx="0" cy="0" rx="24" ry="10"/><path d="M16 -4Q24 -20 30 -28L38 -24Q34 -12 26 2Z"/><path d="M30 -28L44 -20L42 -14L32 -18Z"/>
    <path d="M28 -30L30 -36L33 -29Z"/><path d="M22 -16Q18 -24 26 -30" stroke="#2b1838" stroke-width="3" fill="none" opacity=".55"/>
    <rect x="-19" y="5" width="4" height="22" rx="1.5"/><rect x="-11" y="5" width="4" height="22" rx="1.5"/><rect x="11" y="5" width="4" height="22" rx="1.5"/><rect x="18" y="4" width="4" height="22" rx="1.5"/>
    <path d="M-23 -4Q-34 2 -32 18" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
}
function ger(x,y,k,night){
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path d="M-46 0V-30H46V0Z" fill="${night?'#c9c2d8':'#fbf6ea'}" stroke="#3a2a40" stroke-width="2.5"/>
    <path d="M-50 -30Q0 -64 50 -30Z" fill="${night?'#b3abc8':'#f1e7d0'}" stroke="#3a2a40" stroke-width="2.5"/>
    <path d="M-46 -20H46M-46 -12H46" stroke="#b03a2e" stroke-width="2"/><path d="M-6 -56H6V-50H-6Z" fill="#6b4a2b"/>
    <path d="M-10 0V-22H10V0Z" fill="${night?'#ffcf5a':'#d2452c'}" stroke="#3a2a40" stroke-width="2"/>${night?'<path d="M-10 0L-26 10H26L10 0Z" fill="#ffcf5a" opacity=".35"/>':''}
    <path d="M0 -58Q-8 -74 2 -84Q12 -94 4 -108" stroke="#fff" stroke-width="5" fill="none" opacity=".55" stroke-linecap="round"/></g>`;
}
function elephant(x,y,s,c){
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
    <ellipse cx="0" cy="0" rx="30" ry="19"/><circle cx="-30" cy="-8" r="14"/><path d="M-40 -2Q-50 14 -44 30L-38 30Q-42 16 -32 4Z"/>
    <path d="M-24 -18Q-14 -24 -18 -4Q-22 4 -28 -2Z" fill="#000" opacity=".18"/><path d="M-41 4Q-48 8 -50 4" stroke="#fff6e6" stroke-width="3" fill="none" stroke-linecap="round"/>
    <rect x="-22" y="10" width="9" height="22" rx="3"/><rect x="-8" y="10" width="9" height="22" rx="3"/><rect x="9" y="10" width="9" height="22" rx="3"/><rect x="21" y="8" width="9" height="22" rx="3"/>
    <path d="M29 -4Q38 0 36 10" stroke="${c}" stroke-width="3" fill="none"/>
    <path d="M-12 -22H14V-14H-12Z" fill="#b03a2e"/><circle cx="0" cy="-30" r="6" fill="#e8b88a"/><path d="M-5 -24H5V-17H-5Z" fill="#7a3a2a"/></g>`;
}
function roof(cx,y,w,h,fill){
  return `<path d="M${cx-w/2-14} ${y-14}Q${cx-w/2+w*.08} ${y+2} ${cx-w/2+w*.2} ${y}L${cx+w/2-w*.2} ${y}Q${cx+w/2-w*.08} ${y+2} ${cx+w/2+14} ${y-14}L${cx+w*.3} ${y-h}L${cx-w*.3} ${y-h}Z" fill="${fill}"/>
    <path d="M${cx-w*.3} ${y-h}L${cx+w*.3} ${y-h}" stroke="#f0c35a" stroke-width="4"/>`;
}
function facade(x,y,w,h,color,night,seed){
  const r = rng(seed); let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"/><rect x="${x}" y="${y}" width="${w}" height="8" fill="#000" opacity=".12"/>`;
  const cols = Math.max(2, Math.floor(w/30)), gap = w/cols;
  for(let ry=y+26; ry<y+h-40; ry+=46) for(let c=0;c<cols;c++){
    const wx = x + c*gap + gap/2 - 7, lit = night && r()>.35;
    s += `<path d="M${wx} ${ry+26}V${ry+8}A7 7 0 0 1 ${wx+14} ${ry+8}V${ry+26}Z" fill="${lit?'#ffd36b':night?'#1a1433':'#5a3524'}"/>`;
  }
  return s;
}

const SCENES = {
  lab(id,o){
    // מעבדה עליזה: קיר עם חלון ומדפים, שולחן עבודה, מבחנות, ארלנמאייר מבעבע, מיקרוסקופ ומגנט
    const N = o.night;
    let s = `<defs><linearGradient id="${id}wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${N?'#2c3a66':'#cfeef0'}"/><stop offset="1" stop-color="${N?'#1f2a4d':'#a9dfe2'}"/></linearGradient>
      <linearGradient id="${id}desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b77a"/><stop offset="1" stop-color="#b07a44"/></linearGradient>
      <radialGradient id="${id}glow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#b6ff7a" stop-opacity=".7"/><stop offset="1" stop-color="#b6ff7a" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="320" fill="url(#${id}wall)"/>`;
    for(let i=0;i<9;i++) s += `<path d="M${i*100} 0V214" stroke="${N?'#34447a':'#bfe4e6'}" stroke-width="3"/>`;
    // חלון
    s += `<rect x="560" y="30" width="170" height="120" rx="10" fill="${N?'#0f1640':'#8fd3ff'}" stroke="#fff" stroke-width="8"/><path d="M645 30V150M560 90H730" stroke="#fff" stroke-width="6"/>`
      + (N ? `<circle cx="700" cy="60" r="14" fill="#fff6c2"/>` : `<circle cx="600" cy="62" r="18" fill="#ffe26a"/><ellipse cx="690" cy="120" rx="34" ry="12" fill="#fff" opacity=".9"/>`);
    // מדף עם צנצנות
    s += `<rect x="60" y="78" width="300" height="10" rx="3" fill="#9a6a3a"/>`;
    [[86,'#ff7a7a'],[130,'#7ad0ff'],[176,'#ffd34d'],[226,'#9b7bff'],[276,'#6de09a'],[320,'#ff9fd2']].forEach(([x,c],i)=>{ const h=26+(i%3)*8;
      s += `<rect x="${x-14}" y="${78-h}" width="28" height="${h}" rx="5" fill="#fff" opacity=".55" stroke="#5a7a8a" stroke-width="2"/><rect x="${x-12}" y="${78-h*.6}" width="24" height="${h*.6-2}" rx="3" fill="${c}"/><rect x="${x-10}" y="${74-h}" width="20" height="6" rx="2" fill="#8a5a30"/>`; });
    // לוח עם נוסחאות
    s += `<rect x="380" y="34" width="150" height="96" rx="8" fill="#2f5d4a" stroke="#8a5a30" stroke-width="6"/>
      <text x="455" y="70" text-anchor="middle" font-size="20" font-weight="800" fill="#eaf7e8" font-family="Rubik, Heebo, sans-serif">H₂O</text>
      <path d="M402 98q20 -18 40 0t40 0" stroke="#eaf7e8" stroke-width="3" fill="none"/><circle cx="505" cy="96" r="8" fill="none" stroke="#ffd34d" stroke-width="3"/>`;
    // שולחן
    s += `<rect y="214" width="800" height="106" fill="${N?'#3a2a4a':'#d9a66a'}"/><rect x="0" y="206" width="800" height="22" fill="url(#${id}desk)"/><path d="M0 228H800" stroke="#7a4b2a" stroke-width="3"/>`;
    // ארלנמאייר מבעבע
    s += `<circle cx="210" cy="150" r="70" fill="url(#${id}glow)"/>
      <path d="M196 120V150L160 204Q156 212 166 212H254Q264 212 260 204L224 150V120Z" fill="#ffffff" fill-opacity=".45" stroke="#4a6a7a" stroke-width="3"/>
      <path d="M180 176L166 204Q164 208 170 208H250Q256 208 254 204L240 176Z" fill="#7de06a"/><rect x="192" y="112" width="36" height="10" rx="3" fill="#4a6a7a"/>`;
    [[205,100,7],[218,82,5],[200,64,9],[214,44,6]].forEach(([x,y,r])=> s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#b6ff7a" opacity=".75" stroke="#5aa84a" stroke-width="1.5"/>`);
    // מעמד מבחנות
    s += `<rect x="300" y="186" width="120" height="12" rx="3" fill="#8a5a30"/><rect x="300" y="200" width="120" height="8" rx="3" fill="#6a4020"/>`;
    [['#ff7a7a',318],['#7ad0ff',346],['#ffd34d',374],['#9b7bff',402]].forEach(([c,x])=> s += `<rect x="${x-8}" y="140" width="16" height="66" rx="8" fill="#fff" fill-opacity=".5" stroke="#4a6a7a" stroke-width="2"/><rect x="${x-6}" y="170" width="12" height="34" rx="6" fill="${c}"/>`);
    // מיקרוסקופ
    s += `<g transform="translate(520 120)"><rect x="-6" y="82" width="70" height="12" rx="4" fill="#3a4a6a"/><path d="M40 82V40Q40 30 30 30" stroke="#3a4a6a" stroke-width="10" fill="none" stroke-linecap="round"/>
      <rect x="2" y="-4" width="18" height="52" rx="6" fill="#5a7aa0" transform="rotate(-25 11 22)"/><rect x="0" y="56" width="44" height="8" rx="3" fill="#3a4a6a"/><circle cx="6" cy="-6" r="7" fill="#2a3a5a"/></g>`;
    // מגנט פרסה וזכוכית מגדלת
    s += `<path d="M640 206V172A26 26 0 0 1 692 172V206H676V172A10 10 0 0 0 656 172V206Z" fill="#e0453a"/><rect x="640" y="196" width="16" height="10" fill="#dfe6ea"/><rect x="676" y="196" width="16" height="10" fill="#dfe6ea"/>
      <circle cx="740" cy="178" r="20" fill="#cfefff" fill-opacity=".5" stroke="#6a4020" stroke-width="5"/><path d="M754 192L772 210" stroke="#6a4020" stroke-width="8" stroke-linecap="round"/>`;
    // ביצה בכוס וספר פתוח
    s += `<rect x="96" y="160" width="40" height="50" rx="5" fill="#dff6ff" fill-opacity=".6" stroke="#4a6a7a" stroke-width="2.5"/><ellipse cx="116" cy="180" rx="10" ry="13" fill="#fff4dc" stroke="#c9a06a" stroke-width="2"/>
      <path d="M440 236Q480 226 520 236V262Q480 252 440 262Z" fill="#fffaf0" stroke="#8a6a3a" stroke-width="2"/><path d="M520 236Q560 226 600 236V262Q560 252 520 262Z" fill="#fffaf0" stroke="#8a6a3a" stroke-width="2"/>`;
    return s;
  },
  ocean(id,o){
    let s = sky(id,o.night,'#8fd0f2','#eaf7ff','ocn',[660,72]);
    if(o.night) s += `<path d="M120 0Q150 60 110 90Q160 90 120 170" stroke="#fff6c2" stroke-width="5" fill="none" opacity=".85"/><ellipse cx="300" cy="40" rx="220" ry="46" fill="#1a1440" opacity=".7"/><ellipse cx="620" cy="30" rx="200" ry="40" fill="#1a1440" opacity=".6"/>`;
    else [[150,70,60],[220,60,40],[480,90,70],[540,80,40]].forEach(([x,y,r])=> s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.38}" fill="#fff" opacity=".85"/>`);
    s += `<defs><linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night?'#24306e':'#2f8fc7'}"/><stop offset="1" stop-color="${o.night?'#0d1236':'#13507f'}"/></linearGradient></defs><rect y="196" width="800" height="124" fill="url(#${id}sea)"/>`;
    for(let r=0;r<4;r++) for(let i=0;i<10;i++){ const x=i*88+(r%2)*44-20, y=212+r*28; s += `<path d="M${x} ${y}q22 ${o.night?-20:-12} 44 0t44 0" stroke="#fff" stroke-width="3" fill="none" opacity="${o.night?.35:.45}"/>`; }
    s += `<g transform="translate(400 222)${o.night?' rotate(-7)':''}">
      <path d="M-150 0L150 0L122 48Q0 62 -122 48Z" fill="#7a4b2a" stroke="#3a2414" stroke-width="3"/><path d="M-150 0L-176 -24L-130 -6Z" fill="#7a4b2a" stroke="#3a2414" stroke-width="3"/>
      <path d="M118 0V-30H160L150 0Z" fill="#8a5a30" stroke="#3a2414" stroke-width="3"/><path d="M-138 14H136" stroke="#a8743f" stroke-width="4"/>
      ${[[-70,150],[0,186],[70,140]].map(([x,h])=>`<path d="M${x} 0V-${h}" stroke="#3a2414" stroke-width="5"/>
        <path d="M${x-44} ${16-h}Q${x} ${34-h} ${x+44} ${16-h}L${x+40} ${80-h}Q${x} ${94-h} ${x-40} ${80-h}Z" fill="#fff8e6" stroke="#c9b07a" stroke-width="2"/>
        <path d="M${x-36} ${92-h}Q${x} ${104-h} ${x+36} ${92-h}L${x+32} ${134-h}Q${x} ${144-h} ${x-32} ${134-h}Z" fill="#fff8e6" stroke="#c9b07a" stroke-width="2"/>
        <path d="M${x} -${h}l22 6-22 6z" fill="#c0392b"/>`).join('')}
    </g>`;
    return s;
  },
  snow(id,o){
    let s = sky(id,o.night,'#a9d4f0','#eef8ff','snw',[640,70]);
    if(o.night) s += `<path d="M0 90Q200 40 400 80T800 60" stroke="#5cf09c" stroke-width="22" fill="none" opacity=".35"/><path d="M0 120Q220 70 420 110T800 90" stroke="#a06bff" stroke-width="14" fill="none" opacity=".3"/>`;
    const M = o.night ? '#b8c4e0' : '#ffffff', SH = o.night ? '#7d8ab0' : '#c9def0';
    [[120,70,260],[330,40,300],[560,80,250],[720,60,220]].forEach(([x,top,w])=>{
      s += `<path d="M${x-w/2} 220L${x} ${top}L${x+w/2} 220Z" fill="${SH}"/><path d="M${x-w/2} 220L${x} ${top}L${x+10} 220Z" fill="${M}"/>`;
    });
    s += `<rect y="214" width="800" height="106" fill="${o.night?'#9aa8cc':'#f4fbff'}"/>`;
    s += `<path d="M0 214Q200 200 400 214T800 210V230H0Z" fill="${o.night?'#8a98bd':'#e2f0fa'}"/>`;
    s += `<path d="M120 260l60 10 30-8 50 14M480 250l40 12 60-6 30 12" stroke="#9bc3df" stroke-width="2.5" fill="none"/>`;
    for(let i=0;i<40;i++) s += `<circle cx="${(i*97)%800}" cy="${(i*53)%210}" r="${1.5+(i%3)}" fill="#fff" opacity=".85"/>`;
    return s;
  },
  egypt(id,o){
    let s = sky(id,o.night,'#f7a35c','#ffe3a6','egy',[180,80]);
    s += `<rect y="200" width="800" height="120" fill="${o.night?'#6b5a7a':'#e8c37a'}"/>`;
    s += `<path d="M0 205Q160 186 320 204T640 200T800 206V240H0Z" fill="${o.night?'#7b6a8a':'#f0d08c'}"/>`;
    [[300,90,170],[420,120,120],[200,140,90]].forEach(([x,top,w])=>{
      s += `<path d="M${x-w} 206L${x} ${top}L${x+w} 206Z" fill="${o.night?'#9a8a9a':'#e0b46a'}"/><path d="M${x} ${top}L${x+w} 206L${x+w*.2} 206Z" fill="${o.night?'#7a6a7a':'#c49448'}"/>`;
    });
    s += `<path d="M0 262Q200 240 400 258T800 250V280Q600 270 400 284T0 290Z" fill="${o.night?'#2a3a7a':'#3a8fc7'}"/>`;
    [[90,262],[140,268],[560,256],[610,262]].forEach(([x,y])=> s += `<path d="M${x} ${y}V${y-46}" stroke="#7a5530" stroke-width="5"/><path d="M${x} ${y-46}q-26 -6 -34 8M${x} ${y-46}q26 -6 34 8M${x} ${y-46}q-16 -20 -30 -14M${x} ${y-46}q16 -20 30 -14" stroke="#3f7a3a" stroke-width="6" fill="none" stroke-linecap="round"/>`);
    // כניסה לקבר בעמק המלכים
    s += `<path d="M600 206L640 120L800 110V206Z" fill="${o.night?'#8a7a8a':'#d9a95e'}"/><path d="M690 206V160Q712 144 734 160V206Z" fill="#2a1a10"/>`;
    for(let i=0;i<4;i++) s += `<rect x="${684-i*6}" y="${206+i*6}" width="${56+i*12}" height="6" fill="${o.night?'#9a8a9a':'#e8c37a'}" stroke="#a8743f" stroke-width="1"/>`;
    return s;
  },
  space(id,o){
    let s = `<rect width="800" height="320" fill="#05041a"/>`;
    for(let i=0;i<70;i++) s += `<circle cx="${(i*113)%800}" cy="${(i*67)%220}" r="${(i%4)?1:1.8}" fill="#fff" opacity="${.4+(i%5)/10}"/>`;
    s += `<circle cx="640" cy="80" r="46" fill="#2f6fd1"/><path d="M606 60q20 -10 30 6t26 4q10 18 -10 24t-30 -6q-20 6 -16 -28z" fill="#3a9a4a"/><path d="M612 104q30 10 56 -4" stroke="#fff" stroke-width="6" fill="none" opacity=".7" stroke-linecap="round"/><circle cx="640" cy="80" r="46" fill="none" stroke="#9fd0ff" stroke-width="3" opacity=".6"/>`;
    s += `<path d="M0 230Q200 200 400 222T800 214V320H0Z" fill="#9a9aa6"/><path d="M0 250Q260 236 520 250T800 244V320H0Z" fill="#b4b4be"/>`;
    [[120,270,26],[330,288,18],[520,264,30],[700,290,20]].forEach(([x,y,r])=> s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.35}" fill="#8a8a96"/><ellipse cx="${x}" cy="${y-2}" rx="${r*.8}" ry="${r*.25}" fill="#7a7a86"/>`);
    // רכב הנחיתה "הנשר"
    s += `<g transform="translate(330 214)"><path d="M-34 10L-50 40M34 10L50 40M-20 14L-26 40M20 14L26 40" stroke="#c9c9c9" stroke-width="4"/><rect x="-36" y="-8" width="72" height="26" fill="#e8b84a" stroke="#8a6a1a" stroke-width="2"/>
      <path d="M-26 -8L-20 -40H20L26 -8Z" fill="#d8d8e0" stroke="#7a7a86" stroke-width="2"/><rect x="-8" y="-32" width="16" height="12" fill="#2a2a3a"/></g>`;
    s += `<g transform="translate(430 222)"><path d="M0 0V-56" stroke="#ddd" stroke-width="3"/><rect x="0" y="-56" width="40" height="24" fill="#fff"/>${[0,1,2,3].map(i=>`<rect x="0" y="${-56+i*6}" width="40" height="3" fill="#c0392b"/>`).join('')}<rect x="0" y="-56" width="16" height="12" fill="#2f4fa0"/></g>`;
    [[470,250],[486,256],[502,250],[518,258]].forEach(([x,y])=> s += `<ellipse cx="${x}" cy="${y}" rx="5" ry="3" fill="#7a7a86"/>`);
    return s;
  },
  alexandria(id,o){
    let s = sky(id,o.night,'#f7b98c','#ffe9bd','alx',[150,88]);
    const sea = o.night ? '#1d2a5e' : '#2f8fc7', stone = o.night ? '#cfc6e0' : '#f4ead2', line = '#b9a37a';
    s += `<rect y="212" width="800" height="108" fill="${sea}"/>`;
    for(let i=0;i<16;i++) s += `<rect x="${(i*61)%780}" y="${226+(i*13)%80}" width="${16+(i%4)*7}" height="2.5" rx="1" fill="#fff" opacity=".4"/>`;
    // הספרייה הגדולה
    s += `<path d="M0 218Q160 196 330 210L330 236L0 236Z" fill="${o.night?'#4b4166':'#d8bf86'}"/>`;
    s += `<path d="M28 132L170 92L312 132Z" fill="${stone}" stroke="${line}" stroke-width="2"/><rect x="36" y="132" width="268" height="12" fill="${stone}" stroke="${line}" stroke-width="2"/>`;
    for(let c=0;c<8;c++) s += `<rect x="${48+c*33}" y="144" width="13" height="56" fill="${stone}" stroke="${line}" stroke-width="1.5"/>`;
    s += `<rect x="30" y="200" width="280" height="12" fill="${o.night?'#bdb3d2':'#e6d7b2'}" stroke="${line}" stroke-width="2"/>`;
    s += `<circle cx="170" cy="118" r="9" fill="#e8b84a"/>`;
    // המגדלור של אלכסנדריה
    s += `<path d="M560 216Q650 196 770 216Z" fill="${o.night?'#4b4166':'#c9b07a'}"/>`;
    if(!o.night) s += ''; 
    s += `<g transform="translate(0 38) scale(1 .9)">`;
    s += `<circle cx="664" cy="40" r="58" fill="#ffd96a" opacity="${o.night?'.45':'.28'}"/>`;
    s += `<rect x="622" y="146" width="84" height="64" fill="${stone}" stroke="${line}" stroke-width="2"/><rect x="637" y="92" width="54" height="54" fill="${stone}" stroke="${line}" stroke-width="2"/>`;
    s += `<rect x="649" y="58" width="30" height="34" fill="${stone}" stroke="${line}" stroke-width="2"/><path d="M645 58L664 40L683 58Z" fill="#c98d1e"/>`;
    s += `<path d="M664 22q11 12 0 24q-11-12 0-24z" fill="#ff7a1a"/><path d="M664 30q5 6 0 12q-5-6 0-12z" fill="#ffd23f"/>`;
    [[640,164],[676,164],[652,110],[664,70]].forEach(([x,y])=> s += `<rect x="${x}" y="${y}" width="10" height="16" rx="5" fill="${o.night?'#ffd36b':'#5a3524'}"/>`);
    s += `</g>`;
    s += boat(430,236,1.1,'#fff8e6') + boat(530,262,.8,'#ffd9a0') + boat(360,270,.7,'#f3c6c6');
    return s;
  },
  harbor(id,o){
    let s = sky(id,o.night,'#8fd0f2','#fff0c2','hrb',[640,80]);
    s += `<rect y="214" width="800" height="106" fill="${o.night?'#1d2a5e':'#2f8fc7'}"/>`;
    for(let i=0;i<14;i++) s += `<rect x="${(i*67)%790}" y="${232+(i*11)%70}" width="${18+(i%3)*8}" height="2.5" rx="1" fill="#fff" opacity=".4"/>`;
    s += `<path d="M560 220Q680 196 800 204L800 320L540 320Z" fill="${o.night?'#4b4166':'#d8bf86'}"/>`;
    // הספינה הענקית – סירקוסיה
    s += `<path d="M70 196L470 196L440 250Q270 268 100 250Z" fill="#7a4b2a" stroke="#4a2c18" stroke-width="3"/>`;
    s += `<path d="M84 206H456" stroke="#a8743f" stroke-width="5"/><path d="M92 220H448" stroke="#5c3a1e" stroke-width="2"/>`;
    for(let i=0;i<14;i++) s += `<circle cx="${110+i*24}" cy="232" r="4" fill="#3a2414"/>`;
    [[150,70],[270,46],[390,80]].forEach(([x,top])=>{ s += `<path d="M${x} 196V${top}" stroke="#4a2c18" stroke-width="5"/><path d="M${x-40} ${top+16}Q${x} ${top+40} ${x+40} ${top+16}L${x+36} ${top+96}Q${x} ${top+112} ${x-36} ${top+96}Z" fill="#fff8e6" stroke="#c9b07a" stroke-width="2"/>`; });
    // גן על הסיפון
    [[120,186],[134,182],[330,186],[344,182],[420,186]].forEach(([x,y])=> s += `<circle cx="${x}" cy="${y}" r="9" fill="#5d9a4a"/>`);
    s += `<path d="M150 70l18 6-18 6z" fill="#c0392b"/>`;
    // הגלגלות של ארכימדס והחבל
    s += `<path d="M470 204Q560 196 640 176" stroke="#c9a46b" stroke-width="3" fill="none"/>`;
    s += `<rect x="630" y="118" width="10" height="80" fill="#6b4a2b"/><rect x="690" y="118" width="10" height="80" fill="#6b4a2b"/><rect x="624" y="112" width="82" height="10" fill="#7a5530"/>`;
    [[650,140],[668,150],[686,140]].forEach(([x,y])=> s += `<circle cx="${x}" cy="${y}" r="9" fill="#d8bf86" stroke="#6b4a2b" stroke-width="3"/>`);
    s += `<path d="M650 131L686 131M650 149L686 149M659 140L677 140" stroke="#c9a46b" stroke-width="2"/>`;
    // ארכימדס יושב ומושך ביד אחת
    s += `<g transform="translate(728 196)"><ellipse cx="0" cy="-30" rx="15" ry="20" fill="#f3e2bb"/><circle cx="0" cy="-56" r="10" fill="#e8b48a"/><path d="M-10 -60Q0 -72 10 -60" fill="#d8d8d8"/><path d="M-6 -48Q0 -40 6 -48L4 -42Q0 -38 -4 -42Z" fill="#eee"/><path d="M-12 -34L-40 -48" stroke="#e8b48a" stroke-width="5" stroke-linecap="round"/><rect x="-18" y="-12" width="36" height="12" rx="3" fill="#7a5530"/></g>`;
    s += `<path d="M688 150Q700 150 690 148L688 148" stroke="#c9a46b" stroke-width="2"/><path d="M686 150L688 148" stroke="#c9a46b"/>`;
    return s;
  },
  siege(id,o){
    let s = sky(id,o.night,'#f29b6b','#ffd9a8','sg',[690,70]);
    s += `<rect y="214" width="800" height="106" fill="${o.night?'#1d2a5e':'#2d7fb8'}"/>`;
    for(let i=0;i<16;i++) s += `<rect x="${280+(i*53)%520}" y="${228+(i*13)%80}" width="${16+(i%3)*8}" height="2.5" rx="1" fill="#fff" opacity=".4"/>`;
    // חומות סירקוזה
    const W = o.night ? '#8e86a8' : '#c9b48a', D = o.night ? '#6e6688' : '#a8936a';
    s += `<rect x="0" y="120" width="250" height="110" fill="${W}"/><rect x="0" y="120" width="250" height="110" fill="url(#${id}sky)" opacity=".08"/>`;
    for(let i=0;i<9;i++) s += `<rect x="${i*28}" y="108" width="16" height="14" fill="${W}"/>`;
    for(let r=0;r<4;r++) for(let c=0;c<9;c++) s += `<rect x="${(c*28)+(r%2?14:0)}" y="${132+r*24}" width="26" height="22" fill="none" stroke="${D}" stroke-width="1.5"/>`;
    s += `<rect x="170" y="74" width="62" height="156" fill="${W}" stroke="${D}" stroke-width="2"/>`;
    for(let i=0;i<3;i++) s += `<rect x="${172+i*22}" y="62" width="14" height="14" fill="${W}"/>`;
    s += `<rect x="190" y="104" width="12" height="20" rx="6" fill="#3a2a1a"/>`;
    // הצבת של ארכימדס: זרוע ענקית, שרשרת וטופר
    s += `<path d="M228 92L520 40" stroke="#6b4a2b" stroke-width="12" stroke-linecap="round"/><path d="M228 92L520 40" stroke="#8a6238" stroke-width="5" stroke-linecap="round"/>`;
    s += `<circle cx="228" cy="92" r="12" fill="#5a3a1e"/><path d="M520 40V120" stroke="#3a3a3a" stroke-width="4" stroke-dasharray="6 3"/>`;
    s += `<path d="M500 120Q520 108 540 120L548 140Q540 132 534 136L520 130L506 136Q500 132 492 140Z" fill="#4a4a4a" stroke="#222" stroke-width="2"/>`;
    // ספינה רומאית מורמת מהמים
    s += `<g transform="translate(520 156) rotate(-32)"><path d="M-80 0L80 0L66 26Q0 36 -66 26Z" fill="#6b3f22" stroke="#3a2414" stroke-width="3"/><path d="M0 0V-64" stroke="#3a2414" stroke-width="4"/><path d="M-30 -56H30V-14H-30Z" fill="#c0392b" stroke="#7a1f16" stroke-width="2"/><circle cx="0" cy="-35" r="8" fill="none" stroke="#ffd96a" stroke-width="3"/><circle cx="0" cy="-35" r="2.5" fill="#ffd96a"/></g>`;
    s += `<path d="M470 214q10-22 22 0q10-18 22 0q12-22 24 0" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>`;
    for(let i=0;i<6;i++) s += `<circle cx="${480+i*14}" cy="${196-(i%3)*14}" r="${3+i%2}" fill="#bfe6ff"/>`;
    // ספינות רומיות נוספות
    s += boat(660,246,1,'#c0392b') + boat(750,268,.8,'#c0392b');
    // אבנים מעופפות מהקטפולטות
    s += `<path d="M240 130Q400 20 600 200" stroke="#fff" stroke-width="2" stroke-dasharray="4 8" fill="none" opacity=".6"/><circle cx="430" cy="74" r="9" fill="#7a6a5a" stroke="#4a3a2a" stroke-width="2"/>`;
    return s;
  },
  library(id,o){
    const r = rng('lib');
    let s = `<defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26173f"/><stop offset="1" stop-color="#4a2c4f"/></linearGradient>
      <radialGradient id="${id}bk"><stop offset="0" stop-color="#ffe9a3" stop-opacity="${o.eraser?.45:.95}"/><stop offset=".5" stop-color="#ffc94d" stop-opacity="${o.eraser?.12:.35}"/><stop offset="1" stop-color="#ffc94d" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="320" fill="url(#${id}w)"/>
      <path d="M330 40Q400 -8 470 40V185H330Z" fill="#100c38"/>`;
    for(let i=0;i<14;i++) s += `<circle cx="${(340+r()*120).toFixed(0)}" cy="${(30+r()*140).toFixed(0)}" r="${(r()*1.4+.5).toFixed(1)}" fill="#fff" opacity=".8"/>`;
    s += `<circle cx="438" cy="72" r="15" fill="#fdf3c4"/>
      <path d="M330 40Q400 -8 470 40V185H330Z" fill="none" stroke="#6b4a2b" stroke-width="9"/><path d="M400 18V185M330 105H470" stroke="#6b4a2b" stroke-width="6"/>`;
    const colors = ['#8e3b46','#2e6b8a','#c48a2c','#3f7d4f','#6a4c93','#b5523b','#2f4858','#d1a54b'];
    [[16,262],[538,784]].forEach(([x0,x1])=>{
      s += `<rect x="${x0-6}" y="30" width="${x1-x0+12}" height="250" fill="#3a2416"/>`;
      [96,176,256].forEach(sy=>{
        let x = x0;
        while(x < x1-8){ const w = 9+r()*10, h = 46+r()*22; s += `<rect x="${x.toFixed(0)}" y="${(sy-h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="1.5" fill="${colors[Math.floor(r()*colors.length)]}"/><rect x="${x.toFixed(0)}" y="${(sy-h+8).toFixed(0)}" width="${w.toFixed(0)}" height="3" fill="#f0c35a" opacity=".6"/>`; x += w+1.5; }
        s += `<rect x="${x0-6}" y="${sy}" width="${x1-x0+12}" height="9" fill="#5b3a24"/>`;
      });
    });
    s += `<rect y="276" width="800" height="44" fill="#22142c"/>
      <circle cx="400" cy="185" r="190" fill="url(#${id}bk)"/>
      <rect x="372" y="226" width="56" height="52" fill="#5b3a24"/><rect x="338" y="218" width="124" height="11" rx="3" fill="#7a5034"/>
      <path d="M298 216Q350 200 400 212Q450 200 502 216V226Q450 211 400 223Q350 211 298 226Z" fill="#7a2c34"/>
      <path d="M304 213Q350 196 400 208V146Q350 132 304 150Z" fill="#fff8e1"/>
      <path d="M496 213Q450 196 400 208V146Q450 132 496 150Z" fill="#fff1cc"/>`;
    for(let k=0;k<4;k++) s += `<path d="M318 ${163+k*11}Q352 ${153+k*11} 388 ${161+k*11}" stroke="#c9b48a" stroke-width="2.4" fill="none" ${o.eraser&&k>1?'opacity=".15"':''}/><path d="M412 ${161+k*11}Q448 ${153+k*11} 482 ${163+k*11}" stroke="#c9b48a" stroke-width="2.4" fill="none" ${o.eraser&&k%2?'opacity=".15"':''}/>`;
    if(!o.eraser){ s += star4(300,120,11)+star4(505,105,14)+star4(455,70,7)+star4(345,85,6)+star4(400,128,8,'#fff'); }
    else {
      s += eraserFig(170,232,1.35);
      [[250,150,20],[280,110,-30],[230,95,45],[320,70,-12]].forEach(([x,y,a],i)=> s += `<rect x="${x}" y="${y}" width="26" height="34" rx="2" fill="#fff8e1" opacity="${.85-i*.17}" transform="rotate(${a} ${x+13} ${y+17})"/>`);
    }
    return s;
  },

  syracuse(id,o){
    let s = sky(id,o.night,'#86cdf0','#ffe2a6','syr',[610,105]);
    s += `<defs><linearGradient id="${id}sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night?'#23306b':'#2f95cf'}"/><stop offset="1" stop-color="${o.night?'#141a40':'#185a96'}"/></linearGradient></defs>
      <rect y="206" width="800" height="114" fill="url(#${id}sea)"/>`;
    for(let i=0;i<14;i++) s += `<rect x="${420+((i*53)%360)}" y="${222+(i*17)%80}" width="${18+(i%3)*8}" height="2.5" rx="1" fill="#fff" opacity=".45"/>`;
    s += `<path d="M0 212Q130 140 320 168Q450 186 540 214Z" fill="${o.night?'#4b4166':'#c2ab6f'}"/>
      <path d="M0 212Q90 170 200 180Q300 190 380 214Z" fill="${o.night?'#3d3456':'#b09658'}"/>`;
    const H = o.night ? '#d8d2e8' : '#fbf6ea', R = o.night ? '#8a5a6a' : '#c8643c';
    [[40,186,30,22],[78,178,26,28],[262,182,34,24],[302,190,26,20],[345,196,28,18]].forEach(([x,y,w,h])=>{
      s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${H}"/><path d="M${x-3} ${y}L${x+w/2} ${y-10}L${x+w+3} ${y}Z" fill="${R}"/><rect x="${x+w/2-3}" y="${y+h-11}" width="6" height="11" fill="#6b4a2b" opacity=".6"/>`;
    });
    s += `<rect x="128" y="150" width="128" height="10" fill="${H}"/><rect x="134" y="142" width="116" height="8" fill="${H}"/>`;
    for(let c=0;c<7;c++) s += `<rect x="${140+c*17}" y="104" width="8" height="38" fill="${H}"/>`;
    s += `<rect x="132" y="96" width="120" height="9" fill="${H}"/><path d="M128 96L192 70L256 96Z" fill="${H}"/><path d="M146 92L192 76L238 92Z" fill="#000" opacity=".06"/>
      <rect y="200" width="420" height="16" fill="${o.night?'#6d6488':'#d8c093'}"/>`;
    for(let c=0;c<21;c++) s += `<rect x="${c*20}" y="193" width="11" height="8" fill="${o.night?'#6d6488':'#d8c093'}"/>`;
    [[110,168],[118,172],[232,166]].forEach(([x,y])=> s += `<ellipse cx="${x}" cy="${y}" rx="6" ry="24" fill="${o.night?'#1f3a33':'#2f5e3a'}"/>`);
    s += `<path d="M590 248Q640 262 700 248L692 262Q640 272 598 262Z" fill="#6b3f22"/><path d="M645 250V192" stroke="#4a2c18" stroke-width="3"/><path d="M647 196L690 240H647Z" fill="#fff8ea"/><path d="M643 200L612 238H643Z" fill="#f3e2bb"/>
      <path d="M0 320V280Q60 258 140 276Q200 288 230 320Z" fill="${o.night?'#2b2440':'#8a7552'}"/>`;
    return s;
  },

  bath(id,o){
    let s = `<defs><linearGradient id="${id}wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0dcb2"/><stop offset="1" stop-color="#ddc08b"/></linearGradient>
      <linearGradient id="${id}wt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd3f7"/><stop offset="1" stop-color="#3a9bd6"/></linearGradient></defs>
      <rect width="800" height="320" fill="url(#${id}wl)"/>
      <path d="M330 30Q400 -10 470 30V120H330Z" fill="#8fd1f2"/><circle cx="440" cy="60" r="16" fill="#fff4b8"/><path d="M330 30Q400 -10 470 30V120H330Z" fill="none" stroke="#c9a46b" stroke-width="8"/>`;
    const mc = ['#2f6f8f','#e0a43a','#a8432f','#f6efe0'];
    for(let i=0;i<67;i++) s += `<rect x="${i*12}" y="134" width="12" height="12" fill="${mc[i%4]}"/>`;
    [40,712].forEach(x=>{ s += `<rect x="${x}" y="20" width="48" height="262" fill="#f6efe0"/><rect x="${x-8}" y="14" width="64" height="16" fill="#e8dcc4"/>`;
      for(let f=0;f<4;f++) s += `<rect x="${x+8+f*10}" y="34" width="3" height="240" fill="#d8c9a8"/>`; });
    for(let i=0;i<20;i++) for(let j=0;j<2;j++) s += `<rect x="${i*40}" y="${280+j*20}" width="40" height="20" fill="${(i+j)%2?'#c49a5f':'#b0844d'}"/>`;
    s += `<path d="M224 238Q236 304 400 304Q564 304 576 238Z" fill="#e9e2d3" stroke="#cbbfa6" stroke-width="3"/>
      <ellipse cx="400" cy="238" rx="178" ry="28" fill="#f7f2e8"/><ellipse cx="400" cy="238" rx="160" ry="20" fill="url(#${id}wt)"/>
      <path d="M232 244Q220 270 226 300" stroke="#5fb8e8" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M568 244Q584 268 578 302" stroke="#5fb8e8" stroke-width="7" fill="none" stroke-linecap="round"/>
      <ellipse cx="208" cy="306" rx="34" ry="7" fill="#5fb8e8" opacity=".7"/><ellipse cx="596" cy="307" rx="36" ry="7" fill="#5fb8e8" opacity=".7"/>
      <path d="M380 236L338 178" stroke="#e8b48a" stroke-width="12" stroke-linecap="round"/><path d="M420 236L462 178" stroke="#e8b48a" stroke-width="12" stroke-linecap="round"/>
      <circle cx="336" cy="172" r="10" fill="#e8b48a"/><circle cx="464" cy="172" r="10" fill="#e8b48a"/>
      <circle cx="384" cy="190" r="9" fill="#cfcfcf"/><circle cx="400" cy="184" r="10" fill="#cfcfcf"/><circle cx="416" cy="190" r="9" fill="#cfcfcf"/>
      <circle cx="400" cy="208" r="25" fill="#e8b48a"/>
      <path d="M378 212Q400 252 422 212Q412 226 400 226Q388 226 378 212Z" fill="#dcdcdc"/>
      <circle cx="391" cy="203" r="3" fill="#3a2614"/><circle cx="409" cy="203" r="3" fill="#3a2614"/>
      <ellipse cx="400" cy="217" rx="5" ry="6.5" fill="#7a2c2c"/>
      <ellipse cx="400" cy="240" rx="40" ry="8" fill="url(#${id}wt)"/>`;
    [[300,200],[310,170],[500,190],[492,160],[280,226],[524,222],[350,150],[455,145]].forEach(([x,y],i)=> s += `<ellipse cx="${x}" cy="${y}" rx="${5+i%3}" ry="${8+i%3}" fill="#7fd3f7" opacity=".9"/>`);
    s += [0,1,2].map(i=>`<path d="M${330+i*60} 130Q${320+i*60} 110 ${336+i*60} 92Q${350+i*60} 74 ${338+i*60} 56" stroke="#fff" stroke-width="5" fill="none" opacity=".45" stroke-linecap="round"/>`).join('');
    s += star4(530,110,16,'#f0c35a')+star4(270,120,11,'#f0c35a')+star4(560,70,8,'#f0c35a');
    return s;
  },

  venice(id,o){
    let s = sky(id,o.night,'#ffae7a','#ffe7b8','ven',[400,120]);
    s += `<rect x="388" y="40" width="26" height="150" fill="${o.night?'#4b3a5c':'#c27b56'}"/><path d="M384 40L401 6L418 40Z" fill="${o.night?'#3a2d4a':'#7a8a5a'}"/><rect x="392" y="52" width="18" height="16" fill="${o.night?'#ffd36b':'#5a3524'}"/>`;
    const left = [[0,70,96,190,'#d9825b'],[96,100,84,160,'#e6b85c'],[180,85,92,175,'#c95f4a']], right = [[528,90,94,170,'#e8c9a0'],[622,64,86,196,'#cf6b4c'],[708,96,92,164,'#e3a95a']];
    left.concat(right).forEach(([x,y,w,h,c],i)=>{ s += facade(x,y,w,h,o.night?'#4a3d66':c,o.night,'f'+i); s += `<rect x="${x-4}" y="${y-8}" width="${w+8}" height="10" fill="${o.night?'#2b2340':'#8a4b30'}"/>`; });
    s += `<defs><linearGradient id="${id}cn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night?'#1f3b5c':'#2fa597'}"/><stop offset="1" stop-color="${o.night?'#0f1d36':'#1a6c70'}"/></linearGradient></defs>
      <rect y="254" width="800" height="66" fill="url(#${id}cn)"/>`;
    left.concat(right).forEach(([x,,w,,c])=> s += `<rect x="${x+6}" y="258" width="${w-12}" height="40" fill="${o.night?'#6a5a90':c}" opacity=".25"/>`);
    for(let i=0;i<12;i++) s += `<rect x="${(i*71)%780}" y="${264+(i*13)%48}" width="${24+(i%3)*10}" height="2.5" rx="1" fill="#fff" opacity=".35"/>`;
    s += `<path d="M262 236Q400 160 538 236" stroke="${o.night?'#8a82a8':'#efe3cb'}" stroke-width="22" fill="none"/>
      <path d="M262 222Q400 146 538 222" stroke="${o.night?'#6f6890':'#d9c9a8'}" stroke-width="5" fill="none"/>
      <rect x="252" y="226" width="22" height="34" fill="${o.night?'#8a82a8':'#efe3cb'}"/><rect x="526" y="226" width="22" height="34" fill="${o.night?'#8a82a8':'#efe3cb'}"/>
      <path d="M318 282Q400 304 512 280L530 266Q518 288 470 292Q400 300 330 290Z" fill="#141018"/>
      <path d="M318 282L306 270" stroke="#141018" stroke-width="4"/>
      <rect x="462" y="250" width="9" height="30" rx="3" fill="${o.night?'#1a1433':'#2a2a3a'}"/><circle cx="466.5" cy="243" r="7" fill="#e8b48a"/>
      <rect x="459" y="236" width="15" height="4" fill="#b8322c"/><path d="M467 262L436 318" stroke="#5a3a1e" stroke-width="3"/>`;
    if(o.eraser) s += eraserFig(400,150,.55);
    return s;
  },

  desert(id,o){
    const n = o.night;
    let s = sky(id,n,'#7cc6ee','#fde6b0','des',[190,95]);
    s += `<path d="M0 200Q150 150 300 186T600 176T800 192V320H0Z" fill="${n?'#5a4a8a':'#ecbd78'}"/>`;
    if(o.eraser) s += eraserFig(230,152,.42);
    s += `<path d="M0 238Q200 192 420 226T800 214V320H0Z" fill="${n?'#46397a':'#dda055'}"/>`;
    [[480,206],[540,203],[600,202],[660,204]].forEach(([x,y],i)=> s += camel(x,y,.82,n?'#1c1538':'#6b4423'));
    s += `<path d="M454 206H690" stroke="${n?'#1c1538':'#6b4423'}" stroke-width="1.5" opacity=".7"/>
      <path d="M0 280Q250 244 500 272T800 264V320H0Z" fill="${n?'#352a63':'#c98a3e'}"/>`;
    if(!n) s += `<path d="M60 150H140M90 162H190M500 120H560" stroke="#fff" stroke-width="2.5" opacity=".5" stroke-linecap="round"/>`;
    return s;
  },

  palace(id,o){
    const n = o.night;
    let s = sky(id,n,'#8ecae6','#fff1cf','pal',[650,80]);
    s += `<path d="M0 200L90 120L170 175L260 105L360 180L470 110L580 172L690 116L800 180V320H0Z" fill="${n?'#2e2a5a':'#a9c6d9'}"/>
      <path d="M0 230L120 170L240 220L380 160L520 222L660 168L800 220V320H0Z" fill="${n?'#25224d':'#8fb3c9'}"/>
      <rect x="170" y="268" width="460" height="14" fill="#efe9dc"/><rect x="200" y="256" width="400" height="14" fill="#f6f1e6"/><rect x="230" y="244" width="340" height="14" fill="#efe9dc"/>
      <rect x="262" y="176" width="276" height="70" fill="#7a1f1a"/>`;
    for(let c=0;c<8;c++) s += `<rect x="${268+c*37}" y="176" width="12" height="70" fill="#c0392b"/>`;
    s += `<rect x="378" y="196" width="44" height="50" fill="#f0c35a"/><path d="M400 196V246" stroke="#b07d17" stroke-width="2"/>
      ${roof(400,178,330,32,n?'#164a40':'#1f6f5c')}
      <rect x="326" y="122" width="148" height="34" fill="#a8281f"/>${roof(400,124,236,36,n?'#164a40':'#1f6f5c')}
      <circle cx="400" cy="84" r="7" fill="#f0c35a"/>
      <rect x="110" y="214" width="70" height="40" fill="#a8281f"/>${roof(145,216,80,22,n?'#164a40':'#1f6f5c')}
      <rect x="620" y="214" width="70" height="40" fill="#a8281f"/>${roof(655,216,80,22,n?'#164a40':'#1f6f5c')}`;
    [[250,188],[550,188],[300,186],[500,186]].forEach(([x,y])=> s += `<path d="M${x} ${y-12}V${y-4}" stroke="#3a2614" stroke-width="1.5"/><ellipse cx="${x}" cy="${y+6}" rx="10" ry="12" fill="${n?'#ff6b4a':'#e74c3c'}"/><path d="M${x} ${y+18}V${y+28}" stroke="#f0c35a" stroke-width="2"/>${n?`<circle cx="${x}" cy="${y+6}" r="26" fill="#ff9a5a" opacity=".25"/>`:''}`);
    s += `<circle cx="40" cy="276" r="40" fill="${n?'#3a2a50':'#f4a6c0'}"/><circle cx="80" cy="292" r="30" fill="${n?'#33244a':'#f7b9cd'}"/>
      <circle cx="770" cy="280" r="42" fill="${n?'#3a2a50':'#f4a6c0'}"/><rect y="300" width="800" height="20" fill="${n?'#1d1838':'#7fa36b'}"/>`;
    return s;
  },

  prison(id,o){
    let s = `<defs><radialGradient id="${id}cg"><stop offset="0" stop-color="#ffd36b" stop-opacity=".7"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="320" fill="#3b3d52"/>`;
    for(let row=0; row<12; row++) for(let c=0;c<18;c++){ const x = c*48 - (row%2?24:0); s += `<rect x="${x+2}" y="${row*26+2}" width="44" height="22" rx="3" fill="${(row*7+c*3)%5?'#45475e':'#4c4e66'}"/>`; }
    s += `<rect x="338" y="44" width="124" height="88" fill="#15113a"/><circle cx="430" cy="74" r="14" fill="#fdf3c4"/>`;
    for(let i=0;i<5;i++) s += `<circle cx="${350+i*24}" cy="${60+(i*17)%50}" r="1.2" fill="#fff"/>`;
    for(let b=0;b<5;b++) s += `<rect x="${352+b*24}" y="44" width="7" height="88" fill="#1b1b24"/>`;
    s += `<rect x="332" y="38" width="136" height="8" fill="#2a2b38"/><rect x="332" y="130" width="136" height="8" fill="#2a2b38"/>
      <path d="M338 136H462L580 320H220Z" fill="#fff3c4" opacity=".1"/>
      <rect y="276" width="800" height="44" fill="#26273a"/>
      <path d="M30 300Q90 270 170 296Q120 312 30 310Z" fill="#b8913a"/><path d="M40 296L60 284M80 292L100 280M120 294L136 284" stroke="#d9b25f" stroke-width="2"/>
      <circle cx="560" cy="206" r="70" fill="url(#${id}cg)"/>
      <rect x="470" y="226" width="240" height="12" fill="#7a4b2a"/><rect x="486" y="238" width="10" height="44" fill="#5b3a24"/><rect x="684" y="238" width="10" height="44" fill="#5b3a24"/>
      <rect x="553" y="198" width="12" height="28" fill="#f4ead1"/><ellipse cx="559" cy="190" rx="5.5" ry="10" fill="#ffcc4d"/><ellipse cx="559" cy="193" rx="2.5" ry="5" fill="#fff"/>
      <rect x="600" y="208" width="70" height="18" rx="3" fill="#fff8e1" transform="rotate(-4 635 217)"/>
      <path d="M612 214H660M612 220H650" stroke="#c9b48a" stroke-width="1.5" transform="rotate(-4 635 217)"/>
      <path d="M676 222L712 168" stroke="#f6efe0" stroke-width="3"/><path d="M702 182Q716 168 712 160Q700 170 698 186Z" fill="#f6efe0"/>
      <path d="M90 60V110" stroke="#1b1b24" stroke-width="2" stroke-dasharray="6 3"/><circle cx="90" cy="116" r="8" fill="none" stroke="#1b1b24" stroke-width="3"/>`;
    if(o.eraser){
      s += eraserFig(240,232,1.25);
      [[600,170,-15],[640,140,20],[580,120,40]].forEach(([x,y,a],i)=> s += `<rect x="${x}" y="${y}" width="22" height="28" rx="2" fill="#fff8e1" opacity="${.7-i*.2}" transform="rotate(${a} ${x+11} ${y+14})"/>`);
    }
    return s;
  },

  workshop(id,o){
    let s = `<defs><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9d2a4"/><stop offset="1" stop-color="#cfa96f"/></linearGradient>
      <radialGradient id="${id}c"><stop offset="0" stop-color="#ffd36b" stop-opacity=".6"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
      <rect width="800" height="320" fill="url(#${id}w)"/>`;
    // חלון עם הכיפה של פירנצה
    s += `<path d="M60 70Q135 10 210 70V210H60Z" fill="${o.night?'#1a1440':'#8fd0f0'}"/>
      <path d="M95 200V160Q135 96 175 160V200Z" fill="${o.night?'#5a3a4a':'#c4683f'}"/><path d="M135 108V200M115 140Q135 128 155 140" stroke="${o.night?'#3a2433':'#9a4a2a'}" stroke-width="3" fill="none"/>
      <rect x="128" y="96" width="14" height="14" fill="${o.night?'#8a7a9a':'#f3ead6'}"/>
      <rect x="66" y="186" width="40" height="24" fill="${o.night?'#4a3d66':'#e8c9a0'}"/><rect x="168" y="182" width="36" height="28" fill="${o.night?'#4a3d66':'#e3a95a'}"/>
      <path d="M60 70Q135 10 210 70V210H60Z" fill="none" stroke="#7a4b2a" stroke-width="9"/><path d="M135 40V210M60 130H210" stroke="#7a4b2a" stroke-width="5"/>`;
    // קורות עץ
    for(let i=0;i<5;i++) s += `<rect x="${i*170-20}" y="0" width="34" height="320" fill="#8a5a32" opacity=".18"/>`;
    s += `<rect y="0" width="800" height="22" fill="#6b4224"/>`;
    // מכונה מעופפת תלויה
    s += `<path d="M470 22V60" stroke="#5a3a1e" stroke-width="2"/>
      <path d="M470 64Q420 40 360 70Q392 74 404 96Q424 80 446 92Q456 76 470 78Z" fill="#d9b98a" stroke="#6b4224" stroke-width="2.5"/>
      <path d="M470 64Q520 40 580 70Q548 74 536 96Q516 80 494 92Q484 76 470 78Z" fill="#d9b98a" stroke="#6b4224" stroke-width="2.5"/>
      <path d="M470 66L380 70M470 66L404 94M470 66L446 92M470 66L560 70M470 66L536 94M470 66L494 92" stroke="#6b4224" stroke-width="1.5"/>
      <rect x="463" y="62" width="14" height="22" rx="4" fill="#7a4b2a"/>`;
    // כן ציור עם ציור
    s += `<path d="M600 300L640 120L680 300M640 120V300" stroke="#6b4224" stroke-width="6" fill="none"/>
      <rect x="590" y="128" width="100" height="126" fill="#5d5a3a" stroke="#a8844a" stroke-width="6"/>
      <ellipse cx="640" cy="178" rx="20" ry="26" fill="#d9a87a"/><path d="M618 172Q620 146 640 146Q660 146 662 172Q664 200 676 254H604Q616 200 618 172Z" fill="#2d2418" opacity=".9"/>
      <ellipse cx="640" cy="180" rx="15" ry="21" fill="#e2b48a"/><path d="M634 190Q640 193 646 190" stroke="#8a4a3a" stroke-width="1.6" fill="none"/>
      <path d="M612 254Q640 214 668 254Z" fill="#3a4a2a"/>`;
    // שולחן עם שרטוטים
    s += `<rect x="40" y="236" width="500" height="14" fill="#7a4b2a"/><rect x="56" y="250" width="12" height="70" fill="#5b3a24"/><rect x="510" y="250" width="12" height="70" fill="#5b3a24"/>
      <rect x="90" y="214" width="90" height="26" fill="#fff6dc" transform="rotate(-6 135 227)"/><path d="M100 224Q120 214 140 226T172 222" stroke="#7a5a3a" stroke-width="1.5" fill="none" transform="rotate(-6 135 227)"/>
      <rect x="200" y="216" width="80" height="24" fill="#f6ecd0" transform="rotate(4 240 228)"/><circle cx="226" cy="228" r="7" fill="none" stroke="#7a5a3a" stroke-width="1.5" transform="rotate(4 240 228)"/>
      <rect x="300" y="200" width="70" height="38" rx="3" fill="#8a4a2a"/><rect x="306" y="204" width="58" height="30" fill="#f3e2bb"/><path d="M312 212H356M312 220H350M312 228H344" stroke="#9a7a5a" stroke-width="1.5"/>
      <rect x="420" y="208" width="10" height="28" fill="#f4ead1"/><ellipse cx="425" cy="201" rx="5" ry="9" fill="#ffcc4d"/><circle cx="425" cy="204" r="40" fill="url(#${id}c)"/>
      <path d="M460 236L500 190" stroke="#f6efe0" stroke-width="3"/><path d="M492 200Q506 186 502 178Q490 190 488 204Z" fill="#f6efe0"/>`;
    if(o.eraser) s += eraserFig(740,250,1.05);
    if(o.night) s += `<rect width="800" height="320" fill="#0b0a2a" opacity=".35"/>`;
    return s;
  },

  steppe(id,o){
    const n = o.night;
    let s = sky(id,n,'#5fb4ec','#e4f5ff','stp',[600,70]);
    if(!n){ [[140,70,70],[200,58,46],[470,96,80],[700,60,50]].forEach(([x,y,r])=> s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.34}" fill="#fff" opacity=".9"/>`);
      s += `<path d="M330 66q10 -8 20 0q10 -8 20 0" stroke="#2b1838" stroke-width="3" fill="none"/>`; }   // נשר בשמיים
    s += `<path d="M0 190L90 120L170 170L260 96L360 162L450 110L560 168L660 104L800 170V210H0Z" fill="${n?'#3a3a72':'#8aa7d6'}"/>
      <path d="M260 96L236 116L262 110L284 122ZM660 104L640 122L664 116L684 126Z" fill="#fff" opacity="${n?.5:.9}"/>`;
    s += `<path d="M0 196Q200 176 400 194T800 186V320H0Z" fill="${n?'#3f5a46':'#c5d779'}"/>
      <path d="M0 236Q220 206 470 232T800 222V320H0Z" fill="${n?'#2f4a3a':'#9cc35a'}"/>`;
    s += `<path d="M520 320Q560 280 640 270T800 250V262Q700 272 650 290T560 320Z" fill="${n?'#2a3a7a':'#5fb4ec'}" opacity=".9"/>`;
    s += ger(150,236,1,n) + ger(262,228,.72,n) + ger(70,226,.55,n);
    // הדגל המונגולי: עמוד עם זנבות סוס לבנים
    s += `<path d="M352 238V150" stroke="#6b4a2b" stroke-width="4"/><path d="M346 150L352 136L358 150Z" fill="#e8c35a"/><path d="M352 152q-8 18 -4 34M352 152q0 20 2 36M352 152q8 18 4 34" stroke="#fff6e6" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    s += horse(470,250,1,n?'#2b2238':'#7a4b2a') + horse(560,236,.8,n?'#2b2238':'#3a2a2a',true) + horse(420,226,.6,n?'#2b2238':'#c9a36b');
    for(let i=0;i<24;i++){ const x=(i*67)%800, y=262+(i*29)%50; s += `<path d="M${x} ${y}l3 -9M${x+5} ${y}l0 -11M${x+10} ${y}l-3 -8" stroke="${n?'#24382c':'#6f9a3e'}" stroke-width="2"/>`; }
    if(o.eraser) s += eraserFig(700,236,.6);
    return s;
  },
  alps(id,o){
    const n = o.night;
    let s = sky(id,n,'#7fbff0','#eaf6ff','alp',[150,70]);
    [[110,60,300],[330,30,320],[560,50,300],[740,70,260]].forEach(([x,top,w])=>{
      s += `<path d="M${x-w/2} 230L${x} ${top}L${x+w/2} 230Z" fill="${n?'#4a4a78':'#8b8fa8'}"/><path d="M${x-w/2} 230L${x} ${top}L${x+12} 230Z" fill="${n?'#3c3c66':'#a6abc2'}"/>
        <path d="M${x-w*.17} ${top+(230-top)*.34}L${x} ${top}L${x+w*.17} ${top+(230-top)*.34}L${x+w*.06} ${top+(230-top)*.28}L${x} ${top+(230-top)*.36}L${x-w*.07} ${top+(230-top)*.27}Z" fill="#fff"/>`;
    });
    s += `<path d="M0 226Q200 206 400 222T800 214V320H0Z" fill="${n?'#3e4a5e':'#c9d3de'}"/><path d="M0 262Q260 236 520 258T800 250V320H0Z" fill="${n?'#566278':'#f4f8fc'}"/>`;
    s += `<path d="M0 300Q220 280 420 286T800 246" stroke="${n?'#2e3850':'#b8c4d2'}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
    s += elephant(560,236,.8,n?'#4a4458':'#9690a6') + elephant(470,252,1.05,n?'#4a4458':'#7e7890') + elephant(360,270,1.35,n?'#4a4458':'#8a8496');   // הפילים של חניבעל חוצים את האלפים
    for(let i=0;i<34;i++) s += `<circle cx="${(i*83)%800}" cy="${(i*41)%200}" r="${1.5+(i%3)}" fill="#fff" opacity=".85"/>`;
    if(o.eraser) s += eraserFig(160,250,.6);
    return s;
  },
  jungle(id,o){
    const n = o.night;
    let s = sky(id,n,'#9fd8b0','#f2f7d8','jgl',[620,70]);
    s += `<path d="M0 150Q120 110 240 140T480 130T800 120V320H0Z" fill="${n?'#1f3a2a':'#5f9a4c'}"/>`;
    // פירמידת מדרגות של המאיה
    const P = (k, w) => `<rect x="${400-w/2}" y="${250-k*26}" width="${w}" height="27" fill="${n?'#6b6a5a':'#b8a582'}" stroke="#5a4a32" stroke-width="2"/>`;
    s += P(1,300)+P(2,250)+P(3,200)+P(4,150)+P(5,104);
    s += `<rect x="372" y="94" width="56" height="36" fill="${n?'#5a5a4a':'#a89272'}" stroke="#5a4a32" stroke-width="2"/><rect x="390" y="106" width="20" height="24" fill="#2a2016"/>`;
    s += `<path d="M386 250V120h28V250Z" fill="${n?'#7a7966':'#c9b892'}" opacity=".85"/>`;
    for(let i=0;i<9;i++) s += `<path d="M386 ${246-i*14}h28" stroke="#6b5a3e" stroke-width="2"/>`;
    // עצים ועלים גדולים
    const palm = (x,y,k) => `<path d="M${x} ${y}q${-4*k} ${-50*k} ${4*k} ${-96*k}" stroke="#6b4a2a" stroke-width="${7*k}" fill="none"/>`
      + [[-60,-10],[60,-10],[-46,30],[46,30],[0,-40]].map(([dx,dy]) => `<path d="M${x+4*k} ${y-96*k}q${dx*k*.6} ${dy*k-20*k} ${dx*k} ${dy*k+10*k}" stroke="${n?'#173a26':'#2f7a3a'}" stroke-width="${10*k}" fill="none" stroke-linecap="round"/>`).join('');
    s += palm(110,300,1.1) + palm(700,300,1.2) + palm(220,300,.8) + palm(600,300,.85);
    s += `<path d="M0 320V262Q60 240 120 268T240 262T360 280T480 262T600 276T720 258T800 266V320Z" fill="${n?'#14301f':'#3f8a3e'}"/>`;
    // עץ קקאו עם תרמילים על הגזע
    s += `<g transform="translate(520 300)"><path d="M0 0V-70" stroke="#6b4a2a" stroke-width="10"/><ellipse cx="0" cy="-92" rx="44" ry="30" fill="${n?'#1d4a2e':'#3f9a4a'}"/>
      <ellipse cx="-7" cy="-36" rx="6" ry="11" fill="#e0a13a" stroke="#7a4a1a" stroke-width="1.5"/><ellipse cx="8" cy="-48" rx="6" ry="11" fill="#c8682a" stroke="#7a4a1a" stroke-width="1.5"/><ellipse cx="-6" cy="-58" rx="5" ry="9" fill="#e7c24a" stroke="#7a4a1a" stroke-width="1.5"/></g>`;
    if(!n) s += `<g fill="#e0453b"><path d="M262 92q8 -10 16 0q-8 6 -16 0Z"/></g><path d="M278 92l14 -4" stroke="#2a62c9" stroke-width="3"/>`;   // תוכי
    if(o.eraser) s += eraserFig(640,250,.55);
    return s;
  },
  underwater(id,o){
    const n = o.night;   // לילה = מעמקי הים החשוכים
    let s = `<defs><linearGradient id="${id}uw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n?'#06122e':'#2fb0d8'}"/><stop offset="1" stop-color="${n?'#010612':'#0d4f8a'}"/></linearGradient></defs>
      <rect width="800" height="320" fill="url(#${id}uw)"/>`;
    if(!n){
      for(let i=0;i<6;i++) s += `<path d="M${80+i*130} 0L${40+i*130} 320L${110+i*130} 320Z" fill="#fff" opacity=".07"/>`;   // קרני שמש
      s += `<path d="M0 270Q140 250 280 272T560 262T800 270V320H0Z" fill="#e9d6a0"/>`;
      // אלמוגים
      const coral = (x, c, k) => `<g transform="translate(${x} 280) scale(${k})" stroke="${c}" stroke-width="9" stroke-linecap="round" fill="none"><path d="M0 0V-60M0 -30L-24 -56M0 -40L22 -70M-24 -56L-34 -76M22 -70L30 -90"/></g>`;
      s += coral(90,'#ff6b8a',1) + coral(170,'#ffb347',.8) + coral(640,'#b56bff',1.1) + coral(730,'#ff6b8a',.75);
      s += `<g transform="translate(360 276)"><ellipse cx="0" cy="0" rx="46" ry="16" fill="#ff8fa8"/>${[-36,-24,-12,0,12,24,36].map(x => `<path d="M${x} -6q${x/6} -26 ${x/3} -40" stroke="#ff8fa8" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('')}</g>`;
      // דגים
      const fish = (x, y, c, k, f) => `<g transform="translate(${x} ${y}) scale(${f?-k:k} ${k})"><path d="M0 0Q20 -16 40 0Q20 16 0 0Z" fill="${c}"/><path d="M0 0L-14 -10V10Z" fill="${c}"/><circle cx="30" cy="-2" r="2.5" fill="#1a1a2a"/></g>`;
      s += fish(250,140,'#ff9a2e',1.1) + `<path d="M268 128v24M280 129v22" stroke="#fff" stroke-width="3"/>` + fish(480,100,'#ffe14a',.9,1) + fish(560,170,'#4ad6ff',.8) + fish(140,200,'#ffe14a',.7,1) + fish(680,120,'#ff6b8a',.8,1);
      s += `<g transform="translate(470 220)"><ellipse cx="0" cy="0" rx="34" ry="18" fill="#3a9a6a"/><path d="M-24 -6L-40 -14M24 -6L40 -14M-20 10L-34 20M20 10L34 20" stroke="#3a9a6a" stroke-width="7" stroke-linecap="round"/><circle cx="36" cy="-4" r="7" fill="#3a9a6a"/></g>`;   // צב ים
      for(let i=0;i<14;i++) s += `<circle cx="${(i*61)%800}" cy="${(i*37)%240+20}" r="${2+(i%3)}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".6"/>`;
    } else {
      for(let i=0;i<30;i++) s += `<circle cx="${(i*83)%800}" cy="${(i*47)%300}" r="${1+(i%2)}" fill="#7ff" opacity="${.2+(i%4)*.15}"/>`;
      // דג פנס
      s += `<g transform="translate(470 180)"><path d="M-60 0Q-30 -44 20 -20Q40 -6 30 10Q0 40 -60 0Z" fill="#2a2a3a" stroke="#4a4a6a" stroke-width="2"/><path d="M-60 0L-84 -16V16Z" fill="#2a2a3a"/>
        <path d="M8 -26Q28 -70 54 -60" stroke="#4a4a6a" stroke-width="3" fill="none"/><circle cx="56" cy="-60" r="9" fill="#bfffef"/><circle cx="56" cy="-60" r="26" fill="#bfffef" opacity=".18"/>
        <path d="M14 4L20 12L26 4L32 12" stroke="#ddd" stroke-width="2.5" fill="none"/><circle cx="6" cy="-10" r="4" fill="#ffe"/></g>`;
      s += `<g fill="#9ff" opacity=".7"><circle cx="150" cy="90" r="5"/><circle cx="170" cy="96" r="4"/><circle cx="640" cy="230" r="5"/><circle cx="700" cy="120" r="4"/></g>`;   // יצורים זוהרים
      s += `<path d="M0 300Q200 286 400 298T800 292V320H0Z" fill="#0a0f1c"/>`;
    }
    if(o.eraser) s += eraserFig(680,250,.55);
    return s;
  },
  castle(id,o){
    const n = o.night;
    let s = sky(id,n,'#8fb8f0','#ffe8d0','cst',[160,80]);
    s += `<rect y="230" width="800" height="90" fill="${n?'#1a2a5a':'#3a7ac0'}"/>`;
    for(let i=0;i<9;i++) s += `<path d="M${i*92} ${250+(i%3)*12}q14 -8 28 0" stroke="#fff" stroke-width="2" fill="none" opacity=".4"/>`;
    s += `<path d="M330 320L380 196Q520 180 640 194L720 320Z" fill="${n?'#2e2a40':'#7a6a5a'}"/>`;   // הצוק
    const tower = (x, w, h, roof) => `<rect x="${x}" y="${206-h}" width="${w}" height="${h}" fill="${n?'#4a4466':'#d8cdb8'}" stroke="#2b1838" stroke-width="2.5"/>
      <path d="M${x-6} ${206-h}L${x+w/2} ${206-h-roof}L${x+w+6} ${206-h}Z" fill="${n?'#5a3a8a':'#7a3a8a'}" stroke="#2b1838" stroke-width="2.5"/>
      ${[0,1,2].map(r => `<rect x="${x+w/2-6}" y="${214-h+r*32}" width="12" height="18" rx="6" fill="${n?'#ffd36b':'#5a4a7a'}"/>`).join('')}`;
    s += tower(430,60,96,40) + tower(500,74,136,50) + tower(584,54,84,36);
    s += `<rect x="420" y="186" width="184" height="22" fill="${n?'#4a4466':'#d8cdb8'}" stroke="#2b1838" stroke-width="2.5"/>`;
    s += `<path d="M537 ${10}L${n?600:560} ${n?-10:0}" stroke="#ffe36e" stroke-width="0"/>`;
    if (!o.plain) s += `<circle cx="537" cy="44" r="9" fill="#ffe36e"/><path d="M537 44L720 4V84Z" fill="#ffe36e" opacity="${n?.35:.15}"/>`;   // אור המגדלור (בלי קסם – לטירה אמיתית, plain)
    for(let i=0;i<18;i++) s += star4((i*97)%800, (i*29)%120+10, 3+(i%3), '#fff6c8', n?.9:.4);
    if (!o.plain) s += `<g fill="#ffe36e">${['א','ב','ג','ד'].map((l,i) => `<text x="${380+i*60}" y="${120-(i%2)*30}" font-size="22" font-weight="800" opacity=".8">${l}</text>`).join('')}</g>`;   // אותיות מרחפות
    if(o.eraser) s += eraserFig(260,280,.55);
    return s;
  },
  planets(id,o){
    let s = `<rect width="800" height="320" fill="#090b24"/>`;
    for(let i=0;i<70;i++) s += `<circle cx="${(i*113)%800}" cy="${(i*59)%320}" r="${(i%3)*.6+.6}" fill="#fff" opacity="${.3+(i%5)*.14}"/>`;
    s += `<defs><radialGradient id="${id}sun"><stop offset="0" stop-color="#fff6b0"/><stop offset=".6" stop-color="#ffc43a"/><stop offset="1" stop-color="#ff8a1a"/></radialGradient></defs>`;
    s += `<circle cx="-30" cy="160" r="150" fill="#ffb02e" opacity=".25"/><circle cx="-30" cy="160" r="120" fill="url(#${id}sun)"/>`;
    s += `<g fill="none" stroke="#fff" opacity=".12" stroke-width="1.5">${[180,250,320,400,500,600,700].map(r => `<ellipse cx="-30" cy="160" rx="${r}" ry="${r*.36}"/>`).join('')}</g>`;
    const P = (x, y, r, c, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>${extra}`;
    s += P(150,150,6,'#b0a090') + P(215,182,10,'#e8c27a') + P(282,140,11,'#3a8ae0', `<path d="M275 136q6 -4 12 2" stroke="#4ab84a" stroke-width="4" fill="none"/>`) + P(352,190,8,'#d8603a');
    s += P(460,150,30,'#d8a46a', `<path d="M432 142h56M434 156h52M440 168h40" stroke="#b07a4a" stroke-width="4"/><ellipse cx="470" cy="160" rx="6" ry="4" fill="#c0503a"/>`);
    s += `<ellipse cx="590" cy="190" rx="48" ry="12" fill="none" stroke="#e8d6a0" stroke-width="5"/>` + P(590,190,22,'#e8cc8a') + `<path d="M545 190A45 11 0 0 0 635 190" stroke="#e8d6a0" stroke-width="5" fill="none"/>`;
    s += P(690,140,15,'#8ad8e8') + P(760,200,14,'#3a5ae0');
    if(o.eraser) s += eraserFig(680,280,.5);
    return s;
  },
  mars(id,o){
    let s = `<defs><linearGradient id="${id}ms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.night?'#2a1a3a':'#e8b89a'}"/><stop offset="1" stop-color="${o.night?'#4a2a3a':'#f6d6c0'}"/></linearGradient></defs>
      <rect width="800" height="320" fill="url(#${id}ms)"/><circle cx="620" cy="70" r="16" fill="${o.night?'#bcd4ff':'#fff2e0'}" opacity=".8"/>`;
    s += `<path d="M0 200L120 150L200 180L330 110L420 170L520 140L640 180L800 150V320H0Z" fill="#b8562e"/><path d="M290 140L330 110L370 140Z" fill="#8a3a1e"/>`;
    s += `<path d="M0 240Q200 220 400 240T800 232V320H0Z" fill="#d06a3a"/>`;
    [[90,270,14],[240,290,9],[520,280,16],[700,296,10],[400,300,7]].forEach(([x,y,r]) => s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="#9a4422"/>`);
    // רכב החלל
    s += `<g transform="translate(470 250)"><rect x="-44" y="-30" width="88" height="22" rx="4" fill="#e8e8e8" stroke="#3a3a4a" stroke-width="2.5"/><rect x="-30" y="-50" width="40" height="20" fill="#3a5ae0" stroke="#3a3a4a" stroke-width="2"/>
      <path d="M24 -30V-62" stroke="#3a3a4a" stroke-width="3"/><circle cx="24" cy="-66" r="7" fill="#e8e8e8" stroke="#3a3a4a" stroke-width="2"/>
      ${[-34,0,34].map(x => `<circle cx="${x}" cy="0" r="11" fill="#3a3a4a"/><circle cx="${x}" cy="0" r="4" fill="#9a9aa8"/>`).join('')}</g>`;
    if(o.eraser) s += eraserFig(680,260,.55);
    return s;
  },
  tuscany(id,o){
    const n = o.night;
    let s = sky(id,n,'#8fd0f0','#fff0c8','tus',[640,90]);
    if(!n) [[120,80],[160,64],[200,92],[560,60]].forEach(([x,y])=> s += `<path d="M${x-10} ${y}Q${x-5} ${y-6} ${x} ${y}Q${x+5} ${y-6} ${x+10} ${y}" stroke="#3a3a4a" stroke-width="2.4" fill="none"/>`);
    s += `<path d="M0 200Q160 140 340 176T800 160V320H0Z" fill="${n?'#3c3466':'#a7c870'}"/>
      <path d="M0 240Q220 190 460 226T800 212V320H0Z" fill="${n?'#322b5a':'#8cb85a'}"/>`;
    [[70,190],[90,186],[700,170],[720,166],[260,170]].forEach(([x,y])=> s += `<ellipse cx="${x}" cy="${y-20}" rx="7" ry="26" fill="${n?'#1d1838':'#2f5e3a'}"/>`);
    s += `<rect x="300" y="160" width="60" height="34" fill="${n?'#5a4a70':'#e6c27a'}"/><path d="M294 162L330 142L366 162Z" fill="${n?'#4a3550':'#c4683f'}"/><rect x="322" y="176" width="12" height="18" fill="#6b4a2b"/>`;
    // המכונה המעופפת על הגבעה
    s += `<g transform="translate(540 188)">
      <path d="M0 0Q-60 -34 -130 -6Q-96 -2 -84 22Q-60 4 -36 18Q-24 0 0 4Z" fill="${n?'#8a7a6a':'#e2c597'}" stroke="#6b4224" stroke-width="2.5"/>
      <path d="M0 0Q60 -34 130 -6Q96 -2 84 22Q60 4 36 18Q24 0 0 4Z" fill="${n?'#8a7a6a':'#e2c597'}" stroke="#6b4224" stroke-width="2.5"/>
      <path d="M0 2L-120 -4M0 2L-84 20M0 2L-36 16M0 2L120 -4M0 2L84 20M0 2L36 16" stroke="#6b4224" stroke-width="1.5"/>
      <rect x="-8" y="-4" width="16" height="30" rx="4" fill="#7a4b2a"/><path d="M-6 26L-14 44M6 26L14 44" stroke="#5b3a24" stroke-width="3"/></g>`;
    if(o.eraser) s += eraserFig(470,236,.6);
    s += `<path d="M0 286Q260 256 520 280T800 274V320H0Z" fill="${n?'#28224a':'#6f9a45'}"/>`;
    return s;
  },

  forest(id,o){
    const n = !o.day;
    let s = sky(id,n,'#ffb38a','#ffe9c4','for',[620,230]);
    // כוכב הצפון
    if(n) s += `<circle cx="160" cy="64" r="46" fill="url(#${id}glow)" opacity=".7"/>${star4(160,64,22,'#fffbe0')}${star4(160,64,9,'#fff')}<path d="M160 30V98M126 64H194" stroke="#fffbe0" stroke-width="1.2" opacity=".6"/>`;
    const tree = (x,y,h,c)=> `<path d="M${x} ${y-h}L${x-h*.32} ${y-h*.45}H${x-h*.16}L${x-h*.42} ${y}H${x+h*.42}L${x+h*.16} ${y-h*.45}H${x+h*.32}Z" fill="${c}"/><rect x="${x-4}" y="${y}" width="8" height="14" fill="${c}"/>`;
    const far = n?'#1f1a44':'#6a7a5a', mid = n?'#151233':'#4a5e3e', near = n?'#0d0b24':'#2f4430';
    for(let i=0;i<12;i++) s += tree(30+i*70,(i%2?214:206),90+(i%3)*14,far);
    s += `<rect y="226" width="800" height="94" fill="${n?'#14112e':'#5e6e44'}"/>`;
    if(o.cabin) s += `<rect x="560" y="196" width="110" height="60" fill="${n?'#3a2a2a':'#8a5a3a'}"/><path d="M548 198L615 160L682 198Z" fill="${n?'#2a1e22':'#5b3a24'}"/>
      <rect x="590" y="214" width="26" height="22" fill="${o.eraser?'#1a1433':'#ffd36b'}"/>${o.eraser?'':`<circle cx="603" cy="225" r="34" fill="#ffd36b" opacity=".25"/>`}<rect x="636" y="222" width="20" height="34" fill="#3a2614"/>`;
    for(let i=0;i<7;i++) s += tree(60+i*120 + (i%2?20:0),(i%2?280:292),120+(i%3)*20, i===2||i===5 ? near : mid);
    if(o.eraser) s += eraserFig(o.cabin?480:300,262,.9);
    if(o.people) [[330,286],[360,290],[392,284]].forEach(([x,y],i)=> s += `<circle cx="${x}" cy="${y-34}" r="7" fill="${n?'#2a2050':'#3a2a1e'}"/><path d="M${x-9} ${y}V${y-20}Q${x} ${y-28} ${x+9} ${y-20}V${y}Z" fill="${n?'#2a2050':'#3a2a1e'}"/>`);
    return s;
  },

  river(id,o){
    const n = !o.day;
    let s = sky(id,n,'#ffb38a','#ffe9c4','riv',[640,150]);
    if(n) s += `<circle cx="150" cy="60" r="40" fill="url(#${id}glow)" opacity=".7"/>${star4(150,60,18,'#fffbe0')}`;
    s += `<path d="M0 170Q200 150 400 166T800 160V196H0Z" fill="${n?'#1a1640':'#5e7a4a'}"/>`;
    for(let i=0;i<14;i++) s += `<ellipse cx="${20+i*60}" cy="${166-(i%3)*6}" rx="26" ry="${18+(i%2)*8}" fill="${n?'#14112e':'#4a6a3e'}"/>`;
    s += `<defs><linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${n?'#2a3a7a':'#7ab8d8'}"/><stop offset="1" stop-color="${n?'#141c40':'#3a7aa8'}"/></linearGradient></defs>
      <rect y="190" width="800" height="100" fill="url(#${id}r)"/>`;
    for(let i=0;i<16;i++) s += `<path d="M${(i*53)%780} ${206+(i*19)%70}q10 -5 20 0t20 0" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>`;
    if(n) s += `<path d="M150 196L130 290H170Z" fill="#fffbe0" opacity=".08"/>`;
    if(o.people) [[300,238],[336,244],[372,236],[410,242]].forEach(([x,y])=> s += `<circle cx="${x}" cy="${y-22}" r="8" fill="${n?'#0d0b24':'#3a2a1e'}"/><path d="M${x-11} ${y}Q${x} ${y-16} ${x+11} ${y}Z" fill="${n?'#0d0b24':'#3a2a1e'}"/><path d="M${x-16} ${y}q8 -4 16 0t16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>`);
    s += `<path d="M0 290Q200 276 400 288T800 284V320H0Z" fill="${n?'#1d1a3a':'#7a8a4a'}"/>`;
    for(let i=0;i<20;i++) s += `<path d="M${10+i*40} 300Q${14+i*40} ${270-(i%3)*8} ${20+i*40} ${262-(i%4)*6}" stroke="${n?'#2a2a4a':'#5a7a3a'}" stroke-width="3" fill="none"/>`;
    if(o.cloak) s += `<ellipse cx="590" cy="266" rx="78" ry="16" fill="#6a6a7a"/><ellipse cx="580" cy="260" rx="60" ry="10" fill="#8a8a9a"/>
      <path d="M530 262Q562 226 620 240Q652 250 644 264Q586 276 530 262Z" fill="#0d0716"/><path d="M548 258Q560 270 552 284" stroke="#0d0716" stroke-width="6" fill="none"/>
      <path d="M594 246l10 -7l10 7" stroke="#f0c35a" stroke-width="3" fill="none"/>${star4(604,236,9,'#ffe08a')}`;
    return s;
  },
};

export function scene(name, o={}){
  const id = 's'+(++GID), f = SCENES[name] || SCENES.library;
  const align = (name==='venice' || name==='bath') ? 'xMidYMax' : 'xMidYMid';   // לא לחתוך את הסירה / האמבטיה
  return `<svg viewBox="0 0 800 320" preserveAspectRatio="${align} slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${f(id,o)}</svg>`;
}

export function guideSVG(){
  // יובל: שיער חום קצר, מגולח, חיוך גדול, חולצת פולו טורקיז, אוזניות של פודקאסט
  const id = 'gv'+(++GID);
  return `<svg viewBox="0 0 100 100" aria-hidden="true">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe7a6"/><stop offset="1" stop-color="#f6c45a"/></linearGradient></defs>
    <rect width="100" height="100" fill="url(#${id})"/>
    <path d="M12 100Q16 72 50 70Q84 72 88 100Z" fill="#14808a"/>
    <path d="M38 71L50 84L62 71L58 69L50 76L42 69Z" fill="#0f6870"/>
    <rect x="43" y="58" width="14" height="14" fill="#e0a882"/>
    <circle cx="28.5" cy="48" r="4.5" fill="#eab48e"/><circle cx="71.5" cy="48" r="4.5" fill="#eab48e"/>
    <ellipse cx="50" cy="45" rx="21" ry="24" fill="#f2c4a0"/>
    <path d="M29 40Q28 20 48 18Q70 17 72 38Q68 28 60 27L62 22L55 26L54 20L48 26L45 21L42 27Q33 29 29 40Z" fill="#6b4a2e"/>
    <path d="M36 39Q41 36.5 46 38.5M54 38.5Q59 36.5 64 39" stroke="#5a3d25" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="41" cy="45" rx="2.6" ry="2.4" fill="#2f4a5a"/><ellipse cx="59" cy="45" rx="2.6" ry="2.4" fill="#2f4a5a"/>
    <circle cx="41.8" cy="44.2" r=".8" fill="#fff"/><circle cx="59.8" cy="44.2" r=".8" fill="#fff"/>
    <path d="M37 50Q41 52 44 50M56 50Q59 52 63 50" stroke="#e3a283" stroke-width="1.3" fill="none"/>
    <path d="M48 48Q50 53 52 48" stroke="#d99b78" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M39 57Q50 67 61 57Q50 61 39 57Z" fill="#fff" stroke="#8a3b2a" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M27 44Q26 14 50 13Q74 14 73 44" stroke="#1d1d22" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    <rect x="21" y="38" width="10" height="20" rx="5" fill="#1d1d22"/><rect x="69" y="38" width="10" height="20" rx="5" fill="#1d1d22"/>
    <rect x="23" y="41" width="3" height="14" rx="1.5" fill="#3a3a44"/><rect x="74" y="41" width="3" height="14" rx="1.5" fill="#3a3a44"/>
  </svg>`;
}

/* תמונה אמיתית של יובל מלחי (ויקישיתוף, CC BY-SA 4.0, צילום: חגי שלום). אם התמונה לא נטענת – הציור מוצג */
export function guideAvatar(){
  return `<img src="/guide/yuval.jpg" alt="יובל" onerror="this.outerHTML=window.__guideSVG ? window.__guideSVG() : ''">`;
}
export const GUIDE_CREDIT = 'תְּמוּנַת יוּבַל מַלְחִי: חַגַּי שָׁלוֹם, CC BY-SA 4.0, וִיקִישִׁתּוּף';

export const LOGO = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <rect x="22" y="8" width="56" height="8" rx="3" fill="#f0c35a"/><rect x="22" y="84" width="56" height="8" rx="3" fill="#f0c35a"/>
  <path d="M30 16H70Q70 40 54 50Q70 60 70 84H30Q30 60 46 50Q30 40 30 16Z" fill="#fff7dc" fill-opacity=".25" stroke="#f0c35a" stroke-width="3.5"/>
  <path d="M36 26H64Q62 38 50 46Q38 38 36 26Z" fill="#f0c35a"/><path d="M50 50V72" stroke="#f0c35a" stroke-width="2" stroke-dasharray="3 3"/>
  <path d="M36 82Q50 66 64 82Z" fill="#f0c35a"/>
  <path d="M16 20V80M84 20V80" stroke="#c98d1e" stroke-width="4"/>
</svg>`;

const WORLD_SCENE = { stories: ['jungle', {}], science: ['planets', {}], magic: ['castle', { night: true }], nature: ['underwater', {}], geo: ['harbor', {}], lab: ['lab', {}] };
export function worldArt(wid){
  const id = 'w'+(++GID);
  if(WORLD_SCENE[wid]) return scene(...WORLD_SCENE[wid]);
  if(wid==='history') return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(id,false,'#f7a26b','#ffe1a8','',[220,70])}
    <path d="M0 170V120Q80 96 150 108Q230 120 300 104V170Z" fill="#b5523b"/>
    <rect x="70" y="112" width="140" height="10" fill="#fbf3e0"/><rect x="76" y="104" width="128" height="8" fill="#fbf3e0"/>
    ${[0,1,2,3,4,5,6].map(c=>`<rect x="${84+c*17}" y="58" width="8" height="46" fill="#fbf3e0"/>`).join('')}
    <rect x="74" y="50" width="132" height="9" fill="#fbf3e0"/><path d="M70 50L140 22L210 50Z" fill="#fbf3e0"/>
    ${camel(258,132,.9,'#5a2e1e')}</svg>`;
  if(wid==='adventure') return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(id,false,'#6fd0e8','#d8f6ff','',[60,50])}
    <rect y="110" width="300" height="60" fill="#1e90a8"/><path d="M60 128Q150 88 240 128Z" fill="#f2d48f"/>
    <path d="M150 112Q148 80 160 56" stroke="#7a4b2a" stroke-width="6" fill="none"/>
    <path d="M160 56Q134 44 116 58Q138 52 160 58ZM160 56Q186 40 206 54Q184 50 160 58ZM160 56Q150 34 130 30Q152 40 160 58ZM160 56Q176 34 196 34Q174 42 160 58Z" fill="#2f8f4e"/>
    <rect x="176" y="106" width="26" height="16" rx="3" fill="#8b4a1f"/><rect x="176" y="104" width="26" height="6" rx="2" fill="#f0c35a"/>
    <path d="M30 132Q50 140 74 132L70 140Q52 146 34 140Z" fill="#5a3218"/><path d="M52 134V100" stroke="#3a2614" stroke-width="2"/><path d="M54 102L72 128H54Z" fill="#fff"/></svg>`;
  return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sky(id,false,'#8ccdf2','#fff3cf','',[230,52])}
    <path d="M0 130Q70 96 150 118Q220 136 300 108V170H0Z" fill="#9bbf6a"/><path d="M0 150Q90 126 180 146Q240 158 300 140V170H0Z" fill="#7aa64e"/>
    <rect x="70" y="72" width="8" height="54" fill="#8a8a8a"/><rect x="58" y="60" width="32" height="18" rx="3" fill="#a9a9a9"/>
    <path d="M200 124V56" stroke="#6b4a2b" stroke-width="3"/><rect x="202" y="56" width="44" height="30" fill="#fff"/>
    <rect x="202" y="60" width="44" height="4" fill="#2a5db0"/><rect x="202" y="78" width="44" height="4" fill="#2a5db0"/>
    <path d="M224 64L229 73L219 73Z M224 76L219 67L229 67Z" fill="none" stroke="#2a5db0" stroke-width="1.6"/>
    <ellipse cx="130" cy="112" rx="6" ry="20" fill="#2f5e3a"/><ellipse cx="144" cy="116" rx="5" ry="16" fill="#2f5e3a"/></svg>`;
}

export const CHEST_CLOSED = `<svg viewBox="0 0 120 100" aria-hidden="true">
  <ellipse cx="60" cy="94" rx="46" ry="5" fill="#000" opacity=".25"/>
  <rect x="14" y="46" width="92" height="44" rx="6" fill="#8b4a1f"/><path d="M14 52Q14 16 60 16Q106 16 106 52Z" fill="#a85a24"/>
  <path d="M20 30Q60 4 100 30" stroke="#7a3c14" stroke-width="2" fill="none"/>
  <rect x="12" y="44" width="96" height="9" rx="3" fill="#f0c35a"/><rect x="12" y="84" width="96" height="6" rx="3" fill="#f0c35a"/>
  <rect x="52" y="40" width="16" height="22" rx="3" fill="#ffe08a" stroke="#b07d17" stroke-width="2"/><circle cx="60" cy="50" r="2.5" fill="#7a5414"/></svg>`;
export const CHEST_OPEN = `<svg viewBox="0 0 120 110" aria-hidden="true">
  <circle cx="60" cy="50" r="50" fill="#ffe08a" opacity=".45"/>
  <path d="M14 46L22 8Q60 -6 98 8L106 46Z" fill="#a85a24"/><rect x="18" y="40" width="84" height="8" fill="#f0c35a"/>
  <rect x="14" y="54" width="92" height="44" rx="6" fill="#8b4a1f"/><rect x="12" y="52" width="96" height="9" rx="3" fill="#f0c35a"/>
  <circle cx="44" cy="54" r="9" fill="#ffd34d" stroke="#c98d1e" stroke-width="2"/><circle cx="62" cy="50" r="9" fill="#ffd34d" stroke="#c98d1e" stroke-width="2"/><circle cx="78" cy="55" r="9" fill="#ffd34d" stroke="#c98d1e" stroke-width="2"/>
  <path d="M30 24L34 16M60 18V8M88 24L84 16" stroke="#fff3b0" stroke-width="3" stroke-linecap="round"/></svg>`;
