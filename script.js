{
// ---- Shooter calibration: measured shots as [distance in inches, speed in ticks/sec] ----
const pollen = [[51.5,1115],[53,1120],[54,1120],[55.5,1120],[57,1120],[62,1125]];
const nectar = [[50.5,1110],[51.5,1110],[53.5,1115],[56.5,1120],[62,1150]];
const pSpeed = d => 1077.77 + 0.761*d;   // size of the speed; the wheel spins in reverse
const nSpeed = d => 930.35 + 3.479*d;

const $ = id => document.getElementById(id);
const svg = $('chart'), slider = $('dist');
const X0 = 46, X1 = 63, Y0 = 1100, Y1 = 1155;
let x, inv;

function draw(){
  const W = svg.clientWidth, H = svg.clientHeight, d = +slider.value;
  if(!W) return;
  const L = 46, R = W-16, T = 118, B = H-48, ok = d > 50;
  x = v => L + (v-X0)/(X1-X0)*(R-L);
  inv = px => X0 + (px-L)/(R-L)*(X1-X0);
  const y = v => B - (v-Y0)/(Y1-Y0)*(B-T);
  let s = `<rect x="${L}" y="${T}" width="${x(50)-L}" height="${B-T}" fill="#fff" opacity=".13"/>`;
  // top strip: hive on the left, robot parked at the chosen distance
  const hx = L+20, rx = x(d);
  s += `<path d="M${L} 84H${R}" stroke="#fff" stroke-width="2"/>
    <path d="M${hx-9} 84L${hx} 46L${hx+9} 84" fill="none" stroke="#fff" stroke-width="3"/>
    <path d="M${hx-20} 28l10-18h20l10 18-10 18h-20z" fill="#ffba00"/>
    <rect x="${hx-6}" y="22" width="12" height="12" fill="#0a0a0a"/><rect x="${hx-2}" y="26" width="4" height="4" fill="#fff"/>
    <path d="M${hx+22} 28L${rx-12} 52" stroke="#faea1e" stroke-width="2" stroke-dasharray="5 5"/>
    <g transform="translate(${rx} 0)"><rect x="-22" y="56" width="44" height="18" fill="#c9ced8"/><path d="M-12 56v-9h14v9z" fill="#0a0a0a"/><path d="M8 56l12-16 5 4-8 12z" fill="#ffba00"/><circle cx="-14" cy="76" r="8" fill="#0a0a0a" stroke="#ffba00" stroke-width="3"/><circle cx="14" cy="76" r="8" fill="#0a0a0a" stroke="#ffba00" stroke-width="3"/></g>`;
  for(let v=1100; v<=1150; v+=10) s += `<path d="M${L} ${y(v)}H${R}" stroke="#fff" opacity=".25"/><text x="${L-8}" y="${y(v)+5}" text-anchor="end">${v}</text>`;
  for(let v=48; v<=62; v+= W<520?4:2) s += `<text x="${x(v)}" y="${B+20}" text-anchor="middle">${v}</text>`;
  s += `<text x="${R}" y="${H-6}" text-anchor="end">Distance to tag, inches</text><text x="${L}" y="${T-10}">Speed, ticks/sec</text>`;
  if(W>=520) s += `<text x="${(L+x(50))/2}" y="${B-12}" text-anchor="middle">Too close</text>`;
  const line = (f,a,c,dash) => `<path d="M${x(a)} ${y(f(a))}L${x(62)} ${y(f(62))}" stroke="${c}" stroke-width="3" stroke-dasharray="${dash}"/>`;
  s += line(pSpeed,51.5,'#faea1e','') + line(nSpeed,50.5,'#fff','8 6');
  s += pollen.map(p=>`<circle cx="${x(p[0])}" cy="${y(p[1])}" r="5" fill="#faea1e"/>`).join('');
  s += nectar.map(p=>`<path d="M${x(p[0])} ${y(p[1])-7}l7 7-7 7-7-7z" fill="#fff"/>`).join('');
  s += `<text x="${x(59.3)}" y="${y(1144)}" text-anchor="end">Nectar</text><text x="${x(60)}" y="${y(1117)}" text-anchor="middle" style="fill:#faea1e">Pollen</text>`;
  s += `<path d="M${rx} 88V${B}" stroke="#faea1e" stroke-width="2" opacity=".8"/>`;
  if(ok) s += `<circle cx="${rx}" cy="${y(pSpeed(d))}" r="9" fill="none" stroke="#faea1e" stroke-width="3"/><circle cx="${rx}" cy="${y(nSpeed(d))}" r="9" fill="none" stroke="#fff" stroke-width="3"/>`;
  svg.innerHTML = s;
  $('dOut').textContent = d + ' in';
  $('pOut').textContent = ok ? Math.round(pSpeed(d)).toLocaleString('en-US') : 'Hold';
  $('nOut').textContent = ok ? Math.round(nSpeed(d)).toLocaleString('en-US') : 'Hold';
  $('ready').classList.toggle('on', ok);
  const msg = ok ? 'Ready to shoot once the wheels reach speed' : 'Too close. Back up past 50 inches.';
  const t = $('ready').lastElementChild; if(t.textContent !== msg) t.textContent = msg;
}
slider.addEventListener('input', draw);
const drag = e => { slider.value = inv(e.clientX - svg.getBoundingClientRect().left); draw(); };
svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); drag(e); });
svg.addEventListener('pointermove', e => { if(e.buttons) drag(e); });
const ro = new ResizeObserver(draw); ro.observe(svg); draw();

