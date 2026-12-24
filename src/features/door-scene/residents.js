// Who may open the door. Every resident stands at 0,0 and is about 40 wide and 65 tall.
const cat = `
  <path class="r-dark" d="M13-6c14 2 17-16 9-24-3-3-7 1-4 4 5 6 2 13-7 12z"/>
  <path class="r-orange" d="M-15 0c-3-18 0-34 15-34s18 16 15 34z"/>
  <path class="r-cream" d="M-7 0c-2-12 0-22 7-22s9 10 7 22z"/>
  <path class="r-orange" d="M-16-44l-2-20 11 8h14l11-8-2 20c0 10-7 15-16 15s-16-5-16-15z"/>
  <path class="r-dark" d="M-2-56h4l-1 8h-2zM-9-55l3 1-1 6-2-1zM9-55l-3 1 1 6 2-1z"/>
  <circle class="r-white" cx="-7" cy="-43" r="4.2"/><circle class="r-white" cx="7" cy="-43" r="4.2"/>
  <circle class="r-ink" cx="-6.4" cy="-42.6" r="2.3"/><circle class="r-ink" cx="7.6" cy="-42.6" r="2.3"/>
  <path class="r-pink" d="M-2-38h4l-2 2.6z"/>
  <path class="r-line" d="M0-35.4c-1 2-4 2-5 .4M0-35.4c1 2 4 2 5 .4M-12-37l-9-2M-12-35l-9 1M12-37l9-2M12-35l9 1"/>`;
const goose = `
  <path class="r-amber" d="M-6 0h-7l5-9h3zM9 0H2l3-9h3z"/>
  <path class="r-white" d="M-20-22c0-10 12-13 17-12V-62c0-7 5-11 10-11s9 4 9 10-5 8-6 12c-1 8 9 14 9 27C19-11 9-6-1-6s-19-6-19-16z"/>
  <path class="r-cool" d="M-17-22c5 10 17 12 27 4-3-9-16-13-27-4z"/>
  <path class="r-amber" d="M15-66l13 4-12 4z"/>
  <circle class="r-ink" cx="9.5" cy="-65" r="1.9"/>
  <path class="r-red" d="M-3-49c4 3 9 3 13 1l1 5c-5 3-10 3-14 1z"/><path class="r-red" d="M-3-46l-8 9 6 1 5-7z"/>`;
const ghost = `
  <path class="r-white" d="M-19 0v-42c0-13 8-23 19-23s19 10 19 23V0l-6-5-6 5-7-5-6 5-7-5z"/>
  <ellipse class="r-ink" cx="-7" cy="-44" rx="3" ry="4.6"/><ellipse class="r-ink" cx="7" cy="-44" rx="3" ry="4.6"/>
  <ellipse class="r-pink" cx="-12" cy="-36" rx="3" ry="1.7"/><ellipse class="r-pink" cx="12" cy="-36" rx="3" ry="1.7"/>
  <ellipse class="r-ink" cx="0" cy="-34" rx="2.6" ry="3.4"/>`;

const owl = `
  <path class="r-amber" d="M-11 0l3-7h4l1 7zM11 0L8-7H4L3 0z"/>
  <path class="r-dark" d="M-17-9c-4-24-2-49 17-51 19 2 21 27 17 51C12 0-12 0-17-9z"/>
  <path class="r-dark" d="M-16-46l-2-19 13 7zM16-46l2-19-13 7z"/>
  <path class="r-cream" d="M-10-7c-3-14 0-25 10-25S13-21 10-7C5-2-5-2-10-7z"/>
  <path class="r-line" d="M-5-23l2 3 2-3M1-23l2 3 2-3M-7-15l2 3 2-3M-1-15l2 3 2-3M5-15l2 3 1-2"/>
  <circle class="r-white" cx="-7.5" cy="-45" r="8"/><circle class="r-white" cx="7.5" cy="-45" r="8"/>
  <circle class="r-ink" cx="-6.5" cy="-45" r="3.6"/><circle class="r-ink" cx="6.5" cy="-45" r="3.6"/>
  <path class="r-amber" d="M-3.5-40h7L0-33z"/>`;
const hedgehog = `
  <path class="r-dark" d="M-20 0l-4-10 3-3-5-9 5-2-4-10 6-1-1-10 7 2 2-10 6 5 5-9 5 9 6-5 2 10 7-2-1 10 6 1-4 10 5 2-5 9 3 3-4 10z"/>
  <ellipse class="r-cream" cx="0" cy="-20" rx="14" ry="19"/>
  <circle class="r-ink" cx="-5.5" cy="-28" r="2.2"/><circle class="r-ink" cx="5.5" cy="-28" r="2.2"/>
  <ellipse class="r-pink" cx="-9" cy="-22" rx="2.8" ry="1.7"/><ellipse class="r-pink" cx="9" cy="-22" rx="2.8" ry="1.7"/>
  <circle class="r-ink" cx="0" cy="-23" r="3"/>
  <circle class="r-red" cx="0" cy="-8" r="7"/><path class="r-line" d="M0-14c0-2 1-3 3-3"/>`;
const robot = `
  <path class="r-line" d="M0-55v-7M-13-23c-6 1-8 5-8 10M13-23c6-1 8-5 8-10"/><circle class="r-red" cx="0" cy="-63" r="3"/>
  <rect class="r-ink" x="-10" y="-7" width="7" height="7" rx="2"/><rect class="r-ink" x="3" y="-7" width="7" height="7" rx="2"/>
  <rect class="r-cool" x="-13" y="-30" width="26" height="25" rx="6"/>
  <rect class="r-cool" x="-16" y="-56" width="32" height="24" rx="8"/>
  <rect class="r-ink" x="-11" y="-51" width="22" height="13" rx="6.5"/>
  <circle class="r-amber" cx="-4.5" cy="-44.5" r="2.7"/><circle class="r-amber" cx="4.5" cy="-44.5" r="2.7"/>
  <path class="r-red" d="M0-13c-9-6-5-12 0-8 5-4 9 2 0 8z"/>`;

export const RESIDENTS = { cat, goose, ghost, owl, hedgehog, robot };
