// Simple line drawings that show where and how to touch, for each check.
// faceArt(kind) returns an SVG string. Colours follow currentColor and --ac.
(function(){
  const A='var(--ac,#1d5c5e)';
  const face=`
    <path d="M60 18c-22 0-36 16-36 40v14c0 26 16 48 36 48s36-22 36-48V58c0-24-14-40-36-40z" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M24 60c2-26 18-40 36-40s34 14 36 40c-6-12-18-18-36-18s-30 6-36 18z" fill="currentColor" opacity=".14"/>
    <path d="M24 70c-6 0-8 4-7 9s4 9 8 8M96 70c6 0 8 4 7 9s-4 9-8 8" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M39 60q6-3 12 0M69 60q6-3 12 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    <circle cx="45" cy="70" r="3" fill="currentColor"/><circle cx="75" cy="70" r="3" fill="currentColor"/>
    <path d="M60 78l-3 12q3 2 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M49 103q11 8 22 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`;
  // a fingertip: rounded capsule pointing toward (x,y) from angle a (deg)
  const finger=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-6" y="0" width="12" height="34" rx="6" fill="var(--card,#fff)" stroke="${A}" stroke-width="2"/><path d="M-3 7h6" stroke="${A}" stroke-width="1.5" stroke-linecap="round"/></g>`;
  const arrow=(d)=>`<path d="${d}" fill="none" stroke="${A}" stroke-width="2.5" stroke-linecap="round" marker-end="url(#ah)"/>`;
  const spot=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${A}" opacity=".18"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${A}" stroke-width="1.5" stroke-dasharray="3 3"/>`;
  const defs=`<defs><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${A}"/></marker></defs>`;
  const back=`
    <path d="M60 20c-22 0-36 16-36 40 0 20 10 34 22 40v20h28v-20c12-6 22-20 22-40 0-24-14-40-36-40z" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M26 58c0-22 14-36 34-36s34 14 34 36c0 14-6 26-14 32H40c-8-6-14-18-14-32z" fill="currentColor" opacity=".14"/>
    <path d="M24 66c-6 0-8 4-7 9s4 9 8 8M96 66c6 0 8 4 7 9s-4 9-8 8" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M44 92q16 6 32 0" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 3"/>`;
  const P={
    hair:face+spot(60,26,14)+spot(24,62,7)+arrow('M40 30q20-18 42 0')+finger(84,4,40),
    back:back+spot(60,96,12)+arrow('M60 116v-26')+finger(74,112,25),
    eyes:face+spot(54,64,6)+spot(66,64,6)+finger(50,70,30),
    nose:face+spot(60,96,8)+arrow('M48 98h22')+finger(44,100,-60),
    mouth:face+spot(60,118,10)+spot(42,104,6)+spot(78,104,6)+arrow('M36 116q24 18 48 0')+finger(86,122,-30)
  };
  window.faceArt=k=>P[k]?`<svg viewBox="0 0 120 140" role="img" aria-label="触る場所の図">${defs}${P[k]}</svg>`:'';
})();