// ---- Season income: [source, raised, planned] ----
const income = [['Carry-over',4157.20,3000],['Student fees',2800,3000],['Sponsorships',2450,2150],['Grants',1478,1456],['Bottle drive',189,400]];
const money = n => '$' + Math.round(n).toLocaleString('en-US');
$('bars').innerHTML = income.map(([n,a,p]) => `<div class="row" title="${n}: ${money(a)} raised, ${money(p)} planned"><span>${n}</span><div><i style="width:${a/4157.2*100}%"></i><i style="width:${p/4157.2*100}%"></i></div><b>${money(a)}</b></div>`).join('');

// ---- Autonomous views on the BIOBUZZ field ----
// Positions are inches from the field center: x to the right, y up the page. Heading 90 points up.
// Each step: secs, say, and optionally to:[x,y,heading], via:[x,y] (curve), fire, partnerFire, tip, look.
const PARK = [-63.5,36];   // red loading zone
const modes = {
  'auto-primary': {
    title:'Primary shooter', lead:'Shoot all four balls, then park in the red loading zone.',
    start:[-14.5,-63,90],
    steps:[
      {secs:1.2, say:'Start against the wall, lined up with the hive. This mode doesn’t use the camera.'},
      {secs:3.4, fire:1, say:'Shoot all four balls into the raised cell.'},
      {secs:3.4, to:[...PARK,90], via:[-50,-50], say:'Drive around the hive to the red loading zone.'},
      {secs:1, say:'Park.'}],
    note:'Routes and timing are approximate.'},
  'auto-secondary': {
    title:'Secondary shooter', lead:'Wait for the hive to tip, shoot four balls if an AprilTag is detected, then park.',
    start:[-11,63,-90], partner:[-14.5,-63,90],
    steps:[
      {secs:3.4, partnerFire:1, say:'Hold still while our partner shoots four balls at the raised cell.'},
      {secs:1.4, tip:1, say:'The hive tips, and the cell on our side swings up.'},
      {secs:1.6, look:1, say:'Look for the AprilTag.'},
      {secs:3.4, fire:1, say:'Tag detected: shoot all four balls into the newly raised cell.', no:'No tag detected: hold fire.'},
      {secs:2.6, to:[...PARK,-90], via:[-9,34], say:'Drive back to the red loading zone and park.'}],
    note:'Routes and timing are approximate.'},
  'auto-clear': {
    title:'Get out of the way', lead:'Clear the lane for our alliance partner and park in the red loading zone.',
    start:[-11,63,-90], partner:[-14.5,-63,90],
    steps:[
      {secs:1, say:'Start against the wall, across the field from our partner.'},
      {secs:2.8, to:[...PARK,-90], via:[-9,34], say:'Drive back to the red loading zone.'},
      {secs:1.2, say:'Park there, clear of the hive and our partner.'}],
    note:'Routes and timing are approximate.'}
};
const field = $('field'), scrub = $('scrub'), playBtn = $('playBtn'), tagBox = $('tag');
const rect = (x,y,w,h,a='') => `<rect x="${x}" y="${-y-h}" width="${w}" height="${h}" ${a}/>`;
const RED = '#d5202f', BLU = '#1d3fd0';
// Fixed parts of the field. It looks the same turned 180 degrees, with red and blue swapped.
let base = rect(-74,-74,148,148,'fill="#0a0a0a"') + rect(-72,-72,144,144,'fill="#d3d7de"');
for(let i=-48;i<=48;i+=24) base += `<path d="M${i} -72V72M-72 ${i}H72" stroke="#aab1bd" stroke-width=".6"/>`;
const half = c => rect(-72,24.5,11,23,`fill="${c}" fill-opacity=".18" stroke="${c}" stroke-width="1"`) + rect(-71.5,-72,23,2,`fill="${c}"`)
  + [0,1,2,3,4].map(i=>`<circle cx="${-68+i*4}" cy="68.6" r="1.4" fill="#ffc400" stroke="#7a5200" stroke-width=".3"/>`).join('')
  + [[24,69],[-69,24]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#2fa84f"/><circle cx="${p[0]}" cy="${p[1]}" r="1.7" fill="#0d3d1b"/>`).join('');
base += half(RED) + `<g transform="rotate(180)">${half(BLU)}</g>`
  + `<g style="text-anchor:middle"><text x="-61" y="-50.5" fill="${RED}">Loading</text><text x="61" y="54" fill="${BLU}">Loading</text><text x="-59" y="64" fill="${RED}">Garden</text><text x="59" y="-61" fill="${BLU}">Garden</text></g>`;
const cell = (x,y,dir,c,up) => `<g transform="translate(${x} ${-y}) scale(1 ${dir})"><path d="M-10 7V-5L0 -9L10 -5V7Z" fill="${up?c:'#f2f3f6'}" fill-opacity="${up?1:.85}" stroke="${c}" stroke-width="1.3"/></g>`;
const hive = tipped => `<path d="M-24.7 -19.5V19.5M24.7 -19.5V19.5M-24.7 -19.5L-12.75 0L-24.7 19.5M24.7 -19.5L12.75 0L24.7 19.5M-12.75 0H12.75" fill="none" stroke="#5d6573" stroke-width="1.6"/>`
  + cell(-12.75,15,1,RED,tipped) + cell(-12.75,-15,-1,RED,!tipped) + cell(12.75,15,1,BLU,true) + cell(12.75,-15,-1,BLU,false)
  + `<text x="-12.75" y="${tipped?-12.5:17}" fill="#fff" text-anchor="middle">Up</text>`;
const bot = ([x,y,h],c) => `<g transform="translate(${x} ${-y}) rotate(${90-h})"><rect x="-8.5" y="-8.5" width="17" height="17" fill="${c}" stroke="#0a0a0a" stroke-width="1"/>${[[-9.5,-8],[6.5,-8],[-9.5,2.5],[6.5,2.5]].map(w=>`<rect x="${w[0]}" y="${w[1]}" width="3" height="5.5" fill="#0a0a0a"/>`).join('')}<path d="M-4 0L0 -5.5L4 0Z" fill="#0a0a0a"/></g>`;
const at = (a,s,k) => { if(!s.to) return a; const b=s.to, e=k*k*(3-2*k), v=s.via||[(a[0]+b[0])/2,(a[1]+b[1])/2], q=i=>(1-e)**2*a[i]+2*e*(1-e)*v[i]+e*e*b[i]; return [q(0),q(1),a[2]+(b[2]-a[2])*e]; };
const balls = (from,k) => { const ty = from[1]<0?-17:17, o=[]; for(let i=0;i<4;i++){ const u=(k-i*.2)/.4; if(u>0&&u<1) o.push(`<circle cx="${from[0]+(-12.75-from[0])*u}" cy="${-(from[1]+(ty-from[1])*u)}" r="${1.6+3*u*(1-u)}" fill="#ffc400" stroke="#0a0a0a" stroke-width=".5"/>`); } return o.join(''); };
let mode = null, time = 0, total = 1, raf = 0, last = 0;

function paint(){
  let t = time, pose = mode.start, i = 0, tipped = false;
  while(i < mode.steps.length-1 && t >= mode.steps[i].secs){ const s=mode.steps[i]; t -= s.secs; pose = at(pose,s,1); tipped = tipped || !!s.tip; i++; }
  const s = mode.steps[i], k = Math.min(1,t/s.secs), from = pose; pose = at(pose,s,k);
  if(s.tip && k > .5) tipped = true;
  let route = '', p = mode.start;
  for(const q of mode.steps) if(q.to){ const v=q.via||[(p[0]+q.to[0])/2,(p[1]+q.to[1])/2]; route += `<path d="M${p[0]} ${-p[1]}Q${v[0]} ${-v[1]} ${q.to[0]} ${-q.to[1]}" fill="none" stroke="#0a0a0a" stroke-width="2.6"/><path d="M${p[0]} ${-p[1]}Q${v[0]} ${-v[1]} ${q.to[0]} ${-q.to[1]}" fill="none" stroke="#faea1e" stroke-width="1.5" stroke-dasharray="4 2.5"/><circle cx="${q.to[0]}" cy="${-q.to[1]}" r="2.6" fill="#faea1e" stroke="#0a0a0a"/>`; p = q.to; }
  const ty = pose[1]<0 ? -22 : 22, seen = tagBox.checked || !mode.steps.some(q=>q.no);
  const look = s.look ? `<path d="M${pose[0]} ${-pose[1]}L-22 ${-ty}H-3.5Z" fill="${seen?'#18a34a':'#d5202f'}" opacity=".35"/>` : '';
  field.innerHTML = base + hive(tipped) + route + look + (mode.partner?bot(mode.partner,'#8b93a3'):'') + bot(pose,'#ffba00')
    + (s.fire && seen ? balls(from,k) : '') + (s.partnerFire ? balls(mode.partner,k) : '');
  [...$('avSteps').children].forEach((li,n) => { li.classList.toggle('on',n===i); li.textContent = !seen && mode.steps[n].no || mode.steps[n].say; });
  scrub.value = time/total*1000;
  playBtn.textContent = raf ? 'Pause' : time >= total ? 'Replay' : 'Play';
}
const stop = () => { cancelAnimationFrame(raf); raf = 0; };
const tick = now => { time = Math.min(total, time + Math.min(.1,(now-last)/1000)); last = now; if(time < total) raf = requestAnimationFrame(tick); else raf = 0; paint(); };
const play = () => { if(time >= total) time = 0; last = performance.now(); raf = requestAnimationFrame(tick); paint(); };
playBtn.addEventListener('click', () => { if(raf){ stop(); paint(); } else play(); });
scrub.addEventListener('input', () => { if(!mode) return; stop(); time = scrub.value/1000*total; paint(); });
tagBox.addEventListener('change', () => { stop(); time = mode.steps.slice(0,mode.steps.findIndex(s=>s.look)).reduce((a,s)=>a+s.secs,0); play(); });

function route(){
  const id = location.hash.slice(1), was = mode;
  stop(); mode = Object.hasOwn(modes,id) ? modes[id] : null;
  $('main').hidden = !!mode; $('autoview').hidden = !mode;
  if(!mode){ if(was){ const el = id && $(id); if(el) el.scrollIntoView({behavior:'instant'}); } return; }
  total = mode.steps.reduce((a,s)=>a+s.secs,0); time = 0; tagBox.checked = true;
  $('avTitle').textContent = mode.title; $('avLead').textContent = mode.lead; $('avNote').textContent = mode.note;
  $('tagWrap').hidden = !mode.steps.some(s=>s.no);
  $('avSteps').innerHTML = '<li></li>'.repeat(mode.steps.length);
  document.querySelectorAll('.tabs a').forEach(a => a.hash === '#'+id ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current'));
  paint(); window.scrollTo({top:0,behavior:'instant'}); $('avTitle').focus({preventScroll:true});
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches) play();
}
addEventListener('hashchange', route); route();

// ---- Photo banner: counts whatever photos are in index.html ----
let count = 0;   // pairs count as one slide on a computer and two on a phone
const slides = $('slides'), SECONDS = 10, GLIDE = 1.8;   // seconds each photo stays, and seconds the slide takes
let auto = !matchMedia('(prefers-reduced-motion:reduce)').matches, busy = false;
const here = () => Math.round(slides.scrollLeft / (slides.clientWidth || 1));
let glide = 0;
const halt = () => { cancelAnimationFrame(glide); glide = 0; slides.style.scrollSnapType = ''; };
const show = (n, secs = GLIDE) => {
  halt();
  const i = (n+count)%count, from = slides.scrollLeft, t0 = performance.now();
  if(matchMedia('(prefers-reduced-motion:reduce)').matches){ slides.scrollLeft = i*slides.clientWidth; return; }
  slides.style.scrollSnapType = 'none';
  const step = now => {
    const k = Math.min(1, Math.max(0, now-t0)/1000/secs), e = k*k*(3-2*k);
    slides.scrollLeft = from + (i*slides.clientWidth - from)*e;
    if(k < 1) glide = requestAnimationFrame(step); else halt();
  };
  glide = requestAnimationFrame(step);
};
const mark = () => { [...$('dots').children].forEach((b,i) => i === here() ? b.setAttribute('aria-current','true') : b.removeAttribute('aria-current')); $('pauseP').textContent = auto ? 'Pause' : 'Play'; };
const pick = n => { auto = false; show(n, .9); mark(); };
const measure = () => {
  if(!slides.clientWidth) return;
  const n = Math.round(slides.scrollWidth / slides.clientWidth);
  if(n !== count){
    count = n;
    $('dots').innerHTML = Array.from({length:n}, (_,i) => `<button type="button" aria-label="Slide ${i+1} of ${n}"></button>`).join('');
    [...$('dots').children].forEach((b,i) => b.addEventListener('click', () => pick(i)));
    document.querySelector('.ctl').hidden = n < 2;
  }
  mark();
};
$('prevP').addEventListener('click', () => pick(here()-1));
$('nextP').addEventListener('click', () => pick(here()+1));
$('pauseP').addEventListener('click', () => { auto = !auto; mark(); });
slides.addEventListener('scroll', mark, {passive:true});
slides.addEventListener('keydown', e => { if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){ e.preventDefault(); pick(here() + (e.key === 'ArrowRight' ? 1 : -1)); } });
slides.addEventListener('wheel', () => { if(glide) halt(); }, {passive:true});
slides.addEventListener('pointerdown', () => { halt(); auto = false; mark(); });
$('photos').addEventListener('mouseenter', () => busy = true);
$('photos').addEventListener('mouseleave', () => busy = false);
let waited = 0;
setInterval(() => { if(!auto || busy || document.hidden || !slides.clientWidth){ waited = 0; return; } if(++waited >= SECONDS){ waited = 0; show(here()+1); } }, 1000);
const photoSize = new ResizeObserver(measure); photoSize.observe(slides); measure();

// Fetch the other banner photos once the page itself is ready, so they never slide in blank
addEventListener('load', () => slides.querySelectorAll('img').forEach(i => i.loading = 'eager'));

// ---- Phone menu ----
const menuBtn = $('menuBtn'), mainNav = $('mainNav');
const menu = open => { mainNav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; };
menuBtn.addEventListener('click', () => menu(!mainNav.classList.contains('open')));
mainNav.addEventListener('click', e => { if(e.target.closest('a')) menu(false); });
addEventListener('keydown', e => { if(e.key === 'Escape' && mainNav.classList.contains('open')){ menu(false); menuBtn.focus(); } });
document.addEventListener('click', e => { if(!e.target.closest('.top')) menu(false); });
}
