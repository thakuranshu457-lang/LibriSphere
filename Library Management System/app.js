/* =====================================================
   LIBRISPHERE — Library Management System
   app.js — All application logic
   ===================================================== */

'use strict';

/* ── Data Store ── */
const DB = {
  users: [
    { id: 'admin',  password: 'ansuman', name: 'Ansuman Thakur',   email: 'admin@library.com',    role: 'admin',  joined: '2024-01-01', active: true },
    { id: 'user1',  password: 'pass123',  name: 'Jane Smith',   email: 'jane@example.com',     role: 'member', joined: '2024-02-10', active: true },
    { id: 'user2',  password: 'pass123',  name: 'Carlos Rivera',email: 'carlos@example.com',   role: 'member', joined: '2024-03-05', active: true },
    { id: 'user3',  password: 'pass123',  name: 'Aisha Okafor', email: 'aisha@example.com',    role: 'member', joined: '2024-04-18', active: true },
  ],

  books: [
    { id:'b1',  title:'The Midnight Library',         author:'Matt Haig',          genre:'Fiction',        isbn:'9780525559474', year:2020, copies:3, emoji:'📚', color:'#2a3a5e' },
    { id:'b2',  title:'Atomic Habits',                author:'James Clear',         genre:'Self-Help',      isbn:'9780735211292', year:2018, copies:2, emoji:'⚡', color:'#3a2a1e' },
    { id:'b3',  title:'Dune',                         author:'Frank Herbert',       genre:'Sci-Fi',         isbn:'9780441013593', year:1965, copies:4, emoji:'🌌', color:'#2e1a0a' },
    { id:'b4',  title:'The Great Gatsby',             author:'F. Scott Fitzgerald', genre:'Classic',        isbn:'9780743273565', year:1925, copies:2, emoji:'🥂', color:'#1a2e1e' },
    { id:'b5',  title:'Educated',                     author:'Tara Westover',       genre:'Memoir',         isbn:'9780399590504', year:2018, copies:3, emoji:'🎓', color:'#2a1a3e' },
    { id:'b6',  title:'The Alchemist',                author:'Paulo Coelho',        genre:'Fiction',        isbn:'9780062315007', year:1988, copies:5, emoji:'✨', color:'#3e2a1a' },
    { id:'b7',  title:'Sapiens',                      author:'Yuval Noah Harari',   genre:'History',        isbn:'9780062316097', year:2011, copies:2, emoji:'🦴', color:'#1e2e2a' },
    { id:'b8',  title:'Project Hail Mary',            author:'Andy Weir',           genre:'Sci-Fi',         isbn:'9780593135204', year:2021, copies:3, emoji:'🚀', color:'#1a1e3e' },
    { id:'b9',  title:'The Psychology of Money',      author:'Morgan Housel',       genre:'Finance',        isbn:'9780857197689', year:2020, copies:2, emoji:'💰', color:'#1e3a1a' },
    { id:'b10', title:'Normal People',                author:'Sally Rooney',        genre:'Fiction',        isbn:'9781984822178', year:2018, copies:3, emoji:'💬', color:'#3a1a2e' },
    { id:'b11', title:'Thinking, Fast and Slow',      author:'Daniel Kahneman',     genre:'Psychology',     isbn:'9780374533557', year:2011, copies:1, emoji:'🧠', color:'#1e1a3e' },
    { id:'b12', title:'Becoming',                     author:'Michelle Obama',      genre:'Memoir',         isbn:'9781524763138', year:2018, copies:2, emoji:'🌟', color:'#1a3e2a' },
  ],

  borrowings: [
    { id:'br1', bookId:'b1', userId:'user1', borrowDate:'2025-12-01', dueDate:'2025-12-15', returnDate:'2025-12-14', status:'returned' },
    { id:'br2', bookId:'b3', userId:'user2', borrowDate:'2026-01-10', dueDate:'2026-01-24', returnDate:null,         status:'overdue'  },
    { id:'br3', bookId:'b5', userId:'user1', borrowDate:'2026-02-01', dueDate:'2026-02-15', returnDate:'2026-02-13', status:'returned' },
    { id:'br4', bookId:'b7', userId:'user3', borrowDate:'2026-02-20', dueDate:'2026-03-06', returnDate:null,         status:'active'   },
    { id:'br5', bookId:'b2', userId:'user2', borrowDate:'2026-02-25', dueDate:'2026-03-11', returnDate:null,         status:'active'   },
    { id:'br6', bookId:'b9', userId:'user3', borrowDate:'2025-11-01', dueDate:'2025-11-15', returnDate:null,         status:'overdue'  },
  ],

  _nextId: 100,
  newId: () => `x${DB._nextId++}`,
};

