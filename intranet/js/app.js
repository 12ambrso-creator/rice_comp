/* ===================================================================
   RCI Intranet – App Logic
   =================================================================== */

/* ----- Alert Banner ----- */
document.querySelectorAll('.alert-dismiss').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.closest('.alert-banner, .alert-type-picker')?.remove();
  });
});

/* ----- Alert Takeover Modal ----- */
const overlay = document.getElementById('alertOverlay');
if (overlay) {
  document.getElementById('alertModalClose')?.addEventListener('click', () => {
    overlay.classList.add('hidden');
  });
  document.getElementById('alertModalAck')?.addEventListener('click', () => {
    overlay.classList.add('hidden');
  });
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) overlay.classList.add('hidden');
  });
}

/* ----- Alert Type Toggle (Banner vs Takeover demo) ----- */
document.querySelectorAll('.alert-toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.alert-toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const type = btn.dataset.type;
    const banner = document.getElementById('mainAlertBanner');
    if (type === 'banner') {
      if (banner) banner.classList.remove('hidden');
      if (overlay) overlay.classList.add('hidden');
    } else if (type === 'takeover') {
      if (banner) banner.classList.add('hidden');
      if (overlay) overlay.classList.remove('hidden');
    } else {
      if (banner) banner.classList.add('hidden');
      if (overlay) overlay.classList.add('hidden');
    }
  });
});

/* ----- App Launcher (Waffle) ----- */
const waffleBtn = document.getElementById('waffleBtn');
const appLauncher = document.getElementById('appLauncher');
if (waffleBtn && appLauncher) {
  waffleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    appLauncher.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!appLauncher.contains(e.target) && e.target !== waffleBtn) {
      appLauncher.classList.remove('open');
    }
  });
}

/* ----- Mobile Nav (Hamburger) ----- */
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobileNav');
if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    const isOpen = mobileNav.style.display === 'block';
    mobileNav.style.display = isOpen ? 'none' : 'block';
    hamburger.setAttribute('aria-expanded', String(!isOpen));
  });
}

/* ----- News Filter Tabs ----- */
document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const parent = tab.closest('.news-filter');
    parent.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const filter = tab.dataset.filter;
    filterNews(filter);
  });
});

function filterNews(filter) {
  const cards = document.querySelectorAll('.news-card');
  cards.forEach(card => {
    const cat = card.dataset.category || 'all';
    card.style.display = (filter === 'all' || cat === filter) ? 'block' : 'none';
  });
  // Show/hide empty state
  const grid = document.querySelector('.news-grid');
  if (grid) {
    const visible = grid.querySelectorAll('.news-card:not([style*="none"])');
    let empty = grid.querySelector('.news-empty');
    if (visible.length === 0) {
      if (!empty) {
        empty = document.createElement('p');
        empty.className = 'news-empty text-muted';
        empty.textContent = 'No items in this category.';
        empty.style.cssText = 'grid-column:1/-1;padding:24px;text-align:center;';
        grid.appendChild(empty);
      }
    } else {
      empty?.remove();
    }
  }
}

/* ----- Kudos Sidebar Form Submit ----- */
const kudosSidebarSubmit = document.getElementById('kudosSidebarSubmit');
const kudosSidebarWho = document.getElementById('kudosSidebarWho');
const kudosSidebarWhat = document.getElementById('kudosSidebarWhat');
const kudosSidebarSuccess = document.getElementById('kudosSidebarSuccess');

if (kudosSidebarSubmit) {
  kudosSidebarSubmit.addEventListener('click', () => {
    const who = kudosSidebarWho?.value.trim();
    const what = kudosSidebarWhat?.value.trim();
    if (!who || !what) return;

    // Inject new feed item at top of kudos feed
    const feed = document.getElementById('kudosFeed');
    if (feed) {
      const initials = who.split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);
      const item = document.createElement('div');
      item.className = 'kudos-feed-item';
      item.innerHTML = `
        <div class="kfi-icon kfi-kudos">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26 12,2"/></svg>
        </div>
        <div class="kfi-body">
          <div class="kfi-header">
            <div class="kfi-avatars">
              <div class="kfi-avatar" style="background:#0078d4;">S</div>
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="color:var(--text-muted);flex-shrink:0;"><polyline points="9,18 15,12 9,6"/></svg>
              <div class="kfi-avatar" style="background:#107c10;">${escapeHtml(initials)}</div>
            </div>
            <span class="kfi-badge kfi-badge-kudos">Kudos</span>
            <span class="kfi-date">Just now</span>
          </div>
          <div class="kfi-from">Sonia <span class="kfi-arrow">recognized</span> ${escapeHtml(who)}</div>
          <div class="kfi-message">"${escapeHtml(what)}"</div>
        </div>
      `;
      feed.insertBefore(item, feed.firstChild);
    }

    // Reset form and show success
    kudosSidebarWho.value = '';
    kudosSidebarWhat.value = '';
    if (kudosSidebarSuccess) {
      kudosSidebarSuccess.style.display = 'inline';
      setTimeout(() => { kudosSidebarSuccess.style.display = 'none'; }, 4000);
    }
  });
}

function escapeHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ----- Calendar ----- */
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];

const MOCK_EVENTS = {
  '2026-04-21': [
    { time: '9:00 AM', title: 'Team Standup', color: '#0078d4' },
    { time: '2:00 PM', title: 'Project Review', color: '#107c10' }
  ],
  '2026-04-22': [
    { time: '10:00 AM', title: 'All Hands Meeting', color: '#d83b01' }
  ],
  '2026-04-24': [
    { time: '1:00 PM', title: 'Safety Training', color: '#8764b8' }
  ],
  '2026-04-28': [
    { time: '3:00 PM', title: 'Blueprint 2030 Review', color: '#038387' }
  ],
};

let calYear = 2026, calMonth = 3; // April (0-indexed)

function renderCalendar() {
  const calGrid = document.getElementById('calGrid');
  const calTitle = document.getElementById('calMonth');
  const calEvents = document.getElementById('calEvents');
  if (!calGrid) return;

  calTitle.textContent = `${MONTHS[calMonth]} ${calYear}`;

  const today = new Date(2026, 3, 21); // Mock today
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const daysInPrev = new Date(calYear, calMonth, 0).getDate();

  // Headers
  let html = DAYS.map(d => `<div class="cal-day-header">${d}</div>`).join('');

  // Leading blanks
  for (let i = 0; i < firstDay; i++) {
    const d = daysInPrev - firstDay + 1 + i;
    html += `<div class="cal-day other-month">${d}</div>`;
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday = (d === today.getDate() && calMonth === today.getMonth() && calYear === today.getFullYear());
    const hasEvent = MOCK_EVENTS[dateStr] ? 'has-event' : '';
    html += `<div class="cal-day ${isToday ? 'today' : ''} ${hasEvent}" data-date="${dateStr}" onclick="showDayEvents('${dateStr}')">${d}</div>`;
  }

  // Trailing blanks
  const totalCells = firstDay + daysInMonth;
  const trailingDays = (7 - (totalCells % 7)) % 7;
  for (let d = 1; d <= trailingDays; d++) {
    html += `<div class="cal-day other-month">${d}</div>`;
  }

  calGrid.innerHTML = html;

  // Show today's events by default
  const todayStr = `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  showDayEvents(todayStr);
}

function showDayEvents(dateStr) {
  const calEvents = document.getElementById('calEvents');
  if (!calEvents) return;
  const events = MOCK_EVENTS[dateStr] || [];
  if (events.length === 0) {
    calEvents.innerHTML = `<p style="font-size:12px;color:var(--text-muted);text-align:center;padding:8px;">No events this day</p>`;
    return;
  }
  calEvents.innerHTML = events.map(ev => `
    <div class="cal-event">
      <span class="cal-event-time">${ev.time}</span>
      <div class="cal-event-bar" style="background:${ev.color}"></div>
      <span class="cal-event-title">${ev.title}</span>
    </div>
  `).join('');
}

document.getElementById('calPrev')?.addEventListener('click', () => {
  calMonth--;
  if (calMonth < 0) { calMonth = 11; calYear--; }
  renderCalendar();
});
document.getElementById('calNext')?.addEventListener('click', () => {
  calMonth++;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  renderCalendar();
});

renderCalendar();

/* ----- Weather ----- */
// Static mock data (would connect to a real weather API in production)
const weatherData = {
  temp: 58,
  condition: 'Partly Cloudy',
  location: 'Kansas City, MO',
  hi: 63,
  lo: 44,
  icon: '⛅',
  forecast: [
    { day: 'Thu', icon: '🌤', hi: 61, lo: 42 },
    { day: 'Fri', icon: '🌧', hi: 55, lo: 40 },
    { day: 'Sat', icon: '⛈', hi: 50, lo: 38 },
    { day: 'Sun', icon: '🌤', hi: 64, lo: 45 },
    { day: 'Mon', icon: '☀️', hi: 70, lo: 50 },
  ]
};
// Weather is rendered in HTML directly as static mock

/* ----- Smooth scroll for anchor links ----- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

/* ----- Department page: Question form ----- */
const qForm = document.getElementById('questionForm');
const qTextarea = document.getElementById('questionText');
if (qForm && qTextarea) {
  qForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!qTextarea.value.trim()) return;
    qTextarea.value = '';
    const msg = document.createElement('p');
    msg.style.cssText = 'font-size:13px;color:var(--success);font-weight:600;';
    msg.textContent = 'Your question has been submitted. We\'ll follow up shortly!';
    qForm.appendChild(msg);
    setTimeout(() => msg.remove(), 4000);
  });
}
