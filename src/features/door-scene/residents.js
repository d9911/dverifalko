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

export const RESIDENTS = [cat, goose, ghost];