/* ── State ── */
let currentUser = null;

/* ── Utility helpers ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const esc = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function addDays(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function daysUntil(dateStr) {
  const diff = new Date(dateStr) - new Date(today());
  return Math.ceil(diff / 86400000);
}

const STORAGE_KEY = 'librisphere_db_v1';

function loadDB() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return;
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data.users)) DB.users = data.users;
    if (Array.isArray(data.books)) DB.books = data.books;
    if (Array.isArray(data.borrowings)) DB.borrowings = data.borrowings;
    if (typeof data._nextId === 'number') DB._nextId = data._nextId;
  } catch (e) {
    console.error('Failed to parse stored DB, using default dataset:', e);
  }
}

function saveDB() {
  const payload = {
    users: DB.users,
    books: DB.books,
    borrowings: DB.borrowings,
    _nextId: DB._nextId,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function persistDB() {
  saveDB();
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function bookAvailable(book) {
  const activeBorrows = DB.borrowings.filter(b => b.bookId === book.id && b.status !== 'returned').length;
  return activeBorrows < book.copies;
}

function bookBorrowedCount(bookId) {
  return DB.borrowings.filter(b => b.bookId === bookId && b.status !== 'returned').length;
}

/* ── Toast notifications ── */
function toast(msg, type = 'info') {
  const icons = { success:'✅', error:'❌', warning:'⚠️', info:'ℹ️' };
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span class="toast-icon" aria-hidden="true">${icons[type]}</span><span class="toast-msg">${esc(msg)}</span>`;
  const container = $('#toast-container');
  container.appendChild(el);
  setTimeout(() => { el.classList.add('out'); el.addEventListener('animationend', () => el.remove()); }, 3200);
}

/* ── Modal ── */
function openModal(html) {
  const overlay = $('#modal-overlay');
  const content = $('#modal-content');
  content.innerHTML = html;
  overlay.removeAttribute('hidden');
  overlay.removeAttribute('aria-hidden');
  // focus first focusable
  const first = overlay.querySelector('input, button, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (first) setTimeout(() => first.focus(), 50);
}

function closeModal() {
  const overlay = $('#modal-overlay');
  overlay.setAttribute('hidden', '');
}

$('#modal-close').addEventListener('click', closeModal);
$('#modal-overlay').addEventListener('click', e => { if (e.target === $('#modal-overlay')) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

/* =====================================================
   AUTH
   ===================================================== */

/* Tab switching */
$$('.auth-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.auth-tab').forEach(t => { t.classList.remove('active'); t.setAttribute('aria-selected','false'); });
    $$('.auth-panel').forEach(p => { p.classList.remove('active'); p.setAttribute('hidden',''); });
    tab.classList.add('active');
    tab.setAttribute('aria-selected','true');
    const panel = $(`#${tab.dataset.tab}-panel`);
    panel.classList.add('active');
    panel.removeAttribute('hidden');
  });
});

/* Password toggle */
$$('.pw-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = $(`#${btn.dataset.target}`);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    btn.querySelector('.eye-icon').style.opacity = show ? '0.5' : '1';
  });
});

/* LOGIN */
$('#login-btn').addEventListener('click', () => {
  const id  = $('#login-id').value.trim();
  const pw  = $('#login-pw').value;
  const err = $('#login-error');

  if (!id || !pw) { showAuthError(err, 'Please fill in all fields.'); return; }

  const user = DB.users.find(u => u.id === id && u.password === pw);
  if (!user) { showAuthError(err, 'Invalid user ID or password.'); return; }
  if (!user.active) { showAuthError(err, 'Your account has been suspended.'); return; }

  err.hidden = true;
  loginUser(user);
});

$('#login-pw').addEventListener('keydown', e => { if (e.key === 'Enter') $('#login-btn').click(); });

/* REGISTER */
$('#register-btn').addEventListener('click', () => {
  const name  = $('#reg-name').value.trim();
  const uid   = $('#reg-id').value.trim();
  const email = $('#reg-email').value.trim();
  const pw    = $('#reg-pw').value;
  const err   = $('#reg-error');
  const suc   = $('#reg-success');

  err.hidden = true; suc.hidden = true;

  if (!name || !uid || !email || !pw) { showAuthError(err, 'Please fill in all fields.'); return; }
  if (pw.length < 6) { showAuthError(err, 'Password must be at least 6 characters.'); return; }
  if (DB.users.find(u => u.id === uid)) { showAuthError(err, 'That User ID is already taken.'); return; }
  if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) { showAuthError(err, 'Please enter a valid email.'); return; }

  const newUser = { id: uid, password: pw, name, email, role: 'member', joined: today(), active: true };
  DB.users.push(newUser);
  persistDB();

  suc.textContent = 'Account created! You can now sign in.';
  suc.hidden = false;
  ['#reg-name','#reg-id','#reg-email','#reg-pw'].forEach(sel => $(sel).value = '');
  setTimeout(() => $('[data-tab="login"]').click(), 1800);
});

function showAuthError(el, msg) {
  el.textContent = msg;
  el.hidden = false;
  el.focus();
}

function loginUser(user) {
  currentUser = user;
  renderApp();
  switchScreen('app');
}

/* =====================================================
   APP SHELL
   ===================================================== */

function switchScreen(name) {
  $$('.screen').forEach(s => { s.classList.remove('active'); s.hidden = true; });
  const target = name === 'auth' ? $('#auth-screen') : $('#app-screen');
  target.classList.add('active');
  target.removeAttribute('hidden');
}

function renderApp() {
  // Sidebar user info
  $('#sidebar-name').textContent = currentUser.name;
  $('#sidebar-role').textContent = currentUser.role === 'admin' ? 'Administrator' : 'Member';
  $('#sidebar-avatar').textContent = currentUser.name[0].toUpperCase();

  // Show/hide admin-only elements
  $$('.admin-only').forEach(el => {
    el.style.display = currentUser.role === 'admin' ? '' : 'none';
  });

  navigateTo('dashboard');
}

/* LOGOUT */
$('#logout-btn').addEventListener('click', () => {
  currentUser = null;
  $$('.nav-item').forEach(n => { n.classList.remove('active'); n.setAttribute('aria-current','false'); });
  switchScreen('auth');
  toast('Signed out successfully', 'info');
});

/* NAVIGATION */
$$('.nav-item').forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.view));
});

function navigateTo(viewId) {
  $$('.nav-item').forEach(n => {
    const active = n.dataset.view === viewId;
    n.classList.toggle('active', active);
    n.setAttribute('aria-current', active ? 'page' : 'false');
  });
  $$('.view').forEach(v => {
    const active = v.id === `view-${viewId}`;
    v.classList.toggle('active', active);
    v.hidden = !active;
  });
  // Close mobile sidebar
  $('#sidebar').classList.remove('open');
  $('#sidebar-overlay').classList.remove('visible');
  $('#sidebar-overlay').hidden = true;

  // Render view
  const renders = { dashboard: renderDashboard, books: renderBooks, borrow: renderBorrow, members: renderMembers, reports: renderReports };
  if (renders[viewId]) renders[viewId]();
}

/* Mobile menu */
$('#menu-toggle').addEventListener('click', () => {
  const open = $('#sidebar').classList.toggle('open');
  $('#sidebar-overlay').classList.toggle('visible', open);
  $('#sidebar-overlay').hidden = !open;
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
});
$('#sidebar-overlay').addEventListener('click', () => {
  $('#sidebar').classList.remove('open');
  $('#sidebar-overlay').classList.remove('visible');
  $('#sidebar-overlay').hidden = true;
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
});

/* =====================================================
   DASHBOARD
   ===================================================== */
function renderDashboard() {
  // Greeting
  $('#dash-greeting').textContent = `${greeting()}, ${currentUser.name.split(' ')[0]}!`;

  // Stats
  const totalBooks = DB.books.reduce((s, b) => s + b.copies, 0);
  const members    = DB.users.filter(u => u.role === 'member').length;
  const borrowed   = DB.borrowings.filter(b => b.status !== 'returned').length;
  const overdue    = DB.borrowings.filter(b => b.status === 'overdue').length;

  animateNumber('#stat-books',   totalBooks);
  animateNumber('#stat-members', members);
  animateNumber('#stat-borrowed',borrowed);
  animateNumber('#stat-overdue', overdue);

  // Activity
  const recentBorrows = [...DB.borrowings]
    .sort((a,b) => new Date(b.borrowDate) - new Date(a.borrowDate))
    .slice(0, 6);

  const actList = $('#activity-list');
  if (!recentBorrows.length) {
    actList.innerHTML = '<li class="activity-empty">No activity yet</li>';
  } else {
    actList.innerHTML = recentBorrows.map(br => {
      const book = DB.books.find(b => b.id === br.bookId);
      const user = DB.users.find(u => u.id === br.userId);
      const action = br.status === 'returned' ? 'returned' : 'borrowed';
      const color  = br.status === 'returned' ? 'var(--green)' : br.status === 'overdue' ? 'var(--red)' : 'var(--accent)';
      return `<li class="activity-item">
        <span class="activity-dot" style="background:${color}" aria-hidden="true"></span>
        <div>
          <div class="activity-text"><strong>${esc(user?.name||br.userId)}</strong> ${action} <strong>${esc(book?.title||br.bookId)}</strong></div>
          <div class="activity-time">${formatDate(br.status==='returned'?br.returnDate:br.borrowDate)}</div>
        </div>
      </li>`;
    }).join('');
  }

  // Overdue
  const overdueItems = DB.borrowings.filter(b => b.status === 'overdue');
  const odList = $('#overdue-list');
  if (!overdueItems.length) {
    odList.innerHTML = '<li class="activity-empty">No overdue books 🎉</li>';
  } else {
    odList.innerHTML = overdueItems.map(br => {
      const book = DB.books.find(b => b.id === br.bookId);
      const user = DB.users.find(u => u.id === br.userId);
      const days = Math.abs(daysUntil(br.dueDate));
      return `<li class="overdue-item">
        <div>
          <div class="overdue-book">${esc(book?.title||br.bookId)}</div>
          <div class="overdue-member">${esc(user?.name||br.userId)}</div>
        </div>
        <div class="overdue-days" aria-label="${days} days overdue">${days}d overdue</div>
      </li>`;
    }).join('');
  }
}

function animateNumber(sel, target) {
  const el = $(sel);
  let current = 0;
  const step = Math.max(1, Math.floor(target / 30));
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 30);
}

/* =====================================================
   BOOKS
   ===================================================== */
let bookFilter = { search: '', genre: '', status: '' };

function renderBooks() {
  populateGenreFilter();
  renderBooksGrid();

  $('#book-search').oninput = e => { bookFilter.search = e.target.value.toLowerCase(); renderBooksGrid(); };
  $('#book-genre-filter').onchange = e => { bookFilter.genre = e.target.value; renderBooksGrid(); };
  $('#book-status-filter').onchange = e => { bookFilter.status = e.target.value; renderBooksGrid(); };

  const addBtn = $('#add-book-btn');
  if (addBtn) addBtn.onclick = () => openBookForm();
}

function populateGenreFilter() {
  const genres = [...new Set(DB.books.map(b => b.genre))].sort();
  const sel = $('#book-genre-filter');
  const cur = sel.value;
  sel.innerHTML = '<option value="">All Genres</option>' + genres.map(g => `<option value="${esc(g)}" ${g===cur?'selected':''}>${esc(g)}</option>`).join('');
}

function renderBooksGrid() {
  const grid = $('#books-grid');
  let books = DB.books;

  if (bookFilter.search) books = books.filter(b =>
    b.title.toLowerCase().includes(bookFilter.search) ||
    b.author.toLowerCase().includes(bookFilter.search) ||
    b.isbn.includes(bookFilter.search)
  );
  if (bookFilter.genre) books = books.filter(b => b.genre === bookFilter.genre);
  if (bookFilter.status) {
    books = books.filter(b => {
      const avail = bookAvailable(b);
      return bookFilter.status === 'available' ? avail : !avail;
    });
  }

  if (!books.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
      <p>No books match your search.</p>
    </div>`;
    return;
  }

  grid.innerHTML = books.map(book => {
    const avail = bookAvailable(book);
    const statusClass = avail ? 'badge-available' : 'badge-borrowed';
    const statusText  = avail ? 'Available' : 'Borrowed';
    return `<article class="book-card" role="listitem" tabindex="0" data-id="${book.id}" aria-label="${esc(book.title)} by ${esc(book.author)}, ${statusText}">
      <div class="book-cover" style="background:${book.color}20">
        <div class="book-spine" style="background:${book.color}"></div>
        <div class="book-cover-inner" aria-hidden="true">${book.emoji}</div>
      </div>
      <div class="book-meta">
        <div class="book-title">${esc(book.title)}</div>
        <div class="book-author">${esc(book.author)}</div>
        <div class="book-tags">
          <span class="badge badge-genre">${esc(book.genre)}</span>
          <span class="badge ${statusClass}">${statusText}</span>
        </div>
      </div>
    </article>`;
  }).join('');

  // Click handlers
  $$('.book-card', grid).forEach(card => {
    card.addEventListener('click', () => openBookDetail(card.dataset.id));
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openBookDetail(card.dataset.id); } });
  });
}

function openBookDetail(bookId) {
  const book = DB.books.find(b => b.id === bookId);
  if (!book) return;
  const avail = bookAvailable(book);
  const borrowed = bookBorrowedCount(bookId);
  const history = DB.borrowings.filter(b => b.bookId === bookId).slice(-3).reverse();

  const canBorrow = currentUser.role === 'admin' || avail;
  const isAdmin   = currentUser.role === 'admin';

  openModal(`
    <h2 class="modal-title" id="modal-book-title">${esc(book.title)}</h2>
    <p class="modal-sub">Book Details</p>
    <div class="book-detail">
      <div class="book-detail-cover" style="background:${book.color}30; font-size:40px">${book.emoji}</div>
      <div class="book-detail-info">
        <div class="book-detail-author">${esc(book.author)}</div>
        <div class="detail-row"><span class="detail-key">Genre</span><span class="detail-val">${esc(book.genre)}</span></div>
        <div class="detail-row"><span class="detail-key">Year</span><span class="detail-val">${esc(book.year)}</span></div>
        <div class="detail-row"><span class="detail-key">ISBN</span><span class="detail-val" style="font-family:var(--font-mono);font-size:12px">${esc(book.isbn)}</span></div>
        <div class="detail-row"><span class="detail-key">Copies</span><span class="detail-val">${borrowed} borrowed / ${book.copies} total</span></div>
        <div class="detail-row"><span class="detail-key">Status</span>
          <span class="badge ${avail?'badge-available':'badge-borrowed'}" style="margin-left:0">${avail?'Available':'All Borrowed'}</span>
        </div>
      </div>
    </div>
    ${history.length ? `<div style="margin-bottom:16px">
      <div class="card-title">Recent Borrowing History</div>
      ${history.map(h => {
        const u = DB.users.find(x => x.id === h.userId);
        return `<div style="font-size:12px;color:var(--text-secondary);margin-bottom:4px">
          ${esc(u?.name||h.userId)} — ${formatDate(h.borrowDate)} ${h.returnDate?'→ '+formatDate(h.returnDate):'(active)'}
        </div>`;
      }).join('')}
    </div>` : ''}
    <div class="modal-actions">
      ${isAdmin ? `<button class="btn btn-danger btn-sm" id="del-book-btn">Delete</button>
      <button class="btn btn-secondary btn-sm" id="edit-book-btn">Edit</button>` : ''}
      ${canBorrow && avail ? `<button class="btn btn-primary" id="borrow-book-btn">Borrow Book</button>` : ''}
      ${!avail ? `<span style="font-size:12px;color:var(--text-muted);align-self:center">No copies available</span>` : ''}
    </div>
  `);

  const borrowBtn = $('#borrow-book-btn');
  if (borrowBtn) borrowBtn.onclick = () => { closeModal(); openBorrowForm(bookId); };

  const editBtn = $('#edit-book-btn');
  if (editBtn) editBtn.onclick = () => { closeModal(); openBookForm(bookId); };

  const delBtn = $('#del-book-btn');
  if (delBtn) delBtn.onclick = () => {
    if (confirm(`Delete "${book.title}"? This cannot be undone.`)) {
      DB.books = DB.books.filter(b => b.id !== bookId);
      persistDB();
      closeModal(); renderBooksGrid();
      toast(`"${book.title}" deleted`, 'success');
    }
  };
}

function openBookForm(bookId = null) {
  const book = bookId ? DB.books.find(b => b.id === bookId) : null;
  const title = book ? 'Edit Book' : 'Add New Book';
  const genres = ['Fiction','Non-Fiction','Sci-Fi','Fantasy','Mystery','Thriller','Romance','Biography','Memoir','Self-Help','History','Science','Psychology','Finance','Classic','Other'];

  openModal(`
    <h2 class="modal-title">${esc(title)}</h2>
    <p class="modal-sub">${book ? 'Update book details' : 'Add a book to the catalogue'}</p>
    <div class="field-row">
      <div class="field-group">
        <label class="field-label" for="bk-title">Title *</label>
        <input class="field-input" id="bk-title" type="text" value="${esc(book?.title||'')}" required />
      </div>
      <div class="field-group">
        <label class="field-label" for="bk-author">Author *</label>
        <input class="field-input" id="bk-author" type="text" value="${esc(book?.author||'')}" required />
      </div>
    </div>
    <div class="field-row">
      <div class="field-group">
        <label class="field-label" for="bk-genre">Genre *</label>
        <select class="field-input filter-select" id="bk-genre" style="padding:10px 14px" required>
          ${genres.map(g => `<option value="${g}" ${book?.genre===g?'selected':''}>${g}</option>`).join('')}
        </select>
      </div>
      <div class="field-group">
        <label class="field-label" for="bk-year">Year *</label>
        <input class="field-input" id="bk-year" type="number" min="1000" max="2099" value="${esc(book?.year||new Date().getFullYear())}" required />
      </div>
    </div>
    <div class="field-row">
      <div class="field-group">
        <label class="field-label" for="bk-isbn">ISBN</label>
        <input class="field-input" id="bk-isbn" type="text" value="${esc(book?.isbn||'')}" />
      </div>
      <div class="field-group">
        <label class="field-label" for="bk-copies">Copies *</label>
        <input class="field-input" id="bk-copies" type="number" min="1" max="99" value="${esc(book?.copies||1)}" required />
      </div>
    </div>
    <div class="field-group">
      <label class="field-label" for="bk-emoji">Cover Emoji</label>
      <input class="field-input" id="bk-emoji" type="text" value="${esc(book?.emoji||'📖')}" maxlength="2" />
    </div>
    <div class="modal-actions">
      <button class="btn btn-secondary" id="cancel-book-form">Cancel</button>
      <button class="btn btn-primary" id="save-book-btn">${book ? 'Save Changes' : 'Add Book'}</button>
    </div>
  `);

  $('#cancel-book-form').onclick = closeModal;
  $('#save-book-btn').onclick = () => {
    const t = $('#bk-title').value.trim();
    const a = $('#bk-author').value.trim();
    if (!t || !a) { toast('Title and Author are required', 'error'); return; }

    const colors = ['#2a3a5e','#3a2a1e','#2e1a0a','#1a2e1e','#2a1a3e','#3e2a1a','#1e2e2a','#1a1e3e','#1e3a1a','#3a1a2e'];
    if (book) {
      Object.assign(book, { title:t, author:a, genre:$('#bk-genre').value, year:+$('#bk-year').value, isbn:$('#bk-isbn').value.trim(), copies:+$('#bk-copies').value, emoji:$('#bk-emoji').value.trim()||'📖' });
      toast(`"${t}" updated`, 'success');
    } else {
      DB.books.push({ id: DB.newId(), title:t, author:a, genre:$('#bk-genre').value, year:+$('#bk-year').value, isbn:$('#bk-isbn').value.trim(), copies:+$('#bk-copies').value, emoji:$('#bk-emoji').value.trim()||'📖', color: colors[Math.floor(Math.random()*colors.length)] });
      toast(`"${t}" added to catalogue`, 'success');
    }
    persistDB();
    closeModal(); renderBooksGrid();
  };
}

/* =====================================================
   BORROWINGS
   ===================================================== */
let borrowFilter = { search: '', status: '' };

function renderBorrow() {
  renderBorrowTable();

  $('#borrow-search').oninput = e => { borrowFilter.search = e.target.value.toLowerCase(); renderBorrowTable(); };
  $('#borrow-status-filter').onchange = e => { borrowFilter.status = e.target.value; renderBorrowTable(); };

  const nb = $('#new-borrow-btn');
  if (nb) nb.onclick = () => openBorrowForm();
}

function renderBorrowTable() {
  let borrows = currentUser.role === 'admin'
    ? DB.borrowings
    : DB.borrowings.filter(b => b.userId === currentUser.id);

  // Sync overdue status
  borrows.forEach(b => {
    if (b.status === 'active' && b.dueDate < today()) b.status = 'overdue';
  });

  if (borrowFilter.status) borrows = borrows.filter(b => b.status === borrowFilter.status);
  if (borrowFilter.search) {
    const q = borrowFilter.search;
    borrows = borrows.filter(b => {
      const book = DB.books.find(x => x.id === b.bookId);
      const user = DB.users.find(x => x.id === b.userId);
      return (book?.title||'').toLowerCase().includes(q) || (user?.name||'').toLowerCase().includes(q);
    });
  }

  const tbody = $('#borrow-tbody');
  if (!borrows.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:32px">No borrowing records found</td></tr>`;
    return;
  }

  tbody.innerHTML = borrows.map(br => {
    const book  = DB.books.find(b => b.id === br.bookId);
    const user  = DB.users.find(u => u.id === br.userId);
    const days  = daysUntil(br.dueDate);
    const badges = { active:'badge-available', returned:'', overdue:'badge-overdue' };
    const statusLabel = br.status === 'active' ? `Active (${days}d left)` : br.status === 'overdue' ? `Overdue (${Math.abs(days)}d)` : 'Returned';

    return `<tr>
      <td><div class="td-main">${esc(book?.emoji||'')} ${esc(book?.title||br.bookId)}</div>
          <div class="td-sub">${esc(book?.author||'')}</div></td>
      <td><div class="td-main">${esc(user?.name||br.userId)}</div>
          <div class="td-sub">${esc(br.userId)}</div></td>
      <td>${formatDate(br.borrowDate)}</td>
      <td>${formatDate(br.dueDate)}</td>
      <td><span class="badge ${badges[br.status]||'badge-genre'}">${statusLabel}</span></td>
      <td class="td-actions">
        ${br.status !== 'returned' && currentUser.role === 'admin' ? `<button class="btn btn-secondary btn-sm" onclick="returnBook('${br.id}')">Return</button>` : ''}
        ${br.status !== 'returned' && currentUser.role === 'admin' ? `<button class="btn btn-danger btn-sm" onclick="deleteBorrow('${br.id}')">Delete</button>` : ''}
        ${br.status === 'returned' ? '<span style="color:var(--text-muted);font-size:12px">—</span>' : ''}
      </td>
    </tr>`;
  }).join('');
}

function returnBook(borrowId) {
  const br = DB.borrowings.find(b => b.id === borrowId);
  if (!br) return;
  br.status = 'returned';
  br.returnDate = today();
  persistDB();
  toast('Book marked as returned', 'success');
  renderBorrowTable();
  updateDashboardStats();
}

function deleteBorrow(borrowId) {
  if (!confirm('Delete this borrowing record?')) return;
  DB.borrowings = DB.borrowings.filter(b => b.id !== borrowId);
  persistDB();
  toast('Record deleted', 'success');
  renderBorrowTable();
}

function openBorrowForm(preselectedBookId = null) {
  const availableBooks = DB.books.filter(b => bookAvailable(b));
  const members = DB.users.filter(u => u.role === 'member');

  openModal(`
    <h2 class="modal-title">New Borrowing</h2>
    <p class="modal-sub">Issue a book to a member</p>
    <div class="field-group">
      <label class="field-label" for="bw-book">Book *</label>
      <select class="field-input filter-select" id="bw-book" style="padding:10px 14px" required>
        <option value="">— Select a book —</option>
        ${availableBooks.map(b => `<option value="${b.id}" ${b.id===preselectedBookId?'selected':''}>${esc(b.title)} by ${esc(b.author)}</option>`).join('')}
      </select>
    </div>
    <div class="field-group">
      <label class="field-label" for="bw-member">Member *</label>
      <select class="field-input filter-select" id="bw-member" style="padding:10px 14px" required>
        <option value="">— Select a member —</option>
        ${members.map(u => `<option value="${u.id}" ${currentUser.role!=='admin'&&u.id===currentUser.id?'selected':''}>${esc(u.name)} (${esc(u.id)})</option>`).join('')}
      </select>
    </div>
    <div class="field-row">
      <div class="field-group">
        <label class="field-label" for="bw-date">Borrow Date *</label>
        <input class="field-input" id="bw-date" type="date" value="${today()}" required />
      </div>
      <div class="field-group">
        <label class="field-label" for="bw-due">Due Date *</label>
        <input class="field-input" id="bw-due" type="date" value="${addDays(today(),14)}" required />
      </div>
    </div>
    <div class="modal-actions">
      <button class="btn btn-secondary" id="cancel-borrow">Cancel</button>
      <button class="btn btn-primary" id="confirm-borrow">Issue Book</button>
    </div>
  `);

  $('#cancel-borrow').onclick = closeModal;
  $('#confirm-borrow').onclick = () => {
    const bookId  = $('#bw-book').value;
    const userId  = $('#bw-member').value;
    const date    = $('#bw-date').value;
    const due     = $('#bw-due').value;
    if (!bookId || !userId || !date || !due) { toast('Please fill all fields', 'error'); return; }
    if (due <= date) { toast('Due date must be after borrow date', 'error'); return; }

    DB.borrowings.push({ id: DB.newId(), bookId, userId, borrowDate: date, dueDate: due, returnDate: null, status: 'active' });
    persistDB();
    closeModal();
    toast('Book issued successfully', 'success');
    renderBorrowTable();
  };
}

function updateDashboardStats() {
  if ($('#view-dashboard').classList.contains('active')) renderDashboard();
}

/* =====================================================
   MEMBERS
   ===================================================== */
let memberSearch = '';

function renderMembers() {
  renderMembersTable();
  $('#member-search').oninput = e => { memberSearch = e.target.value.toLowerCase(); renderMembersTable(); };
}

function renderMembersTable() {
  let members = DB.users.filter(u => u.role === 'member');
  if (memberSearch) members = members.filter(u =>
    u.name.toLowerCase().includes(memberSearch) ||
    u.id.toLowerCase().includes(memberSearch) ||
    u.email.toLowerCase().includes(memberSearch)
  );

  const tbody = $('#members-tbody');
  if (!members.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:32px">No members found</td></tr>`;
    return;
  }

  tbody.innerHTML = members.map(u => {
    const count = DB.borrowings.filter(b => b.userId === u.id && b.status !== 'returned').length;
    return `<tr>
      <td><div class="member-cell">
        <div class="member-av" aria-hidden="true">${u.name[0]}</div>
        <div class="td-main">${esc(u.name)}</div>
      </div></td>
      <td><code style="font-family:var(--font-mono);font-size:12px">${esc(u.id)}</code></td>
      <td>${esc(u.email)}</td>
      <td>${formatDate(u.joined)}</td>
      <td>${count}</td>
      <td><span class="badge ${u.active?'badge-available':'badge-overdue'}">${u.active?'Active':'Suspended'}</span></td>
      <td class="td-actions">
        <button class="btn btn-secondary btn-sm" onclick="toggleMemberStatus('${u.id}')">${u.active?'Suspend':'Activate'}</button>
      </td>
    </tr>`;
  }).join('');
}

function toggleMemberStatus(userId) {
  const user = DB.users.find(u => u.id === userId);
  if (!user) return;
  user.active = !user.active;
  persistDB();
  toast(`${user.name} ${user.active?'activated':'suspended'}`, 'success');
  renderMembersTable();
}

/* =====================================================
   REPORTS
   ===================================================== */
function renderReports() {
  // Genre distribution
  const genreCounts = {};
  DB.books.forEach(b => { genreCounts[b.genre] = (genreCounts[b.genre]||0) + b.copies; });
  const sortedGenres = Object.entries(genreCounts).sort((a,b) => b[1]-a[1]);
  const maxGenre = sortedGenres[0]?.[1] || 1;

  $('#genre-chart').innerHTML = sortedGenres.slice(0,6).map(([genre, count]) => `
    <li class="genre-row">
      <div class="genre-label"><span class="genre-name">${esc(genre)}</span><span class="genre-count">${count}</span></div>
      <div class="genre-bar-wrap"><div class="genre-bar" style="width:${(count/maxGenre*100).toFixed(1)}%" role="progressbar" aria-valuenow="${count}" aria-valuemax="${maxGenre}" aria-label="${genre}: ${count} copies"></div></div>
    </li>
  `).join('');

  // Top borrowed books
  const bookCounts = {};
  DB.borrowings.forEach(b => { bookCounts[b.bookId] = (bookCounts[b.bookId]||0) + 1; });
  const topBooks = Object.entries(bookCounts).sort((a,b) => b[1]-a[1]).slice(0,5);
  $('#top-books').innerHTML = topBooks.map(([id, count]) => {
    const book = DB.books.find(b => b.id === id);
    return `<li class="top-item"><span class="top-title">${esc(book?.title||id)}</span><span class="top-count">${count}</span></li>`;
  }).join('') || '<li style="color:var(--text-muted);font-size:13px">No data yet</li>';

  // Top members
  const memberCounts = {};
  DB.borrowings.forEach(b => { memberCounts[b.userId] = (memberCounts[b.userId]||0) + 1; });
  const topMembers = Object.entries(memberCounts).sort((a,b) => b[1]-a[1]).slice(0,5);
  $('#top-members').innerHTML = topMembers.map(([id, count]) => {
    const user = DB.users.find(u => u.id === id);
    return `<li class="top-item"><span class="top-title">${esc(user?.name||id)}</span><span class="top-count">${count}</span></li>`;
  }).join('') || '<li style="color:var(--text-muted);font-size:13px">No data yet</li>';

  // Monthly bar chart (last 6 months)
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({ label: d.toLocaleString('default',{month:'short'}), key: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}` });
  }
  const monthlyCounts = {};
  DB.borrowings.forEach(b => {
    const key = b.borrowDate.slice(0,7);
    monthlyCounts[key] = (monthlyCounts[key]||0) + 1;
  });
  const maxMonth = Math.max(...months.map(m => monthlyCounts[m.key]||0), 1);

  $('#monthly-chart').innerHTML = months.map(m => {
    const count = monthlyCounts[m.key] || 0;
    const pct   = (count/maxMonth*100).toFixed(1);
    return `<div class="bar-col">
      <div class="bar-val">${count||''}</div>
      <div class="bar-fill" style="height:${pct}%" role="img" aria-label="${m.label}: ${count} borrowings"></div>
      <div class="bar-label">${m.label}</div>
    </div>`;
  }).join('');
}

/* Export CSV */
$('#export-btn')?.addEventListener('click', () => {
  const rows = [['Book','Author','Member','Borrow Date','Due Date','Return Date','Status']];
  DB.borrowings.forEach(b => {
    const book = DB.books.find(x => x.id === b.bookId);
    const user = DB.users.find(x => x.id === b.userId);
    rows.push([book?.title||b.bookId, book?.author||'', user?.name||b.userId, b.borrowDate, b.dueDate, b.returnDate||'', b.status]);
  });
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], {type:'text/csv'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'librarium-report.csv';
  a.click();
  toast('Report exported as CSV', 'success');
});

/* Expose to HTML onclick */
window.returnBook      = returnBook;
window.deleteBorrow    = deleteBorrow;
window.toggleMemberStatus = toggleMemberStatus;

/* ── Init ── */
loadDB();
switchScreen('auth');
