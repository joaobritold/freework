import {
  store,
  SPECIALTIES,
  DISTRICTS,
  formatCurrency,
  formatDatePT,
  getDateRange,
  estimateTravelInfo
} from './store.js';
import {
  downloadICSFile,
  parseICSEvents,
  buildGoogleCalendarQuickLink,
  buildOutlookQuickLink,
  exportCSV
} from './calendarSync.js';

// Ícones SVG de linha fina (zero emojis)
const ICON = {
  overview: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  jobs: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  ledger: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  star: `<svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  starOutline: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  print: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  chevL: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`,
  chevR: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
  close: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  logout: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  eye: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`
};

const savedTheme = localStorage.getItem('freework_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);

function createDefaultJobFilters() {
  return {
    query: '',
    specialty: '',
    district: '',
    regime: '',
    startDate: '',
    endDate: '',
    minRating: 0,
    sortBy: 'date_asc',
    status: 'open',
    mySpecsOnly: false,
    availableOnly: false
  };
}

function createDefaultCompanyJobFilters() {
  return {
    query: '',
    specialty: '',
    regime: '',
    slotState: 'all'
  };
}

const ui = {
  tab: localStorage.getItem('freework_tab') || 'calendar',
  theme: savedTheme,
  calYear: new Date().getFullYear(),
  calMonth: new Date().getMonth(),
  selectedBookingId: localStorage.getItem('freework_booking_id') || null,
  highlightBookingId: null,
  chatTab: 'active', // 'active' | 'closed'
  jobCategory: 'all', // 'all' | 'near_jobs' | 'near_companies' | 'recent_companies' | 'my_top_work'
  reportFilters: {
    year: 'all',
    month: 'all',
    entity: 'all',
    workType: 'all',
    billingStatus: 'all'
  },
  authMode: 'login', // 'login' | 'signup' | 'reset'
  authError: '',
  authMessage: '',
  authBusy: false,
  searchFilters: {
    specialty: '',
    district: '',
    minRating: 0,
    favoritesOnly: false,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10)
  },
  jobFilters: createDefaultJobFilters(),
  companyJobFilters: createDefaultCompanyJobFilters()
};

function normText(str) {
  return String(str ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

function openModal(title, bodyHtml) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `
    <div class="modal-box">
      <div class="modal-top">
        <h2>${esc(title)}</h2>
        <button class="btn btn-outline btn-xs" id="modal-close-x" aria-label="Fechar">${ICON.close}</button>
      </div>
      <div class="modal-content">${bodyHtml}</div>
    </div>`;
  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');
  document.getElementById('modal-close-x').onclick = closeModal;
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

function renderScore(avg, count) {
  if (avg === null || avg === undefined) {
    return `<span class="mono" style="color:var(--ink-muted);font-size:11.5px">S/ AVAL.</span>`;
  }
  return `<span class="score-badge">${ICON.star} ${avg.toFixed(1)}${count !== undefined ? `<span style="color:var(--ink-muted);font-weight:400">(${count})</span>` : ''}</span>`;
}

function renderStatusTag(status) {
  if (status === 'confirmed') return `<span class="status-tag"><span class="dot dot-confirmed"></span>Confirmado</span>`;
  if (status === 'completed_event') return `<span class="status-tag"><span class="dot dot-free"></span>Evento concluído</span>`;
  if (status === 'negotiating') return `<span class="status-tag"><span class="dot dot-option"></span>Em negociação</span>`;
  return `<span class="status-tag"><span class="dot dot-danger"></span>Recusado</span>`;
}

function getNavItems(user) {
  const myBookings = store.state.bookings.filter(
    (b) => b.technicianId === user.id || b.companyId === user.id
  );
  const activeNegs = myBookings.filter((b) => b.status === 'negotiating').length;
  const openAlerts = store.state.backofficeAlerts.filter((a) => a.status !== 'resolved').length;
  const pendingVerify = store.state.users.filter((u) => !u.verified && u.role !== 'admin').length;

  if (user.role === 'admin') {
    return [
      { id: 'backoffice', label: 'Moderação & Contas', icon: ICON.shield, badge: openAlerts + pendingVerify, alert: openAlerts > 0 },
      { id: 'jobs', label: 'Escalas na Rede', icon: ICON.jobs },
      { id: 'reports', label: 'Registo de Emails', icon: ICON.ledger }
    ];
  }

  return [
    { id: 'calendar', label: 'Agenda & Próximos', icon: ICON.calendar },
    { id: 'dashboard', label: 'Folha de Serviço', icon: ICON.overview },
    { id: 'jobs', label: user.role === 'company' ? 'Trabalhos & Equipa' : 'Vagas Abertas', icon: ICON.jobs },
    { id: 'chat', label: 'Acordos & Chat', icon: ICON.chat, badge: activeNegs },
    { id: 'reports', label: 'Extrato & Faturação', icon: ICON.ledger },
    { id: 'profile', label: 'Ficha & Definições', icon: ICON.profile }
  ];
}

// ============================================================
// AUTENTICAÇÃO (LOGIN / REGISTO / RECUPERAÇÃO)
// ============================================================
function renderAuthScreen() {
  const isSignup = ui.authMode === 'signup';
  const isReset = ui.authMode === 'reset';
  const rememberedEmail = localStorage.getItem('freework_remember_email') || '';
  const rememberChecked = Boolean(rememberedEmail);

  return `
    <div class="auth-shell">
      <div class="auth-card">
        <div class="auth-head">
          <div class="brand-lockup">
            <span class="brand-mark">F</span>
            <span class="brand-name">Freework</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="brand-tag">PT·AV</span>
            <button class="btn btn-outline btn-xs" id="btn-theme" title="Alternar tema claro/escuro">
              ${ui.theme === 'dark' ? ICON.sun : ICON.moon}
            </button>
          </div>
        </div>

        <div class="auth-body">
          <div style="margin-bottom:16px">
            <h1 style="font-size:16px;font-weight:600;letter-spacing:-0.01em">
              ${isSignup ? 'Criar conta profissional' : isReset ? 'Recuperar palavra-passe' : 'Entrar na consola'}
            </h1>
            <p style="font-size:12.5px;color:var(--ink-secondary);margin-top:3px">
              ${
                isSignup
                  ? 'Escalas, disponibilidade privada, acordos de cachets e relatórios para o setor audiovisual.'
                  : isReset
                  ? 'Indica o teu email para receberes o link de redefinição.'
                  : 'Acede à tua agenda, vagas abertas e negociações em curso.'
              }
            </p>
          </div>

          <div class="beta-banner">
            <span class="beta-dot" aria-hidden="true"></span>
            <span><strong>Versão Beta</strong> · Acesso gratuito durante a fase de lançamento</span>
          </div>

          ${
            !isReset
              ? `<div class="auth-tabs">
                  <button type="button" class="auth-tab ${!isSignup ? 'active' : ''}" data-auth-mode="login">Entrar</button>
                  <button type="button" class="auth-tab ${isSignup ? 'active' : ''}" data-auth-mode="signup">Criar Conta</button>
                </div>`
              : ''
          }

          ${ui.authError ? `<div class="auth-alert error">${esc(ui.authError)}</div>` : ''}
          ${ui.authMessage ? `<div class="auth-alert ok">${esc(ui.authMessage)}</div>` : ''}

          ${
            isReset
              ? `<form id="form-auth-reset">
                  <div class="field">
                    <label>Email da conta</label>
                    <input class="control" type="email" name="email" required placeholder="nome@exemplo.pt" autocomplete="email" />
                  </div>
                  <button class="btn btn-solid" style="width:100%" type="submit" ${ui.authBusy ? 'disabled' : ''}>
                    ${ui.authBusy ? 'A enviar...' : 'Enviar email de recuperação'}
                  </button>
                  <div style="margin-top:12px;text-align:center">
                    <button type="button" class="btn-link" data-auth-mode="login">Voltar ao login</button>
                  </div>
                </form>`
              : isSignup
              ? `<form id="form-auth-signup">
                  <div class="field-grid">
                    <div class="field">
                      <label>Perfil</label>
                      <select class="control" name="role" id="signup-role">
                        <option value="technician">Técnico Freelancer</option>
                        <option value="company">Empresa Audiovisual</option>
                      </select>
                    </div>
                    <div class="field">
                      <label>Distrito Base</label>
                      <select class="control" name="district">
                        ${DISTRICTS.map((di) => `<option value="${di}">${di}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="field">
                    <label>Nome / Designação da Empresa</label>
                    <input class="control" name="name" required placeholder="Ex.: João Silva ou Produtora AV Lda." autocomplete="name" />
                  </div>
                  <div class="field-grid">
                    <div class="field">
                      <label>Email</label>
                      <input class="control" type="email" name="email" required placeholder="nome@exemplo.pt" autocomplete="email" />
                    </div>
                    <div class="field">
                      <label>Palavra-passe (mín. 6)</label>
                      <div class="password-wrap">
                        <input class="control" type="password" name="password" required minlength="6" placeholder="••••••••" autocomplete="new-password" />
                        <button type="button" class="password-toggle" data-toggle-password aria-label="Mostrar palavra-passe" title="Mostrar palavra-passe">
                          ${ICON.eye}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="field-grid">
                    <div class="field">
                      <label>NIF (Empresas) / Telefone</label>
                      <input class="control mono" name="nifOrPhone" placeholder="NIF ou +351 9..." />
                    </div>
                    <div class="field">
                      <label>Valência Principal</label>
                      <select class="control" name="specialty">
                        ${SPECIALTIES.map((sp) => `<option value="${sp}">${sp}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                  <div class="field" style="margin-top:4px">
                    <label style="display:flex;align-items:flex-start;gap:8px;font-size:12px;color:var(--ink-secondary);cursor:pointer;line-height:1.4">
                      <input type="checkbox" name="acceptLegal" required style="margin-top:2px" />
                      <span>Li e aceito os <a href="#" data-open-legal="terms" style="color:var(--accent);text-decoration:underline">Termos e Condições</a> e a <a href="#" data-open-legal="privacy" style="color:var(--accent);text-decoration:underline">Política de Privacidade (RGPD)</a>.</span>
                    </label>
                  </div>
                  <button class="btn btn-solid" style="width:100%;margin-top:4px" type="submit" ${ui.authBusy ? 'disabled' : ''}>
                    ${ui.authBusy ? 'A criar conta...' : 'Criar Conta Freework'}
                  </button>
                </form>`
              : `<form id="form-auth-login">
                  <div class="field">
                    <label>Email</label>
                    <input class="control" type="email" name="email" required value="${esc(rememberedEmail)}" placeholder="nome@exemplo.pt" autocomplete="email" />
                  </div>
                  <div class="field">
                    <label>Palavra-passe</label>
                    <div class="password-wrap">
                      <input class="control" type="password" name="password" required placeholder="••••••••" autocomplete="current-password" />
                      <button type="button" class="password-toggle" data-toggle-password aria-label="Mostrar palavra-passe" title="Mostrar palavra-passe">
                        ${ICON.eye}
                      </button>
                    </div>
                  </div>
                  <div class="auth-options-row">
                    <label class="auth-remember">
                      <input type="checkbox" name="remember" ${rememberChecked ? 'checked' : ''} />
                      <span>Lembrar o meu login</span>
                    </label>
                    <button type="button" class="btn-link" data-auth-mode="reset">Esqueci-me da palavra-passe</button>
                  </div>
                  <button class="btn btn-solid" style="width:100%" type="submit" ${ui.authBusy ? 'disabled' : ''}>
                    ${ui.authBusy ? 'A entrar...' : 'Entrar'}
                  </button>
                </form>`
          }
        </div>
      </div>
    </div>
  `;
}

function bindAuthEvents() {
  const btnTheme = document.getElementById('btn-theme');
  if (btnTheme) {
    btnTheme.onclick = () => {
      ui.theme = ui.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', ui.theme);
      localStorage.setItem('freework_theme', ui.theme);
      render();
    };
  }

  document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.onclick = () => {
      ui.authMode = btn.dataset.authMode;
      ui.authError = '';
      ui.authMessage = '';
      render();
    };
  });

  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.onclick = () => {
      const input = btn.parentElement?.querySelector('input');
      if (!input) return;
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.innerHTML = showing ? ICON.eye : ICON.eyeOff;
      const label = showing ? 'Mostrar palavra-passe' : 'Ocultar palavra-passe';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
    };
  });

  const loginForm = document.getElementById('form-auth-login');
  if (loginForm) {
    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const email = String(fd.get('email') || '').trim();
      const remember = fd.get('remember') === 'on';
      if (remember && email) {
        localStorage.setItem('freework_remember_email', email);
      } else {
        localStorage.removeItem('freework_remember_email');
      }
      ui.authBusy = true;
      ui.authError = '';
      ui.authMessage = '';
      render();
      const res = await store.signIn(email, fd.get('password'));
      ui.authBusy = false;
      if (!res.ok) {
        ui.authError = res.error === 'Invalid login credentials' ? 'Email ou palavra-passe incorretos.' : res.error;
      }
      render();
    };
  }

  const signupForm = document.getElementById('form-auth-signup');
  if (signupForm) {
    signupForm.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!fd.get('acceptLegal')) {
        ui.authError = 'Tens de aceitar os Termos e Condições e a Política de Privacidade para criar conta.';
        render();
        return;
      }
      const role = fd.get('role');
      const nifOrPhone = String(fd.get('nifOrPhone') || '').trim();
      ui.authBusy = true;
      ui.authError = '';
      ui.authMessage = '';
      render();
      const res = await store.signUp({
        role,
        name: fd.get('name'),
        email: fd.get('email'),
        password: fd.get('password'),
        district: fd.get('district'),
        nif: role === 'company' ? nifOrPhone : '',
        phone: role === 'technician' ? nifOrPhone : '',
        specialty: fd.get('specialty')
      });
      ui.authBusy = false;
      if (!res.ok) {
        ui.authError = res.error;
      } else if (res.needsEmailConfirmation) {
        ui.authMode = 'login';
        ui.authMessage = 'Conta criada! Confirma o email que te enviámos e depois entra com a tua palavra-passe.';
      }
      render();
    };
  }

  const resetForm = document.getElementById('form-auth-reset');
  if (resetForm) {
    resetForm.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      ui.authBusy = true;
      ui.authError = '';
      ui.authMessage = '';
      render();
      const res = await store.resetPassword(fd.get('email'));
      ui.authBusy = false;
      if (!res.ok) {
        ui.authError = res.error;
      } else {
        ui.authMessage = 'Email de recuperação enviado. Verifica a tua caixa de entrada.';
      }
      render();
    };
  }

  document.querySelectorAll('[data-open-legal]').forEach((el) => {
    el.onclick = (e) => {
      e.preventDefault();
      openLegalModal(el.dataset.openLegal || 'terms');
    };
  });
}

function openLegalModal(initialTab = 'terms') {
  const titles = {
    terms: 'Termos e Condições de Utilização',
    privacy: 'Política de Privacidade (RGPD)',
    rights: 'Direitos, Segurança & Sindicatos AV'
  };
  const body = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
      <button type="button" class="btn ${initialTab === 'terms' ? 'btn-solid' : 'btn-outline'} btn-xs" data-legal-tab="terms">Termos e Condições</button>
      <button type="button" class="btn ${initialTab === 'privacy' ? 'btn-solid' : 'btn-outline'} btn-xs" data-legal-tab="privacy">Privacidade (RGPD)</button>
      <button type="button" class="btn ${initialTab === 'rights' ? 'btn-solid' : 'btn-outline'} btn-xs" data-legal-tab="rights">Direitos & Sindicatos</button>
    </div>
    <div id="legal-modal-content" style="font-size:13px;line-height:1.55;color:var(--ink-secondary);max-height:60vh;overflow:auto;padding-right:4px">
      ${renderLegalTabHtml(initialTab)}
    </div>
  `;
  openModal(titles[initialTab] || 'Informação Legal', body);
  const root = document.getElementById('modal-root');
  if (root) {
    root.querySelectorAll('[data-legal-tab]').forEach((btn) => {
      btn.onclick = () => openLegalModal(btn.dataset.legalTab);
    });
  }
}

function renderLegalTabHtml(tab) {
  if (tab === 'privacy') {
    return `
      <p><strong>1. Responsável pelo Tratamento:</strong> A plataforma <strong>Freework</strong> é gerida por Pedro / Equipa Freework (contacto e suporte RGPD: <a href="mailto:joaobrito.ld@gmail.com" style="color:var(--accent)">joaobrito.ld@gmail.com</a>).</p>
      <p><strong>2. Dados Recolhidos e Finalidade:</strong> Recolhemos apenas os dados estritamente necessários ao funcionamento da plataforma (execução do serviço — Art. 6.º/1-b RGPD): nome, email, telefone, NIF, distrito, valências técnicas, agenda de disponibilidade, propostas/acordos de cachet e avaliações. A <strong>morada de residência</strong> (opcional) é usada exclusivamente para estimar distâncias de deslocação no teu ecrã e <strong>nunca é partilhada com terceiros</strong>.</p>
      <p><strong>3. Alojamento e Subcontratantes:</strong> Os dados são armazenados de forma encriptada em infraestrutura <strong>Supabase</strong> (Postgres + Auth + RLS) com políticas de controlo de acesso por utilizador.</p>
      <p><strong>4. Conservação:</strong> Os dados são mantidos enquanto a conta estiver ativa. Ao apagares a conta, os teus dados pessoais e agenda são eliminados ou anonimizados de imediato, salvaguardando apenas registos estritamente necessários ao cumprimento de obrigações legais/fiscais.</p>
      <p><strong>5. Os Teus Direitos (RGPD & Lei n.º 58/2019):</strong> Tens direito de acesso, retificação, portabilidade (podes exportar os teus dados em JSON em <em>Ficha & Definições</em>) e apagamento (botão <em>Apagar a minha conta</em>). Tens ainda o direito de apresentar reclamação junto da <strong>CNPD</strong> (<a href="https://www.cnpd.pt" target="_blank" rel="noopener" style="color:var(--accent)">cnpd.pt</a>).</p>
    `;
  }
  if (tab === 'rights') {
    return `
      <p><strong>1. Estatuto dos Profissionais da Área da Cultura (DL n.º 105/2021):</strong> Os técnicos de espetáculos e audiovisual podem inscrever-se no <strong>RPAC</strong> (<a href="https://www.igac.gov.pt" target="_blank" rel="noopener" style="color:var(--accent)">IGAC</a>) para aceder ao regime contributivo especial e ao subsídio de suspensão de atividade. As produtoras têm o dever legal de cumprir as comunicações obrigatórias à Segurança Social e evitar falsos recibos verdes.</p>
      <p><strong>2. Seguro de Acidentes de Trabalho (Obrigatório):</strong> Em Portugal, todos os trabalhadores independentes são obrigados por lei a possuir <strong>Seguro de Acidentes de Trabalho</strong> válido — especialmente crítico em funções como Rigging, Montagem, Iluminação e Som.</p>
      <p><strong>3. Faturação Oficial (Autoridade Tributária):</strong> Os extratos, relatórios e PDFs gerados pela Freework são meramente informativos para controlo de gestão e <strong>não substituem a emissão de Fatura-Recibo (Recibo Verde)</strong> no Portal das Finanças ou em software certificado pela AT.</p>
      <p><strong>4. Direitos de Autor e Imagem (CDADC):</strong> O acordo de um cachet técnico não implica cedência automática de direitos de autor ou de imagem, salvo acordo escrito específico entre as partes.</p>
      <p><strong>5. Sindicatos e Apoio Jurídico do Setor:</strong></p>
      <ul style="margin:6px 0 0 18px;padding:0">
        <li><strong>CENA-STE</strong> (Sindicato dos Trabalhadores de Espetáculos, do Audiovisual e dos Músicos): <a href="https://www.cena-ste.org" target="_blank" rel="noopener" style="color:var(--accent)">cena-ste.org</a></li>
        <li><strong>SINTTAV</strong> (Sindicato Nacional dos Trabalhadores das Telecomunicações e Audiovisual): <a href="https://sinttav.pt" target="_blank" rel="noopener" style="color:var(--accent)">sinttav.pt</a></li>
        <li><strong>ACT</strong> (Autoridade para as Condições do Trabalho): <a href="https://www.act.gov.pt" target="_blank" rel="noopener" style="color:var(--accent)">act.gov.pt</a></li>
      </ul>
    `;
  }
  return `
    <p><strong>1. Natureza da Plataforma (Art. 12.º-A do Código do Trabalho):</strong> A <strong>Freework</strong> é uma ferramenta tecnológica de gestão de escalas, disponibilidade e contacto direto entre técnicos independentes e produtoras audiovisuais. A Freework <strong>não é entidade empregadora</strong>, não é Empresa de Trabalho Temporário (ETT) e não intervém na execução técnica dos serviços.</p>
    <p><strong>2. Autonomia Total e Liberdade de Cachets:</strong> A Freework não fixa preços, tabelas obrigatórias nem limites mínimos ou máximos de cachets. Todos os valores, horários e condições são negociados de forma 100% livre e direta entre técnico e empresa. Nenhum utilizador é penalizado por recusar propostas ou bloquear datas na sua agenda.</p>
    <p><strong>3. Moderação, Avaliações e Recurso (DSA — Reg. UE 2022/2065 e Lei n.º 12-A/2026):</strong> As contas só podem ser suspensas pelo Backoffice em caso de violação grave destes Termos (fraude, abuso, falsidade ou conteúdo ilícito), nunca por recusa de trabalhos. Em caso de suspensão ou avaliação abusiva/difamatória, o utilizador tem direito a receber fundamentação escrita e a recorrer gratuitamente através de <a href="mailto:joaobrito.ld@gmail.com" style="color:var(--accent)">joaobrito.ld@gmail.com</a>.</p>
    <p><strong>4. Responsabilidade Fiscal e Legal:</strong> Cada utilizador (técnico ou empresa) é integralmente responsável pelo cumprimento das suas obrigações fiscais (AT), contributivas (Segurança Social), contratuais e de seguros obrigatórios.</p>
  `;
}

// ============================================================
// SHELL PRINCIPAL
// ============================================================
function render() {
  const appEl = document.getElementById('app');

  if (!store.state.ready) {
    appEl.innerHTML = `<div class="loading-screen" style="width:100%"><span>A ligar ao Freework...</span></div>`;
    return;
  }

  const user = store.getCurrentUser();
  if (!store.state.session || !user) {
    if (store.state.emailConfirmedNotice) {
      ui.authMode = 'login';
      ui.authError = '';
      ui.authMessage = 'Email confirmado com sucesso! Já podes entrar com a tua conta.';
      store.state.emailConfirmedNotice = false;
    }
    appEl.innerHTML = renderAuthScreen();
    bindAuthEvents();
    return;
  }

  const navItems = getNavItems(user);
  if (!navItems.some((n) => n.id === ui.tab)) {
    ui.tab = navItems[0].id;
  }
  localStorage.setItem('freework_tab', ui.tab);
  if (ui.selectedBookingId) {
    localStorage.setItem('freework_booking_id', ui.selectedBookingId);
  }

  const unreadNotifs = store.state.notifications.filter((n) => n.userId === user.id && !n.read).length;
  const activeNav = navItems.find((n) => n.id === ui.tab);

  const activeEl = document.activeElement;
  const focusState =
    activeEl && activeEl.id && activeEl.dataset?.keepFocus === 'true'
      ? { id: activeEl.id, start: activeEl.selectionStart, end: activeEl.selectionEnd }
      : null;

  appEl.innerHTML = `
    <aside class="rail">
      <div class="rail-brand">
        <div class="brand-lockup">
          <span class="brand-mark">F</span>
          <span class="brand-name">Freework</span>
        </div>
        <span class="brand-tag">PT·AV</span>
      </div>

      <nav class="rail-nav">
        <div class="rail-section-label">Operação</div>
        ${navItems
          .map(
            (n) => `
          <button class="nav-item ${ui.tab === n.id ? 'active' : ''}" data-tab="${n.id}">
            <span class="nav-item-left">${n.icon}<span>${n.label}</span></span>
            ${n.badge ? `<span class="count-pill ${n.alert ? 'alert' : ''}">${n.badge}</span>` : ''}
          </button>`
          )
          .join('')}
      </nav>

      <div class="rail-bottom">
        <div class="beta-pill" title="Versão Beta gratuita durante a fase de lançamento">
          <span class="beta-dot" aria-hidden="true"></span>
          <span>BETA · Acesso gratuito</span>
        </div>
        <div class="switcher-label">Conta autenticada</div>
        <div class="session-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px">
            <strong style="font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(user.name)}</strong>
            <span class="brand-tag">${user.role === 'admin' ? 'ADM' : user.role === 'company' ? 'EMP' : 'TEC'}</span>
          </div>
          <div class="mono" style="font-size:10.5px;color:var(--ink-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(user.email)}</div>
        </div>
        <button class="btn btn-outline btn-xs" id="btn-sign-out" style="width:100%">${ICON.logout} Terminar sessão</button>
        <div style="display:flex;justify-content:center;gap:8px;margin-top:6px;font-size:10.5px;color:var(--ink-muted)">
          <a href="#" data-open-legal="terms" style="color:inherit;text-decoration:underline">Termos</a>
          <span>·</span>
          <a href="#" data-open-legal="privacy" style="color:inherit;text-decoration:underline">RGPD</a>
          <span>·</span>
          <a href="#" data-open-legal="rights" style="color:inherit;text-decoration:underline">Direitos</a>
        </div>
      </div>
    </aside>

    <div class="workspace">
      <header class="topbar">
        <div class="topbar-left">
          <h1>${esc(activeNav?.label || 'Freework')}</h1>
          <span class="topbar-crumb">
            ${esc(user.name)} · ${
              user.role === 'admin'
                ? 'Backoffice'
                : `${user.role === 'company' ? 'Produção / Empresa' : 'Técnico Freelancer'} · ${esc(user.district || 'Portugal')}${!user.verified ? ' · Validação pendente' : ''}`
            }
          </span>
        </div>

        <div class="topbar-right">
          <button class="btn btn-outline btn-xs" id="btn-theme" title="Alternar tema claro/escuro">
            ${ui.theme === 'dark' ? ICON.sun : ICON.moon}
          </button>
          <button class="btn btn-outline btn-xs" id="btn-notifs">
            ${ICON.bell}
            <span>Avisos</span>
            ${unreadNotifs > 0 ? `<span class="count-pill alert">${unreadNotifs}</span>` : ''}
          </button>
          ${
            user.role === 'company'
              ? `<button class="btn btn-solid btn-xs" id="btn-top-create-job">${ICON.plus} Novo Trabalho</button>`
              : ''
          }
          ${
            user.role === 'technician'
              ? `<button class="btn btn-outline btn-xs" id="btn-top-block-date">${ICON.plus} Bloquear Data</button>`
              : ''
          }
          <button class="btn btn-outline btn-xs mobile-only" id="btn-sign-out-top" title="Terminar sessão">
            ${ICON.logout}
          </button>
        </div>
      </header>

      <main class="page">
        ${
          user.suspended
            ? `<div class="panel" style="border-color:var(--st-danger)"><div class="panel-body" style="color:var(--st-danger);font-weight:500">Esta conta encontra-se suspensa pelo Backoffice por violação dos Termos e Condições. Tens direito a pedir fundamentação detalhada ou recorrer gratuitamente através de <a href="mailto:joaobrito.ld@gmail.com" style="color:inherit;text-decoration:underline">joaobrito.ld@gmail.com</a>.</div></div>`
            : ''
        }
        ${renderTabContent(user)}
      </main>
    </div>

    <nav class="mobile-bar">
      ${navItems
        .slice(0, 5)
        .map(
          (n) => `
        <button class="${ui.tab === n.id ? 'active' : ''}" data-tab="${n.id}">
          ${n.icon}
          <span>${n.label.split(' ')[0]}</span>
        </button>`
        )
        .join('')}
    </nav>
  `;

  bindGlobalEvents(user);
  bindTabEvents(user);

  if (focusState) {
    const nextEl = document.getElementById(focusState.id);
    if (nextEl) {
      nextEl.focus({ preventScroll: true });
      if (typeof focusState.start === 'number') {
        try {
          nextEl.setSelectionRange(focusState.start, focusState.end);
        } catch (_) {}
      }
    }
  }
}

function renderTabContent(user) {
  switch (ui.tab) {
    case 'dashboard':
      return renderDashboard(user);
    case 'calendar':
      return renderCalendarView(user);
    case 'jobs':
      return renderJobsView(user);
    case 'chat':
      return renderChatView(user);
    case 'reports':
      return renderReportsView(user);
    case 'profile':
      return renderProfileView(user);
    case 'backoffice':
      return renderBackofficeView();
    default:
      return renderDashboard(user);
  }
}

// ============================================================
// 1. FOLHA DE SERVIÇO (DASHBOARD)
// ============================================================
function renderDashboard(user) {
  const myBookings = store.state.bookings.filter(
    (b) => b.technicianId === user.id || b.companyId === user.id
  );
  const negotiating = myBookings.filter((b) => b.status === 'negotiating');
  const confirmed = myBookings.filter((b) => b.status === 'confirmed');
  const completed = myBookings.filter((b) => b.status === 'completed_event');

  const confirmedSum = confirmed.reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);
  const completedSum = completed.reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);
  const ratingStats = store.getUserRatingStats(user.id);

  return `
    <section class="metric-strip">
      <div class="metric-cell">
        <span class="metric-kicker"><span class="dot dot-option"></span>Propostas em aberto</span>
        <span class="metric-val">${negotiating.length}</span>
        <span class="metric-sub">A aguardar resposta no chat</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker"><span class="dot dot-confirmed"></span>Datas fechadas</span>
        <span class="metric-val">${formatCurrency(confirmedSum)}</span>
        <span class="metric-sub">${confirmed.length} escala(s) confirmada(s)</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker"><span class="dot dot-free"></span>Evento concluído</span>
        <span class="metric-val">${formatCurrency(completedSum)}</span>
        <span class="metric-sub">${completed.length} evento(s) concluído(s)</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">Média anónima (0–5)</span>
        <span class="metric-val">${ratingStats.average !== null ? ratingStats.average.toFixed(1) : '—'}</span>
        <span class="metric-sub">${ratingStats.count} avaliação(ões) validada(s)</span>
      </div>
    </section>

    <div class="split-2">
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Folha de Marcações e Propostas</div>
            <div class="panel-desc">Valores brutos pagos pela entidade contratante</div>
          </div>
          <button class="btn btn-outline btn-xs" data-goto="chat">Ver todos os acordos</button>
        </div>
        <div class="table-scroll">
          ${
            myBookings.length === 0
              ? `<div class="panel-body" style="color:var(--ink-muted)">Sem marcações registadas.</div>`
              : `<table class="ledger">
                  <thead>
                    <tr>
                      <th>Evento / Produção</th>
                      <th>${user.role === 'company' ? 'Técnico' : 'Empresa'}</th>
                      <th>Datas</th>
                      <th>Estado</th>
                      <th class="num-col">Bruto</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${myBookings
                      .map((b) => {
                        const job = store.state.jobs.find((j) => j.id === b.jobId);
                        const other = store.getUserById(user.role === 'company' ? b.technicianId : b.companyId);
                        const lp = b.proposals[b.proposals.length - 1];
                        const isHi = ui.highlightBookingId && ui.highlightBookingId === b.id;
                        const travel =
                          user.role === 'technician' && job
                            ? estimateTravelInfo(user.homeAddress, user.district, job.location, job.district)
                            : null;
                        return `
                          <tr class="clickable" data-open-booking="${b.id}" ${isHi ? 'style="background:rgba(217,119,6,0.12);outline:1px solid var(--st-option)"' : ''}>
                            <td>
                              <div style="font-weight:600">${esc(job?.title || 'Trabalho')}</div>
                              <div style="font-size:11.5px;color:var(--ink-muted)">${esc(b.role)} · <span class="mono">${b.regime === 'continuous' ? 'CONTÍNUO' : 'FLEXÍVEL'}</span>${travel ? ` · <span style="color:var(--ink-secondary)">~${travel.durationLabel} de casa (${travel.km} km)</span>` : ''}</div>
                            </td>
                            <td>${esc(other?.name)}</td>
                            <td class="mono" style="font-size:12px">${formatDatePT(b.dates[0])}<div style="color:var(--ink-muted);font-size:11px">${b.dates.length} dia(s)</div></td>
                            <td>${renderStatusTag(b.status)}</td>
                            <td class="num-col" style="font-weight:600">${formatCurrency(b.agreedGrossAmount || lp?.totalGross || 0)}</td>
                          </tr>`;
                      })
                      .join('')}
                  </tbody>
                </table>`
          }
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Estado Operacional</div>
            <div class="panel-desc">Regras ativas na tua conta</div>
          </div>
        </div>
        <div class="panel-body" style="display:flex;flex-direction:column;gap:12px;font-size:12.5px;color:var(--ink-secondary)">
          <div style="padding-bottom:10px;border-bottom:1px solid var(--border)">
            <div style="font-weight:600;color:var(--ink);margin-bottom:2px">Privacidade de Agenda</div>
            As empresas consultam disponibilidade (Livre / Em opção / Ocupado) mas nunca sabem para que outra empresa trabalhas num dia específico.
          </div>
          <div style="padding-bottom:10px;border-bottom:1px solid var(--border)">
            <div style="font-weight:600;color:var(--ink);margin-bottom:2px">Iniciativa do Valor Bruto</div>
            Quando entras nas datas de uma empresa, defines tu a proposta inicial. Quando a empresa convida, envia ela o valor inicial.
          </div>
          <div style="padding-bottom:10px;border-bottom:1px solid var(--border)">
            <div style="font-weight:600;color:var(--ink);margin-bottom:2px">Notificações Sem Ruído</div>
            Emails transacionais são emitidos exclusivamente quando a data fica fechada por ambas as partes.
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;padding-top:2px">
            <button class="btn btn-outline btn-xs" data-goto="profile">Definições & Sync iCal</button>
            <button class="btn btn-outline btn-xs" id="btn-enable-push">Ativar Alertas Push</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

// ============================================================
// 2. AGENDA & SINCRONIZAÇÃO BIDIRECIONAL
// ============================================================
function renderCalendarView(user) {
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];
  const firstDay = new Date(ui.calYear, ui.calMonth, 1);
  const lastDay = new Date(ui.calYear, ui.calMonth + 1, 0);
  const startWeekday = (firstDay.getDay() + 6) % 7;
  const todayStr = new Date().toISOString().slice(0, 10);

  const totalCells = Math.ceil((startWeekday + lastDay.getDate()) / 7) * 7;
  let cells = '';

  for (let i = 0; i < totalCells; i++) {
    const dayNum = i - startWeekday + 1;
    if (dayNum < 1 || dayNum > lastDay.getDate()) {
      cells += `<div class="cal-cell outside"></div>`;
      continue;
    }

    const dt = `${ui.calYear}-${String(ui.calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const events =
      user.role === 'company'
        ? (() => {
            const companyDayJobs = store.state.jobs.filter(
              (j) => j.companyId === user.id && j.dates.includes(dt)
            );
            return companyDayJobs.map((j) => {
              const jobBookings = store.state.bookings.filter(
                (b) => b.jobId === j.id && b.companyId === user.id && b.status !== 'declined'
              );
              const hasCompleted = jobBookings.some((b) => b.status === 'completed_event');
              const slots = Array.isArray(j.slots) ? j.slots : [];
              const allSlotsFilled =
                slots.length > 0 &&
                slots.every((s) => {
                  const needed = Number(s.quantity || 1);
                  const confirmedCount = jobBookings.filter(
                    (b) => b.slotId === s.id && (b.status === 'confirmed' || b.status === 'completed_event')
                  ).length;
                  return confirmedCount >= needed;
                });

              if (hasCompleted) {
                return {
                  status: 'event-closed',
                  title: `${j.title} (Fechado)`
                };
              }
              if (allSlotsFilled) {
                return {
                  status: 'event-ready',
                  title: `${j.title}${j.startTime ? ` · ${j.startTime}` : ''} (Pronto)`
                };
              }
              return {
                status: 'event-open',
                title: `${j.title}${j.startTime ? ` · ${j.startTime}` : ''} (Em aberto)`
              };
            });
          })()
        : store.state.calendarEvents
            .filter((e) => e.userId === user.id && e.date === dt)
            .map((e) => {
              if (e.bookingId) {
                const bk = store.state.bookings.find((b) => b.id === e.bookingId);
                if (bk?.status === 'completed_event') return { ...e, status: 'event-closed' };
                if (bk?.status === 'confirmed') return { ...e, status: 'event-ready' };
              }
              return e;
            })
            .concat(
              store.state.bookings
                .filter((b) => b.technicianId === user.id && b.status === 'negotiating' && b.dates.includes(dt))
                .map((b) => {
                  const job = store.state.jobs.find((j) => j.id === b.jobId);
                  return { status: 'option', title: `Opção: ${job?.title || ''}` };
                })
            );

    cells += `
      <div class="cal-cell ${dt === todayStr ? 'is-today' : ''}" data-cal-day="${dt}">
        <div class="cal-cell-top">
          <span class="cal-day-number">${String(dayNum).padStart(2, '0')}</span>
          ${events.length === 0 ? `<span class="dot dot-free" style="opacity:.45"></span>` : ''}
        </div>
        ${events
          .slice(0, 3)
          .map((ev) => `<div class="cal-bar ${ev.status}" title="${esc(ev.title)}">${esc(ev.title)}</div>`)
          .join('')}
        ${events.length > 3 ? `<div class="mono" style="font-size:10px;color:var(--ink-muted)">+${events.length - 3}</div>` : ''}
      </div>`;
  }

  const upcomingItems =
    user.role === 'company'
      ? store.state.jobs
          .filter((j) => j.companyId === user.id && (j.endDate || j.startDate) >= todayStr)
          .sort((a, b) => String(a.startDate || '').localeCompare(String(b.startDate || '')))
          .slice(0, 6)
          .map((j) => {
            const jBookings = store.state.bookings.filter(
              (b) => b.jobId === j.id && b.companyId === user.id && b.status !== 'declined'
            );
            const confirmedCount = jBookings.filter((b) => b.status === 'confirmed' || b.status === 'completed_event').length;
            const totalNeeded = (j.slots || []).reduce((s, sl) => s + Number(sl.quantity || 1), 0);
            return {
              kind: 'company_job',
              id: j.id,
              title: j.title,
              subtitle: `${j.location || j.district || 'Portugal'}${j.startTime ? ` · ${j.startTime}` : ''}`,
              startDate: j.startDate,
              endDate: j.endDate,
              days: j.dates.length,
              statusHtml:
                confirmedCount >= totalNeeded && totalNeeded > 0
                  ? `<span class="status-tag"><span class="dot dot-ready"></span>Equipa pronta (${confirmedCount}/${totalNeeded})</span>`
                  : `<span class="status-tag"><span class="dot dot-option"></span>${confirmedCount}/${totalNeeded} confirmados</span>`
            };
          })
      : store.state.bookings
          .filter(
            (b) =>
              b.technicianId === user.id &&
              b.status !== 'declined' &&
              b.dates.some((d) => d >= todayStr)
          )
          .sort((a, b) => String(a.dates[0] || '').localeCompare(String(b.dates[0] || '')))
          .slice(0, 6)
          .map((b) => {
            const job = store.state.jobs.find((j) => j.id === b.jobId);
            const company = store.getUserById(b.companyId);
            const lp = b.proposals[b.proposals.length - 1];
            const travel = job ? estimateTravelInfo(user.homeAddress, user.district, job.location, job.district) : null;
            return {
              kind: 'tech_booking',
              id: b.id,
              status: b.status,
              title: `${job?.title || 'Trabalho'} · ${b.role}`,
              subtitle: `${company?.name || 'Empresa'}${job?.location ? ` · ${job.location}` : ''}`,
              startDate: b.dates[0],
              endDate: b.dates[b.dates.length - 1],
              days: b.dates.length,
              amount: b.agreedGrossAmount || lp?.totalGross || 0,
              travel,
              statusHtml: renderStatusTag(b.status)
            };
          });

  return `
    <section class="panel">
      <div class="cal-toolbar">
        <div style="display:flex;align-items:center;gap:8px">
          <button class="btn btn-outline btn-xs" id="cal-prev" aria-label="Mês anterior">${ICON.chevL}</button>
          <span style="font-weight:600;min-width:150px;text-align:center">${monthNames[ui.calMonth]} <span class="mono">${ui.calYear}</span></span>
          <button class="btn btn-outline btn-xs" id="cal-next" aria-label="Mês seguinte">${ICON.chevR}</button>
          <button class="btn btn-outline btn-xs" id="cal-today">Hoje</button>
        </div>
        <div class="cal-legend">
          ${
            user.role === 'company'
              ? `<span><i class="dot dot-ready"></i>Pronto a arrancar</span>
                 <span><i class="dot dot-option"></i>Técnicos em aberto</span>
                 <span><i class="dot dot-closed"></i>Evento fechado</span>`
              : `<span><i class="dot dot-free"></i>Livre</span>
                 <span><i class="dot dot-option"></i>Em opção</span>
                 <span><i class="dot dot-ready"></i>Confirmado</span>
                 <span><i class="dot dot-closed"></i>Evento fechado</span>
                 <span><i class="dot dot-external"></i>Bloqueado / Indisponível</span>`
          }
        </div>
      </div>

      <div class="cal-matrix">
        <div class="cal-dow">Seg</div>
        <div class="cal-dow">Ter</div>
        <div class="cal-dow">Qua</div>
        <div class="cal-dow">Qui</div>
        <div class="cal-dow">Sex</div>
        <div class="cal-dow">Sáb</div>
        <div class="cal-dow">Dom</div>
        ${cells}
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Trabalhos Mais Próximos</div>
          <div class="panel-desc">${user.role === 'company' ? 'Próximas produções e estado das equipas' : 'Próximas datas confirmadas e em opção'}</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline btn-xs" data-goto="dashboard">Folha de Serviço</button>
          <button class="btn btn-outline btn-xs" data-goto="jobs">${user.role === 'company' ? 'Ver Trabalhos' : 'Explorar Vagas'}</button>
        </div>
      </div>
      <div class="panel-body">
        ${
          upcomingItems.length === 0
            ? `<div style="color:var(--ink-muted);font-size:12.5px">Sem trabalhos agendados para os próximos dias.</div>`
            : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px">
                ${upcomingItems
                  .map((it) =>
                    it.kind === 'company_job'
                      ? `<div style="padding:12px;border:1px solid var(--border);border-radius:var(--r-sm);display:flex;flex-direction:column;gap:6px">
                          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
                            <strong style="font-size:13px">${esc(it.title)}</strong>
                            <span class="mono" style="font-size:11.5px;color:var(--ink-secondary)">${formatDatePT(it.startDate)} (${it.days}d)</span>
                          </div>
                          <div style="font-size:12px;color:var(--ink-secondary)">${esc(it.subtitle)}</div>
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
                            ${it.statusHtml}
                            <button class="btn btn-outline btn-xs" data-goto="jobs">Gerir Escala</button>
                          </div>
                        </div>`
                      : `<div style="padding:12px;border:1px solid var(--border);border-radius:var(--r-sm);display:flex;flex-direction:column;gap:6px">
                          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
                            <strong style="font-size:13px">${esc(it.title)}</strong>
                            <span class="mono" style="font-size:12px;font-weight:600">${formatCurrency(it.amount)}</span>
                          </div>
                          <div style="font-size:12px;color:var(--ink-secondary)">${esc(it.subtitle)}</div>
                          <div class="mono" style="font-size:11.5px;color:var(--ink-muted)">
                            ${formatDatePT(it.startDate)}${it.days > 1 ? ` → ${formatDatePT(it.endDate)}` : ''} (${it.days}d)
                            ${it.travel ? ` · <a href="${esc(it.travel.mapsUrl)}" target="_blank" style="color:var(--ink-secondary);text-decoration:underline" title="Abrir trajeto no Google Maps">~${it.travel.durationLabel} de casa (${it.travel.km} km)</a>` : ''}
                          </div>
                          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px">
                            ${it.statusHtml}
                            ${
                              it.status === 'negotiating'
                                ? `<button class="btn btn-outline btn-xs" data-open-booking="${it.id}">Ver Negociação</button>`
                                : `<button class="btn btn-outline btn-xs" data-goto-service-sheet="${it.id}">Folha de Serviço</button>`
                            }
                          </div>
                        </div>`
                  )
                  .join('')}
              </div>`
        }
      </div>
    </section>
  `;
}

// ============================================================
// 3. TRABALHOS MULTI-DIA & DIRETÓRIO DE TÉCNICOS
// ============================================================
function renderJobsView(user) {
  const jobs = store.state.jobs;

  if (user.role === 'company') {
    const myJobs = jobs.filter((j) => j.companyId === user.id);
    const cf = ui.companyJobFilters;
    const cfQuery = normText(cf.query);
    const hasCompanyFilters = Boolean(cfQuery || cf.specialty || cf.regime || cf.slotState !== 'all');

    const filteredMyJobs = myJobs
      .map((job) => {
        const jobBookings = store.state.bookings.filter((b) => b.jobId === job.id);
        const matchesJobText =
          !cfQuery ||
          normText(job.title).includes(cfQuery) ||
          normText(job.location).includes(cfQuery) ||
          normText(job.district).includes(cfQuery) ||
          normText(job.description).includes(cfQuery);

        const matchingSlots = job.slots.filter((s) => {
          if (cf.specialty && s.role !== cf.specialty) return false;
          if (cf.regime && s.regime !== cf.regime) return false;
          if (!matchesJobText && !normText(s.role).includes(cfQuery)) return false;

          const closed = jobBookings.filter(
            (b) => b.slotId === s.id && (b.status === 'confirmed' || b.status === 'completed_event')
          ).length;
          if (cf.slotState === 'open_slots' && (job.status !== 'open' || closed >= s.quantity)) return false;
          if (cf.slotState === 'filled_slots' && closed < s.quantity) return false;
          if (cf.slotState === 'completed' && job.status !== 'completed') return false;
          return true;
        });

        return { job, jobBookings, matchingSlots };
      })
      .filter((entry) => entry.matchingSlots.length > 0);

    const techs = store.state.users.filter((u) => u.role === 'technician' && !u.suspended);
    const f = ui.searchFilters;
    const searchDates = getDateRange(f.startDate, f.endDate);

    const filteredTechs = techs.filter((t) => {
      if (f.specialty && !(t.specialties || []).includes(f.specialty)) return false;
      if (f.district && t.district !== f.district) return false;
      if (f.favoritesOnly && !(user.favoriteTechIds || []).includes(t.id)) return false;
      const stats = store.getUserRatingStats(t.id);
      if (f.minRating > 0 && (stats.average === null || stats.average < f.minRating)) return false;
      return true;
    });

    return `
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Produções & Escalas Multi-dia</div>
            <div class="panel-desc">Cada função especifica se requer o mesmo técnico todos os dias ou se aceita rotação diária</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${myJobs.length > 0 ? `<span class="count-pill">${filteredMyJobs.reduce((s, e) => s + e.matchingSlots.length, 0)} vaga(s)</span>` : ''}
            <button class="btn btn-solid btn-xs" id="btn-create-job-main">${ICON.plus} Criar Trabalho</button>
          </div>
        </div>
        ${
          myJobs.length > 0
            ? `<div class="filter-bar">
                <div class="field" style="margin:0;flex:1 1 180px;min-width:160px">
                  <label>Pesquisar produção / vaga</label>
                  <input type="text" class="control" id="cflt-query" data-keep-focus="true" placeholder="Evento, local ou função..." value="${esc(cf.query)}" />
                </div>
                <div class="field" style="margin:0;min-width:165px">
                  <label>Função</label>
                  <select class="control" id="cflt-spec">
                    <option value="">Todas as funções</option>
                    ${SPECIALTIES.map((sp) => `<option value="${sp}" ${cf.specialty === sp ? 'selected' : ''}>${sp}</option>`).join('')}
                  </select>
                </div>
                <div class="field" style="margin:0;min-width:145px">
                  <label>Regime</label>
                  <select class="control" id="cflt-regime">
                    <option value="" ${cf.regime === '' ? 'selected' : ''}>Todos os regimes</option>
                    <option value="continuous" ${cf.regime === 'continuous' ? 'selected' : ''}>Bloco contínuo</option>
                    <option value="flexible" ${cf.regime === 'flexible' ? 'selected' : ''}>Dias flexíveis</option>
                  </select>
                </div>
                <div class="field" style="margin:0;min-width:160px">
                  <label>Estado das vagas</label>
                  <select class="control" id="cflt-state">
                    <option value="all" ${cf.slotState === 'all' ? 'selected' : ''}>Todas</option>
                    <option value="open_slots" ${cf.slotState === 'open_slots' ? 'selected' : ''}>Por preencher</option>
                    <option value="filled_slots" ${cf.slotState === 'filled_slots' ? 'selected' : ''}>Preenchidas</option>
                    <option value="completed" ${cf.slotState === 'completed' ? 'selected' : ''}>Concluídas</option>
                  </select>
                </div>
                ${
                  hasCompanyFilters
                    ? `<button type="button" class="btn btn-outline" id="cflt-reset" style="height:34px">Limpar</button>`
                    : ''
                }
              </div>`
            : ''
        }
        ${
          myJobs.length === 0
            ? `<div class="panel-body" style="color:var(--ink-muted)">Nenhum trabalho criado.</div>`
            : filteredMyJobs.length === 0
            ? `<div class="empty-filter-state">
                <span>Nenhuma vaga ou produção corresponde aos filtros selecionados.</span>
                <button type="button" class="btn btn-outline btn-xs" id="cflt-reset-empty">Limpar filtros</button>
              </div>`
            : filteredMyJobs
                .map(({ job, jobBookings, matchingSlots }) => {
                  return `
                    <div class="job-block">
                      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">
                        <div>
                          <span style="font-weight:600;font-size:14px">${esc(job.title)}</span>
                          <span style="color:var(--ink-muted);font-size:12px;margin-left:8px">${esc(job.location)}</span>
                          ${jobBookings.some((b) => b.status === 'completed_event') ? `<span class="status-tag" style="margin-left:8px"><span class="dot dot-free"></span>Evento concluído</span>` : ''}
                        </div>
                        <span class="mono" style="font-size:12px;color:var(--ink-secondary)">${formatDatePT(job.startDate)} → ${formatDatePT(job.endDate)} (${job.dates.length}d)${job.startTime && job.endTime ? ` · ${job.startTime}–${job.endTime}` : ''}</span>
                      </div>
                      ${job.description ? `<p style="font-size:12.5px;color:var(--ink-secondary);margin-top:4px">${esc(job.description)}</p>` : ''}
                      <div class="slot-table">
                        ${matchingSlots
                          .map((s) => {
                            const closed = jobBookings.filter((b) => b.slotId === s.id && (b.status === 'confirmed' || b.status === 'completed_event')).length;
                            return `
                              <div class="slot-line">
                                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                                  <strong style="font-size:12.5px">${esc(s.role)}</strong>
                                  <span class="tech-tag ${s.regime}">${s.regime === 'continuous' ? 'Bloco contínuo · mesmo técnico' : 'Dias flexíveis · aceita rotação'}</span>
                                </div>
                                <div class="mono" style="font-size:12px;color:var(--ink-secondary)">
                                  Preenchido ${closed}/${s.quantity} · Ref. ${formatCurrency(s.suggestedDailyRate)}/dia
                                </div>
                              </div>`;
                          })
                          .join('')}
                      </div>
                    </div>`;
                })
                .join('')
        }
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Diretório de Técnicos & Disponibilidade</div>
            <div class="panel-desc">Apenas estados Livre / Parcial / Ocupado — a empresa nunca vê para quem o técnico trabalha</div>
          </div>
        </div>

        <div class="filter-bar">
          <div class="field" style="margin:0">
            <label>Início</label>
            <input type="date" class="control mono" id="flt-start" value="${f.startDate}" />
          </div>
          <div class="field" style="margin:0">
            <label>Fim</label>
            <input type="date" class="control mono" id="flt-end" value="${f.endDate}" />
          </div>
          <div class="field" style="margin:0;min-width:170px">
            <label>Especialidade</label>
            <select class="control" id="flt-spec">
              <option value="">Todas as funções</option>
              ${SPECIALTIES.map((sp) => `<option value="${sp}" ${f.specialty === sp ? 'selected' : ''}>${sp}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin:0;min-width:130px">
            <label>Distrito</label>
            <select class="control" id="flt-dist">
              <option value="">Todos</option>
              ${DISTRICTS.map((di) => `<option value="${di}" ${f.district === di ? 'selected' : ''}>${di}</option>`).join('')}
            </select>
          </div>
          <div class="field" style="margin:0;width:110px">
            <label>Mínimo</label>
            <select class="control mono" id="flt-rating">
              <option value="0" ${f.minRating == 0 ? 'selected' : ''}>0.0+</option>
              <option value="3" ${f.minRating == 3 ? 'selected' : ''}>3.0+</option>
              <option value="4" ${f.minRating == 4 ? 'selected' : ''}>4.0+</option>
              <option value="4.5" ${f.minRating == 4.5 ? 'selected' : ''}>4.5+</option>
            </select>
          </div>
          <label style="display:inline-flex;align-items:center;gap:6px;height:34px;font-size:12px;cursor:pointer;padding:0 6px">
            <input type="checkbox" id="flt-fav" ${f.favoritesOnly ? 'checked' : ''} />
            Apenas favoritos
          </label>
        </div>

        <div>
          ${
            filteredTechs.length === 0
              ? `<div class="panel-body" style="color:var(--ink-muted)">Nenhum técnico registado corresponde aos filtros atuais.</div>`
              : filteredTechs
            .map((t) => {
              const avail = store.isTechnicianAvailableForDates(t.id, searchDates);
              const stats = store.getUserRatingStats(t.id);
              const isFav = (user.favoriteTechIds || []).includes(t.id);
              const history = store.getTechnicianCompanyHistory(t.id, user);

              return `
                <div class="tech-row">
                  <div>
                    <div style="display:flex;align-items:center;gap:8px">
                      <strong style="font-size:13.5px">${esc(t.name)}</strong>
                      <span style="font-size:12px;color:var(--ink-muted)">${esc(t.district)}</span>
                      ${renderScore(stats.average, stats.count)}
                    </div>
                    <div style="font-size:12px;color:var(--ink-secondary);margin-top:3px">${esc((t.specialties || []).join(' · '))}</div>
                    <div style="font-size:11.5px;color:var(--ink-muted);margin-top:2px">
                      ${
                        history === null
                          ? 'Histórico de empresas reservado pelo técnico'
                          : history.length > 0
                          ? `Trabalhou com: ${history.map(esc).join(', ')}`
                          : 'Sem histórico público registado'
                      }
                    </div>
                  </div>

                  <div style="font-size:12px;color:var(--ink-secondary)">${esc(t.bio)}</div>

                  <div>
                    <span class="status-tag">
                      <span class="dot ${avail.allFree ? 'dot-free' : avail.freeDates.length > 0 ? 'dot-option' : 'dot-external'}"></span>
                      <span class="mono">${avail.allFree ? 'LIVRE' : avail.freeDates.length > 0 ? `PARCIAL ${avail.freeDates.length}/${searchDates.length}D` : 'OCUPADO'}</span>
                    </span>
                  </div>

                  <div style="display:flex;gap:6px;justify-content:flex-end">
                    <button class="btn btn-outline btn-xs" data-toggle-fav="${t.id}" title="Marcar favorito" style="${isFav ? 'border-color:var(--st-option);color:var(--st-option)' : ''}">
                      ${isFav ? 'Favorito' : '+ Fav'}
                    </button>
                    <button class="btn btn-outline btn-xs" data-view-profile="${t.id}">Ficha</button>
                    <button class="btn btn-solid btn-xs" data-invite-tech="${t.id}">Convidar</button>
                  </div>
                </div>`;
            })
            .join('')}
        </div>
      </section>
    `;
  }

  // Técnico / Admin: Vagas Abertas
  const jf = ui.jobFilters;
  const qNorm = normText(jf.query);
  const effectiveStatus = user.role === 'admin' ? jf.status : 'open';
  const hasActiveJobFilters = Boolean(
    qNorm ||
      jf.specialty ||
      jf.district ||
      jf.regime ||
      jf.startDate ||
      jf.endDate ||
      jf.minRating > 0 ||
      jf.sortBy !== 'date_asc' ||
      (user.role === 'admin' && jf.status !== 'open') ||
      (user.role === 'technician' && (jf.mySpecsOnly || jf.availableOnly))
  );

  const candidateJobs = jobs.filter((j) => {
    const isCompleted = store.state.bookings.some((b) => b.jobId === j.id && b.status === 'completed_event');
    if (effectiveStatus === 'open' && isCompleted) return false;
    return effectiveStatus === 'all' ? true : j.status === effectiveStatus;
  });

  const filteredJobEntries = candidateJobs
    .map((job) => {
      const comp = store.getUserById(job.companyId);
      const compRating = store.getUserRatingStats(job.companyId);

      if (jf.district && job.district !== jf.district) return null;
      if (jf.minRating > 0 && (compRating.average === null || compRating.average < jf.minRating)) return null;

      const matchesHeaderText =
        !qNorm ||
        normText(job.title).includes(qNorm) ||
        normText(comp?.name).includes(qNorm) ||
        normText(job.location).includes(qNorm) ||
        normText(job.district).includes(qNorm) ||
        normText(job.description).includes(qNorm);

      const matchingSlots = job.slots
        .map((s) => {
          const avail =
            user.role === 'technician'
              ? store.isTechnicianAvailableForDates(user.id, s.dates)
              : { allFree: true, freeDates: s.dates };
          const closedCount = store.getSlotClosedCount(job.id, s.id);
          const openSpots = Math.max(0, (s.quantity || 1) - closedCount);
          return { slot: s, avail, openSpots };
        })
        .filter(({ slot: s, avail, openSpots }) => {
          if (jf.specialty && s.role !== jf.specialty) return false;
          if (jf.regime && s.regime !== jf.regime) return false;
          if (!matchesHeaderText && !normText(s.role).includes(qNorm)) return false;

          if (jf.startDate || jf.endDate) {
            if (s.regime === 'continuous') {
              if (jf.startDate && s.dates[0] < jf.startDate) return false;
              if (jf.endDate && s.dates[s.dates.length - 1] > jf.endDate) return false;
            } else {
              const hasDateInWindow = s.dates.some(
                (dt) => (!jf.startDate || dt >= jf.startDate) && (!jf.endDate || dt <= jf.endDate)
              );
              if (!hasDateInWindow) return false;
            }
          }

          if (user.role === 'technician') {
            if (jf.mySpecsOnly && !(user.specialties || []).includes(s.role)) return false;
            if (jf.availableOnly) {
              const canWork = s.regime === 'continuous' ? avail.allFree : avail.freeDates.length > 0;
              if (!canWork || openSpots <= 0) return false;
            }
          }

          return true;
        });

      if (matchingSlots.length === 0) return null;
      const travel =
        user.role === 'technician'
          ? estimateTravelInfo(user.homeAddress, user.district, job.location, job.district)
          : null;
      return { job, comp, compRating, matchingSlots, travel };
    })
    .filter(Boolean);

  // Categorias inteligentes para técnicos
  const techRoleCounts = {};
  if (user.role === 'technician') {
    for (const bk of store.state.bookings) {
      if (bk.technicianId === user.id && bk.status !== 'declined') {
        techRoleCounts[bk.role] = (techRoleCounts[bk.role] || 0) + 1;
      }
    }
  }
  const topRoles = Object.entries(techRoleCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([r]) => r);
  const preferredRoles = topRoles.length > 0 ? topRoles : user.specialties || [];

  const categoryFilteredEntries =
    user.role !== 'technician' || ui.jobCategory === 'all'
      ? filteredJobEntries
      : filteredJobEntries.filter(({ job, comp, matchingSlots, travel }) => {
          if (ui.jobCategory === 'near_jobs') {
            return (travel && travel.km <= 50) || job.district === user.district;
          }
          if (ui.jobCategory === 'near_companies') {
            return comp?.district === user.district || (travel && travel.km <= 50);
          }
          if (ui.jobCategory === 'recent_companies') {
            return Boolean(comp?.createdAt);
          }
          if (ui.jobCategory === 'my_top_work') {
            if (preferredRoles.length === 0) return true;
            return matchingSlots.some(({ slot }) => preferredRoles.includes(slot.role));
          }
          return true;
        });

  categoryFilteredEntries.sort((a, b) => {
    if (user.role === 'technician' && ui.jobCategory === 'near_jobs') {
      return (a.travel?.km ?? 9999) - (b.travel?.km ?? 9999) || a.job.startDate.localeCompare(b.job.startDate);
    }
    if (user.role === 'technician' && ui.jobCategory === 'recent_companies') {
      return String(b.comp?.createdAt || '').localeCompare(String(a.comp?.createdAt || ''));
    }
    if (jf.sortBy === 'days_desc') {
      return b.job.dates.length - a.job.dates.length || a.job.startDate.localeCompare(b.job.startDate);
    }
    if (jf.sortBy === 'rating_desc') {
      const ra = a.compRating.average ?? -1;
      const rb = b.compRating.average ?? -1;
      return rb - ra || a.job.startDate.localeCompare(b.job.startDate);
    }
    return a.job.startDate.localeCompare(b.job.startDate);
  });

  const finalJobEntries = categoryFilteredEntries;
  const totalMatchingSlots = finalJobEntries.reduce((sum, entry) => sum + entry.matchingSlots.length, 0);

  return `
    <section class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">${user.role === 'admin' ? 'Escalas & Vagas na Rede' : 'Vagas Abertas em Produções'}</div>
          <div class="panel-desc">${
            user.role === 'admin'
              ? 'Filtra produções, funções, distritos e regimes em toda a plataforma'
              : 'Ao entrares nas datas da empresa, envias tu o valor bruto inicial da proposta'
          }</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="count-pill">${totalMatchingSlots} vaga(s) · ${finalJobEntries.length} produção(ões)</span>
        </div>
      </div>

      ${
        user.role === 'technician'
          ? `<div style="display:flex;gap:6px;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid var(--border);background:var(--bg-subtle)">
              ${[
                { id: 'all', label: 'Todas as Vagas' },
                { id: 'near_jobs', label: 'Trabalhos perto de mim' },
                { id: 'near_companies', label: 'Empresas perto de mim' },
                { id: 'recent_companies', label: 'Empresas recentes' },
                { id: 'my_top_work', label: topRoles.length ? `O que mais faço (${topRoles[0]})` : 'Tipo de trabalho que faço' }
              ]
                .map(
                  (cat) => `<button type="button" class="spec-pill ${ui.jobCategory === cat.id ? 'on' : ''}" data-job-cat="${cat.id}">${esc(cat.label)}</button>`
                )
                .join('')}
              ${
                !user.homeAddress
                  ? `<button type="button" class="btn btn-outline btn-xs" style="margin-left:auto" data-goto="profile">Definir local de casa (tempo de viagem)</button>`
                  : `<span class="mono" style="margin-left:auto;font-size:11px;color:var(--ink-muted);align-self:center">Saída: ${esc(user.homeAddress)}</span>`
              }
            </div>`
          : ''
      }

      <div class="filter-bar">
        <div class="field" style="margin:0;flex:1 1 200px;min-width:175px">
          <label>Pesquisa</label>
          <input
            type="text"
            class="control"
            id="jflt-query"
            data-keep-focus="true"
            placeholder="Evento, empresa, recinto ou função..."
            value="${esc(jf.query)}"
          />
        </div>

        <div class="field" style="margin:0;min-width:165px">
          <label>Função / Especialidade</label>
          <select class="control" id="jflt-spec">
            <option value="">Todas as funções</option>
            ${SPECIALTIES.map((sp) => `<option value="${sp}" ${jf.specialty === sp ? 'selected' : ''}>${sp}</option>`).join('')}
          </select>
        </div>

        <div class="field" style="margin:0;min-width:125px">
          <label>Distrito</label>
          <select class="control" id="jflt-dist">
            <option value="">Todos</option>
            ${DISTRICTS.map((di) => `<option value="${di}" ${jf.district === di ? 'selected' : ''}>${di}</option>`).join('')}
          </select>
        </div>

        <div class="field" style="margin:0;min-width:142px">
          <label>Regime</label>
          <select class="control" id="jflt-regime">
            <option value="" ${jf.regime === '' ? 'selected' : ''}>Todos os regimes</option>
            <option value="continuous" ${jf.regime === 'continuous' ? 'selected' : ''}>Bloco contínuo</option>
            <option value="flexible" ${jf.regime === 'flexible' ? 'selected' : ''}>Dias flexíveis</option>
          </select>
        </div>

        <div class="field" style="margin:0">
          <label>De</label>
          <input type="date" class="control mono" id="jflt-start" value="${jf.startDate}" />
        </div>

        <div class="field" style="margin:0">
          <label>Até</label>
          <input type="date" class="control mono" id="jflt-end" value="${jf.endDate}" />
        </div>

        <div class="field" style="margin:0;width:105px">
          <label>Aval. Emp.</label>
          <select class="control mono" id="jflt-rating">
            <option value="0" ${jf.minRating == 0 ? 'selected' : ''}>Todas</option>
            <option value="3" ${jf.minRating == 3 ? 'selected' : ''}>3.0+</option>
            <option value="4" ${jf.minRating == 4 ? 'selected' : ''}>4.0+</option>
            <option value="4.5" ${jf.minRating == 4.5 ? 'selected' : ''}>4.5+</option>
          </select>
        </div>

        ${
          user.role === 'admin'
            ? `<div class="field" style="margin:0;min-width:125px">
                <label>Estado</label>
                <select class="control" id="jflt-status">
                  <option value="open" ${jf.status === 'open' ? 'selected' : ''}>Em aberto</option>
                  <option value="completed" ${jf.status === 'completed' ? 'selected' : ''}>Concluídas</option>
                  <option value="all" ${jf.status === 'all' ? 'selected' : ''}>Todas</option>
                </select>
              </div>`
            : ''
        }

        <div class="field" style="margin:0;min-width:148px">
          <label>Ordenar</label>
          <select class="control" id="jflt-sort">
            <option value="date_asc" ${jf.sortBy === 'date_asc' ? 'selected' : ''}>Data mais próxima</option>
            <option value="days_desc" ${jf.sortBy === 'days_desc' ? 'selected' : ''}>Maior duração</option>
            <option value="rating_desc" ${jf.sortBy === 'rating_desc' ? 'selected' : ''}>Melhor avaliação</option>
          </select>
        </div>

        ${
          user.role === 'technician'
            ? `<div class="filter-checks">
                <label class="filter-check">
                  <input type="checkbox" id="jflt-myspecs" ${jf.mySpecsOnly ? 'checked' : ''} />
                  <span>Minhas valências</span>
                </label>
                <label class="filter-check">
                  <input type="checkbox" id="jflt-avail" ${jf.availableOnly ? 'checked' : ''} />
                  <span>Compatível c/ agenda</span>
                </label>
              </div>`
            : ''
        }

        ${
          hasActiveJobFilters
            ? `<button type="button" class="btn btn-outline" id="jflt-reset" style="height:34px">Limpar filtros</button>`
            : ''
        }
      </div>

      ${
        finalJobEntries.length === 0
          ? `<div class="empty-filter-state">
              <span>Nenhuma vaga corresponde aos critérios de pesquisa selecionados.</span>
              ${
                hasActiveJobFilters || ui.jobCategory !== 'all'
                  ? `<button type="button" class="btn btn-outline btn-xs" id="jflt-reset-empty">Limpar filtros</button>`
                  : ''
              }
            </div>`
          : finalJobEntries
              .map(({ job, comp, compRating, matchingSlots, travel }) => {
                return `
                  <div class="job-block">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
                      <div>
                        <span style="font-weight:600;font-size:14px">${esc(job.title)}</span>
                        <span style="color:var(--ink-secondary);font-size:12.5px;margin-left:8px">${esc(comp?.name)}</span>
                        <span style="margin-left:6px">${renderScore(compRating.average, compRating.count)}</span>
                      </div>
                      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                        <span class="tech-tag">${esc(job.district)}</span>
                        ${
                          travel
                            ? `<a class="tech-tag" href="${esc(travel.mapsUrl)}" target="_blank" title="Abrir direções no Google Maps a partir de ${esc(user.homeAddress || user.district)}" style="text-decoration:none;border-color:var(--st-confirmed);color:var(--st-confirmed)">~${travel.durationLabel} de casa (${travel.km} km)</a>`
                            : ''
                        }
                        <span class="mono" style="font-size:12px;color:var(--ink-secondary)">${esc(job.location)} · ${formatDatePT(job.startDate)} → ${formatDatePT(job.endDate)} (${job.dates.length}d)${job.startTime && job.endTime ? ` · ${job.startTime}–${job.endTime}` : ''}</span>
                        <button class="btn btn-outline btn-xs" data-view-profile="${job.companyId}">Ficha Empresa</button>
                      </div>
                    </div>
                    ${job.description ? `<p style="font-size:12.5px;color:var(--ink-secondary);margin-top:6px">${esc(job.description)}</p>` : ''}

                    <div class="slot-table">
                      ${matchingSlots
                        .map(({ slot: s, avail, openSpots }) => {
                          const blockedContinuous = s.regime === 'continuous' && !avail.allFree;
                          const noSpots = openSpots <= 0;
                          return `
                            <div class="slot-line">
                              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
                                <strong style="font-size:13px">${esc(s.role)}</strong>
                                <span class="tech-tag ${s.regime}">${s.regime === 'continuous' ? 'Bloco contínuo · exige todos os dias' : 'Dias flexíveis · aceita dias parciais'}</span>
                                ${s.quantity > 1 ? `<span class="mono" style="font-size:11.5px;color:var(--ink-muted)">${openSpots}/${s.quantity} vagas</span>` : ''}
                                ${
                                  user.role === 'technician'
                                    ? `<span class="mono" style="font-size:11.5px;color:${avail.allFree ? 'var(--st-free)' : 'var(--st-option)'}">
                                        Agenda: ${avail.allFree ? 'Livre' : `${avail.freeDates.length}/${s.dates.length} dias livres`}
                                      </span>`
                                    : ''
                                }
                              </div>
                              ${
                                user.role === 'technician'
                                  ? `<button class="btn btn-solid btn-xs" data-apply-slot="${job.id}|${s.id}" ${
                                      blockedContinuous || noSpots ? 'disabled style="opacity:.4;cursor:not-allowed"' : ''
                                    }>${noSpots ? 'Vaga preenchida' : 'Entrar nas datas & propor valor'}</button>`
                                  : ''
                              }
                            </div>`;
                        })
                        .join('')}
                    </div>
                  </div>`;
              })
              .join('')
      }
    </section>
  `;
}

// ============================================================
// 4. ACORDOS & MINI-CHAT
// ============================================================
function getBookingLastActivity(b) {
  const lastMsg = b.messages && b.messages.length ? b.messages[b.messages.length - 1].createdAt : '';
  const lastProp = b.proposals && b.proposals.length ? b.proposals[b.proposals.length - 1].createdAt : '';
  return [lastMsg, lastProp, b.completedAt, b.confirmedAt, b.createdAt].filter(Boolean).sort().pop() || '';
}

function renderChatView(user) {
  const allMyBookings = store.state.bookings
    .filter((b) => b.technicianId === user.id || b.companyId === user.id)
    .sort((a, b) => getBookingLastActivity(b).localeCompare(getBookingLastActivity(a)));

  const activeTabList = allMyBookings.filter((b) => b.status === 'negotiating');
  const closedTabList = allMyBookings.filter((b) => b.status !== 'negotiating');

  if (ui.selectedBookingId) {
    const sel = allMyBookings.find((b) => b.id === ui.selectedBookingId);
    if (sel) {
      ui.chatTab = sel.status === 'negotiating' ? 'active' : 'closed';
    }
  } else if (ui.chatTab === 'active' && activeTabList.length === 0 && closedTabList.length > 0) {
    ui.chatTab = 'closed';
  }

  const visibleBookings = ui.chatTab === 'active' ? activeTabList : closedTabList;

  if (!ui.selectedBookingId || !visibleBookings.some((b) => b.id === ui.selectedBookingId)) {
    ui.selectedBookingId = visibleBookings[0]?.id || null;
  }
  const active = visibleBookings.find((b) => b.id === ui.selectedBookingId);

  if (allMyBookings.length === 0) {
    return `<div class="panel"><div class="panel-body" style="color:var(--ink-muted)">Sem processos de negociação ativos.</div></div>`;
  }

  const job = active ? store.state.jobs.find((j) => j.id === active.jobId) : null;
  const other = active ? store.getUserById(user.role === 'company' ? active.technicianId : active.companyId) : null;
  const latestProp = active ? active.proposals[active.proposals.length - 1] : null;
  const latestAcceptedBy = latestProp && Array.isArray(latestProp.acceptedBy) ? latestProp.acceptedBy : [];
  const userAcceptedLatest = latestAcceptedBy.includes(user.id);
  const canRespondProp = latestProp && latestProp.status === 'pending' && active.status === 'negotiating' && !userAcceptedLatest;
  const alreadyRated = active ? store.hasUserRatedBooking(active.id, user.id) : false;

  return `
    <div class="negotiation-pane">
      <div class="neg-sidebar">
        <div style="display:flex;gap:6px;padding:10px;border-bottom:1px solid var(--border);background:var(--bg-subtle)">
          <button type="button" class="btn ${ui.chatTab === 'active' ? 'btn-solid' : 'btn-outline'} btn-xs" style="flex:1" data-chat-tab="active">
            Em Negociação (${activeTabList.length})
          </button>
          <button type="button" class="btn ${ui.chatTab === 'closed' ? 'btn-solid' : 'btn-outline'} btn-xs" style="flex:1" data-chat-tab="closed">
            Confirmados / Concluídos (${closedTabList.length})
          </button>
        </div>
        ${
          visibleBookings.length === 0
            ? `<div style="padding:16px;font-size:12.5px;color:var(--ink-muted)">Sem conversas nesta aba.</div>`
            : visibleBookings
                .map((b) => {
                  const j = store.state.jobs.find((x) => x.id === b.jobId);
                  const o = store.getUserById(user.role === 'company' ? b.technicianId : b.companyId);
                  const lp = b.proposals[b.proposals.length - 1];
                  return `
                    <div class="neg-thread-item ${b.id === active?.id ? 'active' : ''}" data-select-booking="${b.id}">
                      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px">
                        <strong style="font-size:13px">${esc(j?.title || 'Trabalho')}</strong>
                        <span class="mono" style="font-size:12px;font-weight:600">${formatCurrency(b.agreedGrossAmount || lp?.totalGross || 0)}</span>
                      </div>
                      <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px">${esc(o?.name)} · ${esc(b.role)}</div>
                      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
                        ${renderStatusTag(b.status)}
                        <span class="mono" style="font-size:11px;color:var(--ink-muted)">${b.dates.length}D</span>
                      </div>
                    </div>`;
                })
                .join('')
        }
      </div>

      ${
        active
          ? `
        <div class="neg-main">
          <div class="neg-header">
            <div>
              <div style="font-weight:600;font-size:14px">${esc(job?.title)} · ${esc(active.role)}</div>
              <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px">
                ${esc(other?.name)} · <span class="mono">${active.dates.map(formatDatePT).join(', ')}</span> ·
                <span class="tech-tag ${active.regime}">${active.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}</span>
              </div>
              ${
                other?.phone || other?.email
                  ? `<div style="font-size:11.5px;color:var(--ink-muted);margin-top:3px;display:flex;gap:10px;flex-wrap:wrap">
                      ${other?.phone ? `<a href="tel:${esc(other.phone)}" style="color:var(--ink-secondary);text-decoration:underline" class="mono">Tel: ${esc(other.phone)}</a>` : ''}
                      ${other?.email ? `<a href="mailto:${esc(other.email)}" style="color:var(--ink-secondary);text-decoration:underline" class="mono">${esc(other.email)}</a>` : ''}
                    </div>`
                  : ''
              }
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${
                active.status === 'confirmed'
                  ? `<button class="btn btn-approve btn-xs" id="btn-mark-completed">Marcar Evento Concluído</button>
                     <a class="btn btn-outline btn-xs" target="_blank" href="${buildGoogleCalendarQuickLink({
                       title: `${job?.title} (${active.role})`,
                       startDate: active.dates[0],
                       endDate: active.dates[active.dates.length - 1],
                       location: job?.location,
                       details: `Acordo bruto: ${formatCurrency(active.agreedGrossAmount)}`
                     })}">Google Cal</a>
                     <a class="btn btn-outline btn-xs" target="_blank" href="${buildOutlookQuickLink({
                       title: `${job?.title} (${active.role})`,
                       startDate: active.dates[0],
                       endDate: active.dates[active.dates.length - 1],
                       location: job?.location,
                       details: `Acordo bruto: ${formatCurrency(active.agreedGrossAmount)}`
                     })}">Outlook</a>`
                  : ''
              }
              ${
                active.status === 'completed_event' && !alreadyRated
                  ? `<button class="btn btn-solid btn-xs" id="btn-open-rating">Avaliar (0–5 Anónimo)</button>`
                  : active.status === 'completed_event' && alreadyRated
                  ? `<span class="status-tag"><span class="dot dot-free"></span>Avaliação registada</span>`
                  : ''
              }
              ${
                active.status === 'negotiating'
                  ? `<button class="btn btn-outline btn-xs" id="btn-open-counter">Nova Contra-proposta</button>`
                  : ''
              }
            </div>
          </div>

          <div class="neg-stream">
            ${
              active.status === 'confirmed' || active.status === 'completed_event'
                ? (() => {
                    const acceptedProp = active.proposals.find((p) => p.status === 'accepted') || latestProp;
                    return `
                    <div class="quote-sheet accepted">
                      <div class="quote-head">
                        <span><strong>${active.status === 'completed_event' ? 'Ficha da Data Concluída' : 'Ficha da Data Confirmada'}</strong></span>
                        ${renderStatusTag(active.status)}
                      </div>
                      <div class="quote-lines" style="gap:8px;padding:14px">
                        <div class="quote-line">
                          <span>Evento</span>
                          <strong>${esc(job?.title || 'Trabalho')}</strong>
                        </div>
                        <div class="quote-line">
                          <span>Local / Distrito</span>
                          <span>${esc(job?.location || '—')}${job?.district ? ` · ${esc(job.district)}` : ''}</span>
                        </div>
                        <div class="quote-line">
                          <span>Datas (${active.dates.length} dia(s))</span>
                          <span class="mono">${active.dates.map(formatDatePT).join(', ')}</span>
                        </div>
                        ${
                          job?.startTime || job?.endTime
                            ? `<div class="quote-line">
                                 <span>Horário Previsto</span>
                                 <span class="mono">${esc(job?.startTime || '—')} – ${esc(job?.endTime || '—')}</span>
                               </div>`
                            : ''
                        }
                        <div class="quote-line">
                          <span>Função & Regime</span>
                          <span>${esc(active.role)} · ${active.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}</span>
                        </div>
                        <div class="quote-line">
                          <span>${user.role === 'company' ? 'Técnico Confirmado' : 'Entidade / Produtora'}</span>
                          <span><strong>${esc(other?.name || '—')}</strong></span>
                        </div>
                        ${
                          other?.phone || other?.email
                            ? `<div class="quote-line">
                                 <span>Contactos Diretos</span>
                                 <span class="mono" style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end">
                                   ${other?.phone ? `<a href="tel:${esc(other.phone)}" style="color:var(--ink);text-decoration:underline">${esc(other.phone)}</a>` : ''}
                                   ${other?.email ? `<a href="mailto:${esc(other.email)}" style="color:var(--ink);text-decoration:underline">${esc(other.email)}</a>` : ''}
                                 </span>
                               </div>`
                            : ''
                        }
                        <div class="quote-total">
                          <span>Valor Bruto Acordado</span>
                          <span class="mono">${formatCurrency(active.agreedGrossAmount || acceptedProp?.totalGross || 0)}</span>
                        </div>
                        ${
                          job?.description
                            ? `<div style="margin-top:6px;padding-top:8px;border-top:1px solid var(--border)">
                                 <div style="font-size:11px;font-weight:600;color:var(--ink-muted);text-transform:uppercase;margin-bottom:4px">Descritivo / Notas de Operação</div>
                                 <div style="font-size:12.5px;color:var(--ink-secondary);white-space:pre-line">${esc(job.description)}</div>
                               </div>`
                            : ''
                        }
                      </div>
                    </div>

                    <details style="border:1px solid var(--border);border-radius:var(--r-sm);background:var(--bg-subtle);padding:8px 12px">
                      <summary style="cursor:pointer;font-size:12px;font-weight:600;color:var(--ink-secondary)">
                        Ver histórico de negociação e mensagens (${active.messages.length})
                      </summary>
                      <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
                        ${active.messages
                          .map((m) => {
                            if (m.type === 'system') {
                              return `<div class="chat-log-line">${esc(m.text)}</div>`;
                            }
                            const isMe = m.senderId === user.id;
                            const sender = store.getUserById(m.senderId);
                            return `
                              <div class="chat-msg ${isMe ? 'mine' : 'other'}">
                                <div class="chat-meta">${esc(sender?.name)} · ${new Date(m.createdAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</div>
                                <div>${esc(m.text)}</div>
                              </div>`;
                          })
                          .join('')}
                      </div>
                    </details>`;
                  })()
                : `${active.proposals
                    .map((p) => {
                      const sender = store.getUserById(p.senderId);
                      return `
                        <div class="quote-sheet ${p.status === 'accepted' ? 'accepted' : ''}">
                          <div class="quote-head">
                            <span><strong>Proposta Comercial</strong> · ${esc(sender?.name)}</span>
                            <span class="mono" style="font-size:11px;color:var(--ink-secondary)">
                              ${
                                p.status === 'accepted'
                                  ? 'ACEITE POR AMBOS · DATA FECHADA'
                                  : p.status === 'pending'
                                  ? (p.acceptedBy || []).length === 1
                                    ? '1/2 ACEITE · AGUARDA OUTRA PARTE'
                                    : 'PENDENTE (0/2)'
                                  : p.status === 'countered'
                                  ? 'SUBSTITUÍDA'
                                  : 'RECUSADA'
                              }
                            </span>
                          </div>
                          <div class="quote-lines">
                            <div class="quote-line">
                              <span>Cachet diário (${p.daysCount} dia(s) × ${formatCurrency(p.dailyRate)})</span>
                              <span class="mono">${formatCurrency(p.dailyRate * p.daysCount)}</span>
                            </div>
                            ${(p.extras || [])
                              .map(
                                (ex) => `
                              <div class="quote-line">
                                <span>Extra: ${esc(ex.label)}</span>
                                <span class="mono">${formatCurrency(ex.amount)}</span>
                              </div>`
                              )
                              .join('')}
                            <div class="quote-total">
                              <span>Valor Bruto (pago pela entidade)</span>
                              <span class="mono">${formatCurrency(p.totalGross)}</span>
                            </div>
                            ${p.note ? `<div style="margin-top:4px;font-size:12px;color:var(--ink-muted)">Obs: ${esc(p.note)}</div>` : ''}
                          </div>
                          ${
                            canRespondProp && p.id === latestProp.id
                              ? `<div class="quote-actions">
                                   <button class="btn btn-approve btn-xs" data-accept-prop="${active.id}|${p.id}">${(p.acceptedBy || []).length === 1 ? 'Aceitar & Fechar Data' : 'Aceitar Proposta'}</button>
                                   <button class="btn btn-outline btn-xs" id="btn-counter-inline">Contra-propor</button>
                                   <button class="btn btn-danger btn-xs" data-decline-booking="${active.id}">Recusar</button>
                                 </div>`
                              : p.status === 'pending' && p.id === latestProp.id && userAcceptedLatest
                              ? `<div class="quote-actions" style="justify-content:space-between;align-items:center">
                                   <span class="mono" style="font-size:11px;color:var(--st-option)">Já aceitaste — a aguardar confirmação da outra parte.</span>
                                   <button class="btn btn-danger btn-xs" data-decline-booking="${active.id}">Recusar</button>
                                 </div>`
                              : ''
                          }
                        </div>`;
                    })
                    .join('')}

                  ${active.messages
                    .map((m) => {
                      if (m.type === 'system') {
                        return `<div class="chat-log-line">${esc(m.text)}</div>`;
                      }
                      const isMe = m.senderId === user.id;
                      const sender = store.getUserById(m.senderId);
                      return `
                        <div class="chat-msg ${isMe ? 'mine' : 'other'}">
                          <div class="chat-meta">${esc(sender?.name)} · ${new Date(m.createdAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}</div>
                          <div>${esc(m.text)}</div>
                        </div>`;
                    })
                    .join('')}`
            }
          </div>

          <form class="neg-composer" id="chat-send-form">
            <button type="button" class="btn btn-outline btn-xs" id="btn-ask-job-desc" title="Pedir descritivo do trabalho">Pedir Descritivo</button>
            <input class="control" style="flex:1" id="chat-input" placeholder="Escrever nota técnica, horários ou condições..." />
            <button class="btn btn-solid" type="submit">Enviar</button>
          </form>
        </div>`
          : ''
      }
    </div>
  `;
}

// ============================================================
// 5. EXTRATO & RELATÓRIOS DE GESTÃO
// ============================================================
function renderReportsView(user) {
  if (user.role === 'admin') {
    return `
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Registo de Emails Disparados (Exclusivo Datas Fechadas)</div>
            <div class="panel-desc">Nenhum email é enviado durante mensagens de negociação</div>
          </div>
        </div>
        <div class="table-scroll">
          <table class="ledger">
            <thead><tr><th>Data / Hora</th><th>Destinatários</th><th>Assunto</th><th class="num-col">Acordo Bruto</th></tr></thead>
            <tbody>
              ${store.state.emailLogs
                .map(
                  (e) => `<tr>
                    <td class="mono" style="font-size:12px">${new Date(e.sentAt).toLocaleString('pt-PT')}</td>
                    <td>${esc((e.to || []).join(', '))}</td>
                    <td>${esc(e.subject)}</td>
                    <td class="num-col">${formatCurrency(e.grossAmount)}</td>
                  </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  const rf = ui.reportFilters;
  const allMyBookings = store.state.bookings.filter(
    (b) => (b.technicianId === user.id || b.companyId === user.id) && b.status !== 'declined'
  );

  const yearsSet = new Set();
  const entitiesMap = new Map();
  const workTypesSet = new Set();
  for (const b of allMyBookings) {
    const dt = b.dates[0] || b.createdAt || '';
    if (dt.length >= 4) yearsSet.add(dt.slice(0, 4));
    const otherId = user.role === 'company' ? b.technicianId : b.companyId;
    const other = store.getUserById(otherId);
    if (other) entitiesMap.set(other.id, other.name);
    if (b.role) workTypesSet.add(b.role);
  }
  const yearsList = Array.from(yearsSet).sort((a, b) => b.localeCompare(a));
  const monthLabels = [
    ['01', 'Janeiro'], ['02', 'Fevereiro'], ['03', 'Março'], ['04', 'Abril'],
    ['05', 'Maio'], ['06', 'Junho'], ['07', 'Julho'], ['08', 'Agosto'],
    ['09', 'Setembro'], ['10', 'Outubro'], ['11', 'Novembro'], ['12', 'Dezembro']
  ];

  const filteredAll = allMyBookings.filter((b) => {
    const dt = b.dates[0] || b.createdAt || '';
    if (rf.year !== 'all' && !dt.startsWith(rf.year)) return false;
    if (rf.month !== 'all' && dt.slice(5, 7) !== rf.month) return false;
    const otherId = user.role === 'company' ? b.technicianId : b.companyId;
    if (rf.entity !== 'all' && otherId !== rf.entity) return false;
    if (rf.workType !== 'all' && b.role !== rf.workType) return false;
    const billSt = b.agreedBreakdown?.billing?.status || 'pending';
    if (rf.billingStatus !== 'all' && billSt !== rf.billingStatus) return false;
    return true;
  });

  const confirmedBookings = filteredAll.filter((b) => b.status === 'confirmed' || b.status === 'completed_event');
  const negotiatingBookings = filteredAll.filter((b) => b.status === 'negotiating');

  const confirmedTotal = confirmedBookings.reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);
  const completedTotal = confirmedBookings
    .filter((b) => b.status === 'completed_event')
    .reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);
  const possibleTotal = negotiatingBookings.reduce((s, b) => {
    const lp = b.proposals[b.proposals.length - 1];
    return s + Number(lp?.totalGross || 0);
  }, 0);
  const perspectiveTotal = confirmedTotal + possibleTotal;
  const totalConfirmedDays = confirmedBookings.reduce((s, b) => s + b.dates.length, 0);

  const receiptsAwaitingPayment = confirmedBookings.filter((b) => b.agreedBreakdown?.billing?.status === 'receipt_sent');
  const receiptsAwaitingSum = receiptsAwaitingPayment.reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);
  const receiptsPaidSum = confirmedBookings
    .filter((b) => b.agreedBreakdown?.billing?.status === 'paid')
    .reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);

  const breakdownByEntity = {};
  const breakdownByWork = {};
  for (const b of confirmedBookings) {
    const entKey = store.getUserById(user.role === 'company' ? b.technicianId : b.companyId)?.name || 'Entidade';
    breakdownByEntity[entKey] = (breakdownByEntity[entKey] || 0) + Number(b.agreedGrossAmount || 0);
    breakdownByWork[b.role] = (breakdownByWork[b.role] || 0) + Number(b.agreedGrossAmount || 0);
  }
  const maxEntityBar = Math.max(1, ...Object.values(breakdownByEntity));
  const maxWorkBar = Math.max(1, ...Object.values(breakdownByWork));

  const renderBillingBadge = (b) => {
    if (b.status === 'negotiating') {
      return `<span class="status-tag"><span class="dot dot-option"></span>Possível</span>`;
    }
    const bill = b.agreedBreakdown?.billing;
    if (bill?.status === 'paid') {
      return `<span class="status-tag"><span class="dot dot-free"></span>Pago${bill.receiptRef ? ` (${esc(bill.receiptRef)})` : ''}</span>`;
    }
    if (bill?.status === 'receipt_sent') {
      return `<span class="status-tag"><span class="dot dot-option"></span>Recibo enviado · Aguarda pag.${bill.receiptRef ? ` (${esc(bill.receiptRef)})` : ''}</span>`;
    }
    return `<span class="status-tag"><span class="dot dot-external"></span>Por faturar</span>`;
  };

  return `
    <section class="panel no-print">
      <div class="panel-head">
        <div>
          <div class="panel-title">Filtros do Extrato & Faturação</div>
          <div class="panel-desc">Analisa por mês, ano, entidade, tipo de trabalho e estado de pagamento</div>
        </div>
        <div style="display:flex;gap:8px">
          <button class="btn btn-outline btn-xs" id="btn-export-csv">${ICON.download} Excel (CSV)</button>
          <button class="btn btn-outline btn-xs" id="btn-export-pdf">${ICON.print} Imprimir / PDF</button>
        </div>
      </div>
      <div style="padding:8px 16px;font-size:11.5px;color:var(--ink-muted);border-bottom:1px solid var(--border);background:var(--bg-subtle)">
        <strong>Aviso Fiscal (AT):</strong> Este extrato e os respetivos ficheiros CSV/PDF são meramente informativos para controlo de gestão e <strong>não substituem a emissão de Fatura-Recibo (Recibo Verde)</strong> no Portal das Finanças ou em software certificado pela Autoridade Tributária.
      </div>
      <div class="filter-bar">
        <div class="field" style="margin:0;min-width:110px">
          <label>Ano</label>
          <select class="control mono" id="rflt-year">
            <option value="all" ${rf.year === 'all' ? 'selected' : ''}>Todos</option>
            ${yearsList.map((y) => `<option value="${y}" ${rf.year === y ? 'selected' : ''}>${y}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0;min-width:135px">
          <label>Mês</label>
          <select class="control" id="rflt-month">
            <option value="all" ${rf.month === 'all' ? 'selected' : ''}>Todos os meses</option>
            ${monthLabels.map(([m, lbl]) => `<option value="${m}" ${rf.month === m ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0;min-width:170px">
          <label>${user.role === 'company' ? 'Técnico' : 'Empresa / Entidade'}</label>
          <select class="control" id="rflt-entity">
            <option value="all" ${rf.entity === 'all' ? 'selected' : ''}>Todas</option>
            ${Array.from(entitiesMap.entries()).map(([id, name]) => `<option value="${id}" ${rf.entity === id ? 'selected' : ''}>${esc(name)}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0;min-width:165px">
          <label>Tipo de Trabalho</label>
          <select class="control" id="rflt-work">
            <option value="all" ${rf.workType === 'all' ? 'selected' : ''}>Todos os tipos</option>
            ${Array.from(workTypesSet).map((w) => `<option value="${esc(w)}" ${rf.workType === w ? 'selected' : ''}>${esc(w)}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin:0;min-width:165px">
          <label>Faturação</label>
          <select class="control" id="rflt-billing">
            <option value="all" ${rf.billingStatus === 'all' ? 'selected' : ''}>Todos</option>
            <option value="pending" ${rf.billingStatus === 'pending' ? 'selected' : ''}>Por faturar</option>
            <option value="receipt_sent" ${rf.billingStatus === 'receipt_sent' ? 'selected' : ''}>Recibo enviado / Por pagar</option>
            <option value="paid" ${rf.billingStatus === 'paid' ? 'selected' : ''}>Pago</option>
          </select>
        </div>
      </div>
    </section>

    <section class="metric-strip">
      <div class="metric-cell">
        <span class="metric-kicker"><span class="dot dot-confirmed"></span>Dinheiro Confirmado</span>
        <span class="metric-val">${formatCurrency(confirmedTotal)}</span>
        <span class="metric-sub">${confirmedBookings.length} trabalho(s) · ${totalConfirmedDays} dia(s) (${formatCurrency(completedTotal)} concluído)</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker"><span class="dot dot-option"></span>Possível Dinheiro</span>
        <span class="metric-val">${formatCurrency(possibleTotal)}</span>
        <span class="metric-sub">${negotiatingBookings.length} proposta(s) em negociação</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">Perspetiva Total</span>
        <span class="metric-val">${formatCurrency(perspectiveTotal)}</span>
        <span class="metric-sub">Confirmado + Possível</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">${user.role === 'company' ? 'Recibos por Pagar' : 'Aguarda Pagamento'}</span>
        <span class="metric-val">${formatCurrency(receiptsAwaitingSum)}</span>
        <span class="metric-sub">${receiptsAwaitingPayment.length} recibo(s) · Pago: ${formatCurrency(receiptsPaidSum)}</span>
      </div>
    </section>

    <div class="cols-2">
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Por ${user.role === 'company' ? 'Técnico' : 'Empresa / Entidade'}</div>
            <div class="panel-desc">Valores confirmados no período selecionado</div>
          </div>
        </div>
        <div class="panel-body">
          ${
            Object.keys(breakdownByEntity).length === 0
              ? `<span style="color:var(--ink-muted)">Sem movimentos confirmados.</span>`
              : Object.entries(breakdownByEntity)
                  .sort((a, b) => b[1] - a[1])
                  .map(
                    ([label, val]) => `
                    <div class="breakdown-row">
                      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(label)}</span>
                      <div class="meter"><div class="meter-fill" style="width:${Math.round((val / maxEntityBar) * 100)}%"></div></div>
                      <span class="num-col" style="font-weight:600">${formatCurrency(val)}</span>
                    </div>`
                  )
                  .join('')
          }
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Por Tipo de Trabalho</div>
            <div class="panel-desc">Distribuição por função / especialidade</div>
          </div>
        </div>
        <div class="panel-body">
          ${
            Object.keys(breakdownByWork).length === 0
              ? `<span style="color:var(--ink-muted)">Sem movimentos confirmados.</span>`
              : Object.entries(breakdownByWork)
                  .sort((a, b) => b[1] - a[1])
                  .map(
                    ([label, val]) => `
                    <div class="breakdown-row">
                      <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(label)}</span>
                      <div class="meter"><div class="meter-fill" style="width:${Math.round((val / maxWorkBar) * 100)}%"></div></div>
                      <span class="num-col" style="font-weight:600">${formatCurrency(val)}</span>
                    </div>`
                  )
                  .join('')
          }
        </div>
      </section>
    </div>

    <section class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Extrato Detalhado & Controlo de Faturação</div>
          <div class="panel-desc">${
            user.role === 'company'
              ? 'Consulta recibos enviados pelos técnicos, valores em falta e marca pagamentos efetuados'
              : 'Marca a tua faturação e envia o recibo diretamente para o email de faturação da empresa'
          }</div>
        </div>
      </div>
      <div class="table-scroll">
        <table class="ledger">
          <thead>
            <tr>
              <th>Evento</th>
              <th>${user.role === 'company' ? 'Técnico' : 'Entidade'}</th>
              <th>Tipo de Trabalho</th>
              <th>Período</th>
              <th>Estado</th>
              <th>Faturação</th>
              <th class="num-col">Valor Bruto</th>
              <th class="no-print">Ação Faturação</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredAll.length === 0
                ? `<tr><td colspan="8" style="color:var(--ink-muted);text-align:center;padding:18px">Sem registos para os filtros selecionados.</td></tr>`
                : filteredAll
                    .sort((a, b) => String(b.dates[0] || '').localeCompare(String(a.dates[0] || '')))
                    .map((b) => {
                      const job = store.state.jobs.find((j) => j.id === b.jobId);
                      const other = store.getUserById(user.role === 'company' ? b.technicianId : b.companyId);
                      const lp = b.proposals[b.proposals.length - 1];
                      const amount = b.status === 'negotiating' ? lp?.totalGross || 0 : b.agreedGrossAmount || 0;
                      const bill = b.agreedBreakdown?.billing;
                      let actionHtml = '—';
                      const pdfLinkHtml = bill?.receiptFileDataUrl
                        ? `<a class="btn btn-outline btn-xs" href="${esc(bill.receiptFileDataUrl)}" download="${esc(bill.receiptFileName || 'recibo.pdf')}" title="Descarregar PDF do recibo">${ICON.download} Recibo</a>`
                        : '';
                      const proofLinkHtml = bill?.paymentProofDataUrl
                        ? `<a class="btn btn-outline btn-xs" href="${esc(bill.paymentProofDataUrl)}" download="${esc(bill.paymentProofFileName || 'comprovativo.pdf')}" title="Descarregar comprovativo de pagamento">${ICON.download} Comprovativo</a>`
                        : '';
                      if (b.status !== 'negotiating') {
                        if (user.role === 'technician') {
                          if (!bill || bill.status === 'pending') {
                            actionHtml = `<button class="btn btn-solid btn-xs" data-open-billing="${b.id}">Enviar Recibo</button>`;
                          } else if (bill.status === 'receipt_sent') {
                            actionHtml = `<div style="display:flex;gap:6px;flex-wrap:wrap">${pdfLinkHtml}<button class="btn btn-outline btn-xs" data-open-billing="${b.id}">Ver / Reenviar</button></div>`;
                          } else {
                            actionHtml = `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${pdfLinkHtml}${proofLinkHtml}<span class="mono" style="font-size:11px;color:var(--st-free)">Liquidado</span></div>`;
                          }
                        } else {
                          if (bill?.status === 'receipt_sent') {
                            actionHtml = `<div style="display:flex;gap:6px;flex-wrap:wrap">${pdfLinkHtml}<button class="btn btn-approve btn-xs" data-mark-paid="${b.id}">Juntar Comprovativo & Pagar</button></div>`;
                          } else if (bill?.status === 'paid') {
                            actionHtml = `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">${pdfLinkHtml}${proofLinkHtml}<span class="mono" style="font-size:11px;color:var(--st-free)">Pago</span></div>`;
                          } else {
                            actionHtml = `<span class="mono" style="font-size:11px;color:var(--ink-muted)">Sem recibo</span>`;
                          }
                        }
                      }
                      return `<tr>
                        <td style="font-weight:600">${esc(job?.title || 'Trabalho')}</td>
                        <td>${esc(other?.name)}</td>
                        <td>${esc(b.role)}</td>
                        <td class="mono" style="font-size:12px">${formatDatePT(b.dates[0])} · ${b.dates.length}d</td>
                        <td>${renderStatusTag(b.status)}</td>
                        <td>${renderBillingBadge(b)}</td>
                        <td class="num-col" style="font-weight:600">${formatCurrency(amount)}</td>
                        <td class="no-print">${actionHtml}</td>
                      </tr>`;
                    })
                    .join('')
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function openBillingReceiptModal(booking, user) {
  const job = store.state.jobs.find((j) => j.id === booking.jobId);
  const company = store.getUserById(booking.companyId);
  const bill = booking.agreedBreakdown?.billing || {};
  const defaultEmail = bill.receiptEmail || company?.billingEmail || company?.email || '';

  openModal(
    `Faturação — ${job?.title || 'Trabalho'}`,
    `<form id="form-billing-receipt">
      <div style="margin-bottom:12px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--r-sm);background:var(--bg-subtle);font-size:12.5px">
        <div><strong>Entidade:</strong> ${esc(company?.name || 'Empresa')}</div>
        <div><strong>Valor Bruto Acordado:</strong> <span class="mono">${formatCurrency(booking.agreedGrossAmount || 0)}</span></div>
        <div><strong>Datas:</strong> <span class="mono">${booking.dates.map(formatDatePT).join(', ')}</span></div>
      </div>
      <div class="field">
        <label>Email de Faturação da Empresa</label>
        <input class="control" type="email" name="receiptEmail" value="${esc(defaultEmail)}" required placeholder="faturacao@empresa.pt" />
      </div>
      <div class="field">
        <label>N.º / Referência do Recibo Verde ou Fatura (opcional)</label>
        <input class="control mono" name="receiptRef" value="${esc(bill.receiptRef || '')}" placeholder="Ex.: FR 2026/042" />
      </div>
      <div class="field">
        <label>Importar PDF do Recibo (máx. 3 MB)</label>
        <input class="control" type="file" name="receiptPdf" accept="application/pdf,.pdf" />
        ${
          bill.receiptFileName && bill.receiptFileDataUrl
            ? `<div style="margin-top:6px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px">
                 <span class="mono" style="color:var(--ink-secondary)">Anexo atual: ${esc(bill.receiptFileName)}</span>
                 <a class="btn btn-outline btn-xs" href="${esc(bill.receiptFileDataUrl)}" download="${esc(bill.receiptFileName)}">${ICON.download} Descarregar PDF</a>
               </div>`
            : `<div style="margin-top:4px;font-size:11.5px;color:var(--ink-muted)">O PDF fica guardado na plataforma e disponível para a empresa no extrato.</div>`
        }
      </div>
      <div class="field">
        <label>Notas / IBAN / Link do Recibo (opcional)</label>
        <textarea class="control" rows="2" name="notes" placeholder="Ex.: Recibo emitido no Portal das Finanças. IBAN PT50...">${esc(bill.notes || '')}</textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:12px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Cancelar</button>
        <button type="submit" class="btn btn-solid">Registar "Recibo Enviado · Aguarda Pagamento"</button>
      </div>
    </form>`
  );

  document.getElementById('modal-cancel').onclick = closeModal;
  document.getElementById('form-billing-receipt').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const receiptEmail = String(fd.get('receiptEmail') || '').trim();
    const receiptRef = String(fd.get('receiptRef') || '').trim();
    const notes = String(fd.get('notes') || '').trim();
    const fileInput = e.target.querySelector('input[name="receiptPdf"]');
    const pdfFile = fileInput && fileInput.files && fileInput.files[0] ? fileInput.files[0] : null;

    let receiptFileName;
    let receiptFileDataUrl;
    if (pdfFile) {
      if (!pdfFile.name.toLowerCase().endsWith('.pdf') && pdfFile.type !== 'application/pdf') {
        showToast('Seleciona um ficheiro PDF válido (.pdf).');
        return;
      }
      if (pdfFile.size > 3 * 1024 * 1024) {
        showToast('O PDF excede o limite de 3 MB.');
        return;
      }
      receiptFileName = pdfFile.name;
      receiptFileDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Erro ao ler PDF'));
        reader.readAsDataURL(pdfFile);
      });
    }

    const res = await store.updateBookingBilling(booking.id, user.id, {
      status: 'receipt_sent',
      receiptEmail,
      receiptRef,
      notes,
      receiptFileName,
      receiptFileDataUrl
    });
    if (!res.ok) {
      showToast(res.error || 'Erro ao registar faturação.');
      return;
    }
    closeModal();
    showToast('Recibo registado nos 2 lados (Aguarda pagamento).');
    if (receiptEmail) {
      const subject = encodeURIComponent(`Recibo — ${job?.title || 'Trabalho'} (${user.name})${receiptRef ? ` [${receiptRef}]` : ''}`);
      const body = encodeURIComponent(
        `Olá ${company?.name || ''},\n\nEnvio o recibo referente ao trabalho "${job?.title || 'Trabalho'}" (${booking.role}).\nDatas: ${booking.dates.map(formatDatePT).join(', ')}\nValor Bruto: ${formatCurrency(booking.agreedGrossAmount || 0)}${receiptRef ? `\nReferência: ${receiptRef}` : ''}${notes ? `\nNotas: ${notes}` : ''}\n\nCumprimentos,\n${user.name}`
      );
      window.open(`mailto:${encodeURIComponent(receiptEmail)}?subject=${subject}&body=${body}`, '_blank');
    }
  };
}

async function computeFileSha256(arrayBuffer) {
  try {
    const hashBuf = await crypto.subtle.digest('SHA-256', arrayBuffer);
    return Array.from(new Uint8Array(hashBuf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch (_) {
    return 'hash_' + arrayBuffer.byteLength;
  }
}

async function extractPdfTextBestEffort(bytes) {
  const decoder = new TextDecoder('latin1');
  const raw = decoder.decode(bytes);
  let extracted = raw;

  if (typeof DecompressionStream !== 'undefined') {
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let match;
    let count = 0;
    while ((match = streamRegex.exec(raw)) !== null && count < 40) {
      count++;
      const str = match[1];
      const buf = new Uint8Array(str.length);
      for (let i = 0; i < str.length; i++) buf[i] = str.charCodeAt(i) & 0xff;
      try {
        const ds = new DecompressionStream('deflate');
        const writer = ds.writable.getWriter();
        writer.write(buf);
        writer.close();
        const out = await new Response(ds.readable).arrayBuffer();
        extracted += '\n' + decoder.decode(out);
      } catch (_) {}
    }
  }
  return extracted;
}

function parseAmountsFromText(text) {
  const results = [];
  const regex = /(?:€|EUR)?\s*(\d{1,3}(?:[.\s]\d{3})*(?:,\d{2})|\d+(?:[.,]\d{2}))\s*(?:€|EUR)?/gi;
  let m;
  while ((m = regex.exec(text)) !== null) {
    const rawNum = m[1].replace(/\s/g, '');
    let normalized = rawNum;
    if (rawNum.includes(',') && rawNum.includes('.')) {
      normalized = rawNum.replace(/\./g, '').replace(',', '.');
    } else if (rawNum.includes(',')) {
      normalized = rawNum.replace(',', '.');
    }
    const val = Number(normalized);
    if (Number.isFinite(val) && val > 0 && val < 1000000) {
      results.push(Number(val.toFixed(2)));
    }
  }
  return Array.from(new Set(results));
}

async function analyzePaymentProofFile(file, booking, tech) {
  const expectedAmount = Number(booking.agreedGrossAmount || 0);
  const checks = [];
  let blocked = false;
  let blockReason = '';

  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const hash = await computeFileSha256(arrayBuffer);

  // 1. Magic bytes (integridade do ficheiro)
  const isPdfMagic = bytes.length >= 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  const isPngMagic = bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isJpgMagic = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isWebpMagic =
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;

  if (!isPdfMagic && !isPngMagic && !isJpgMagic && !isWebpMagic) {
    blocked = true;
    blockReason = 'Ficheiro inválido ou com extensão falsificada (não é um PDF nem imagem válida).';
    checks.push({ ok: false, label: 'Integridade do ficheiro', detail: 'Assinatura binária inválida' });
    return { status: 'blocked', blocked, blockReason, hash, checks, detectedAmounts: [] };
  }
  checks.push({
    ok: true,
    label: 'Integridade do ficheiro',
    detail: isPdfMagic ? 'PDF válido (%PDF)' : 'Imagem válida'
  });

  // 2. Deteção de comprovativo duplicado (SHA-256)
  const duplicateBooking = store.state.bookings.find(
    (b) => b.id !== booking.id && b.agreedBreakdown?.billing?.paymentProofHash === hash
  );
  if (duplicateBooking) {
    blocked = true;
    blockReason = 'Este comprovativo já foi utilizado noutro pagamento (duplicado detetado por SHA-256).';
    checks.push({ ok: false, label: 'Unicidade (Antifraude)', detail: 'Duplicado detetado noutra marcação!' });
    return { status: 'blocked', blocked, blockReason, hash, checks, detectedAmounts: [] };
  }
  checks.push({ ok: true, label: 'Unicidade (SHA-256)', detail: 'Comprovativo único (não reutilizado)' });

  let detectedAmounts = [];
  if (isPdfMagic) {
    const rawText = await extractPdfTextBestEffort(bytes);
    const norm = normText(rawText);

    // 3. Metadados de software de edição gráfica (sinal de adulteração)
    const suspiciousTools = ['photoshop', 'canva', 'illustrator', 'gimp', 'inkscape', 'paint.net', 'figma'];
    const foundEditor = suspiciousTools.find((t) => norm.includes(t));
    if (foundEditor) {
      blocked = true;
      blockReason = `Detetado software de edição gráfica nos metadados do PDF (${foundEditor}). Envia o comprovativo original do banco.`;
      checks.push({ ok: false, label: 'Origem do PDF', detail: `Editado com ${foundEditor} (suspeito)` });
      return { status: 'blocked', blocked, blockReason, hash, checks, detectedAmounts: [] };
    }
    checks.push({ ok: true, label: 'Origem do PDF', detail: 'Sem sinais de edição gráfica nos metadados' });

    // 4. Análise de montante
    detectedAmounts = parseAmountsFromText(rawText);
    const exactMatch = detectedAmounts.some((v) => Math.abs(v - expectedAmount) <= 0.01);
    if (detectedAmounts.length > 0 && exactMatch) {
      checks.push({
        ok: true,
        label: 'Montante verificado',
        detail: `Valor ${formatCurrency(expectedAmount)} encontrado no comprovativo`
      });
    } else if (detectedAmounts.length > 0 && !exactMatch) {
      blocked = true;
      blockReason = `Montante divergente! Esperado ${formatCurrency(expectedAmount)}, mas o comprovativo apresenta: ${detectedAmounts.slice(0, 5).map(formatCurrency).join(', ')}.`;
      checks.push({
        ok: false,
        label: 'Montante verificado',
        detail: `Divergente (encontrado: ${detectedAmounts.slice(0, 4).map(formatCurrency).join(', ')})`
      });
      return { status: 'blocked', blocked, blockReason, hash, checks, detectedAmounts };
    } else {
      checks.push({
        ok: 'warn',
        label: 'Montante (PDF sem texto)',
        detail: 'PDF digitalizado/imagem — não foi possível ler texto automaticamente'
      });
    }

    // 5. Termos bancários / IBAN / Beneficiário
    const hasIban = /PT50[\s0-9]{21,28}/i.test(rawText);
    const bankKeywords = ['transferencia', 'comprovativo', 'sepa', 'mb way', 'mbway', 'ordenante', 'beneficiario', 'montante', 'iban', 'montepio', 'millennium', 'santander', 'cgd', 'novobanco', 'bpi', 'activobank', 'revolut', 'moey'];
    const hasBankTerm = bankKeywords.some((k) => norm.includes(k));
    checks.push({
      ok: hasIban || hasBankTerm ? true : 'warn',
      label: 'Elementos bancários',
      detail: hasIban ? 'IBAN PT50 detetado' : hasBankTerm ? 'Termos bancários detetados' : 'Sem termos bancários legíveis'
    });

    if (tech?.name) {
      const nameParts = normText(tech.name).split(/\s+/).filter((p) => p.length >= 3);
      const nameFound = nameParts.some((p) => norm.includes(p));
      checks.push({
        ok: nameFound ? true : 'warn',
        label: 'Beneficiário',
        detail: nameFound ? `Nome "${tech.name}" detetado` : 'Nome não detetado no texto'
      });
    }
  } else {
    checks.push({
      ok: 'warn',
      label: 'Análise de montante (Imagem)',
      detail: 'Preferível PDF original do banco para validação automática do montante'
    });
  }

  const hasWarn = checks.some((c) => c.ok === 'warn');
  return {
    status: hasWarn ? 'warning' : 'verified',
    blocked: false,
    blockReason: '',
    hash,
    checks,
    detectedAmounts
  };
}

function openPaymentProofModal(booking, user) {
  const job = store.state.jobs.find((j) => j.id === booking.jobId);
  const tech = store.getUserById(booking.technicianId);
  const expectedAmount = Number(booking.agreedGrossAmount || 0);

  openModal(
    `Comprovativo de Pagamento — ${job?.title || 'Trabalho'}`,
    `<form id="form-payment-proof">
      <div style="margin-bottom:12px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--r-sm);background:var(--bg-subtle);font-size:12.5px">
        <div><strong>Técnico:</strong> ${esc(tech?.name || 'Técnico')}</div>
        <div><strong>Valor Bruto a Pagar:</strong> <span class="mono" style="font-weight:700">${formatCurrency(expectedAmount)}</span></div>
        <div><strong>Datas:</strong> <span class="mono">${booking.dates.map(formatDatePT).join(', ')}</span></div>
      </div>

      <div class="field">
        <label>Comprovativo Bancário (PDF original recomendado, ou imagem · máx. 3 MB)</label>
        <input class="control" type="file" id="input-payment-proof" accept="application/pdf,.pdf,image/png,image/jpeg,image/webp" required />
        <div style="font-size:11.5px;color:var(--ink-muted);margin-top:4px">
          O sistema analisa automaticamente a integridade, duplicação (SHA-256), metadados de edição e o montante de ${formatCurrency(expectedAmount)}.
        </div>
      </div>

      <div id="proof-audit-result" style="margin:12px 0"></div>

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Cancelar</button>
        <button type="submit" class="btn btn-approve" id="btn-confirm-payment" disabled>Confirmar Pagamento</button>
      </div>
    </form>`
  );

  let currentFile = null;
  let currentAudit = null;
  let currentDataUrl = '';

  const fileInput = document.getElementById('input-payment-proof');
  const auditBox = document.getElementById('proof-audit-result');
  const confirmBtn = document.getElementById('btn-confirm-payment');
  document.getElementById('modal-cancel').onclick = closeModal;

  fileInput.onchange = async () => {
    const file = fileInput.files && fileInput.files[0];
    currentFile = null;
    currentAudit = null;
    currentDataUrl = '';
    confirmBtn.disabled = true;

    if (!file) {
      auditBox.innerHTML = '';
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      auditBox.innerHTML = `<div style="padding:10px;border:1px solid var(--st-danger);border-radius:var(--r-sm);color:var(--st-danger);font-size:12px">O ficheiro excede o limite de 3 MB.</div>`;
      return;
    }

    auditBox.innerHTML = `<div style="font-size:12px;color:var(--ink-muted)">A analisar comprovativo...</div>`;
    const audit = await analyzePaymentProofFile(file, booking, tech);
    currentAudit = audit;

    const borderColor = audit.blocked
      ? 'var(--st-danger)'
      : audit.status === 'verified'
      ? 'var(--st-free)'
      : 'var(--st-option)';
    const titleText = audit.blocked
      ? 'Bloqueado — Possível fraude ou divergência'
      : audit.status === 'verified'
      ? 'Comprovativo verificado automaticamente'
      : 'Verificação parcial (sem leitura automática de texto)';

    auditBox.innerHTML = `
      <div style="padding:12px;border:1px solid ${borderColor};border-radius:var(--r-sm);background:var(--bg-subtle);font-size:12px">
        <div style="font-weight:600;color:${borderColor};margin-bottom:6px">${esc(titleText)}</div>
        ${audit.blockReason ? `<div style="color:var(--st-danger);margin-bottom:8px;font-weight:500">${esc(audit.blockReason)}</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:4px">
          ${audit.checks
            .map(
              (c) => `<div>
                <span class="dot ${c.ok === true ? 'dot-free' : c.ok === false ? 'dot-danger' : 'dot-option'}"></span>
                <strong>${esc(c.label)}:</strong> <span style="color:var(--ink-secondary)">${esc(c.detail)}</span>
              </div>`
            )
            .join('')}
        </div>
      </div>`;

    if (!audit.blocked) {
      currentFile = file;
      currentDataUrl = await new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result || ''));
        r.onerror = () => reject(new Error('Erro ao ler ficheiro'));
        r.readAsDataURL(file);
      });
      confirmBtn.disabled = false;
    }
  };

  document.getElementById('form-payment-proof').onsubmit = async (e) => {
    e.preventDefault();
    if (!currentFile || !currentAudit || currentAudit.blocked) {
      showToast('Anexa um comprovativo válido antes de marcar como pago.');
      return;
    }
    confirmBtn.disabled = true;
    const res = await store.updateBookingBilling(booking.id, user.id, {
      status: 'paid',
      paymentProofFileName: currentFile.name,
      paymentProofDataUrl: currentDataUrl,
      paymentProofHash: currentAudit.hash,
      paymentProofAudit: {
        status: currentAudit.status,
        checks: currentAudit.checks,
        analyzedAt: new Date().toISOString()
      }
    });
    if (!res.ok) {
      confirmBtn.disabled = false;
      showToast(res.error || 'Erro ao confirmar pagamento.');
      return;
    }
    closeModal();
    showToast('Pagamento confirmado com comprovativo verificado e técnico notificado.');
  };
}

// ============================================================
// 6. FICHA TÉCNICA / PERFIL SIMPLES
// ============================================================
function renderProfileView(user) {
  const stats = store.getUserRatingStats(user.id);
  const history = user.role === 'technician' ? store.getTechnicianCompanyHistory(user.id, user) : [];

  return `
    <div class="split-2">
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Ficha de Perfil — ${esc(user.name)}</div>
            <div class="panel-desc">Informação direta de trabalho, sem excessos</div>
          </div>
          ${renderScore(stats.average, stats.count)}
        </div>
        <div class="panel-body">
          <form id="profile-form">
            <div class="field-grid">
              <div class="field">
                <label>Nome / Designação</label>
                <input class="control" name="name" value="${esc(user.name)}" required />
              </div>
              <div class="field">
                <label>Distrito Base</label>
                <select class="control" name="district">
                  ${DISTRICTS.map((di) => `<option value="${di}" ${user.district === di ? 'selected' : ''}>${di}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="field-grid">
              <div class="field">
                <label>Email de autenticação (não editável)</label>
                <input class="control" type="email" name="email" value="${esc(user.email)}" readonly style="opacity:.75;cursor:not-allowed" />
              </div>
              <div class="field">
                <label>${user.role === 'company' ? 'NIF' : 'Contacto Telefónico'}</label>
                <input class="control mono" name="${user.role === 'company' ? 'nif' : 'phone'}" value="${esc(user.role === 'company' ? user.nif || '' : user.phone || '')}" />
              </div>
            </div>
            ${
              user.role === 'technician'
                ? `<div class="field">
                     <label>Local de Casa / Ponto de Saída (para cálculo automático de tempo até aos eventos)</label>
                     <input class="control" name="homeAddress" placeholder="Ex.: Almada, Setúbal ou Rua da República, Porto" value="${esc(user.homeAddress || '')}" />
                   </div>`
                : `<div class="field">
                     <label>Email de Faturação da Empresa (recebe recibos enviados pelos técnicos)</label>
                     <input class="control" type="email" name="billingEmail" placeholder="${esc(user.email)}" value="${esc(user.billingEmail || '')}" />
                   </div>`
            }
            <div class="field">
              <label>Apresentação Técnica</label>
              <textarea class="control" rows="3" name="bio">${esc(user.bio || '')}</textarea>
            </div>
            <div class="field">
              <label>Referências / Material / Certificações</label>
              <textarea class="control" rows="2" name="portfolioNotes">${esc(user.portfolioNotes || '')}</textarea>
            </div>
            <div class="field">
              <label>Website ou Link de Trabalho (opcional)</label>
              <input class="control" name="portfolioLink" placeholder="https://..." value="${esc((user.portfolioLinks || [])[0] || '')}" />
            </div>
            <div class="field">
              <label>Valências / Especialidades</label>
              <div class="spec-pills" id="profile-specs">
                ${SPECIALTIES.map(
                  (sp) =>
                    `<button type="button" class="spec-pill ${(user.specialties || []).includes(sp) ? 'on' : ''}" data-spec="${sp}">${sp}</button>`
                ).join('')}
              </div>
            </div>
            ${
              user.role === 'technician'
                ? `<div style="margin:14px 0;padding:12px;border:1px solid var(--border);border-radius:var(--r-sm);background:var(--bg-subtle)">
                     <label style="display:flex;align-items:center;gap:8px;cursor:pointer;font-weight:500">
                       <input type="checkbox" name="showCompanyHistory" ${user.showCompanyHistory ? 'checked' : ''} />
                       <span>Mostrar no perfil as empresas para quem já trabalhei</span>
                     </label>
                     <div style="font-size:11.5px;color:var(--ink-muted);margin-top:4px">A agenda diária mantém sempre confidencial para quem estás a trabalhar em cada data.</div>
                   </div>`
                : ''
            }
            <button class="btn btn-solid" type="submit">Guardar Alterações</button>
          </form>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Reputação Anónima (0 a 5)</div>
            <div class="panel-desc">1 avaliação por trabalho concluído · autor sempre oculto</div>
          </div>
        </div>
        <div class="panel-body">
          <div style="margin-bottom:14px">${renderScore(stats.average, stats.count)}</div>
          ${Object.entries(stats.criteriaAvg || {})
            .map(
              ([k, v]) => `
              <div class="breakdown-row" style="grid-template-columns:130px 1fr 60px">
                <span style="text-transform:capitalize">${esc(k)}</span>
                <div class="meter"><div class="meter-fill" style="width:${Math.round((v / 5) * 100)}%"></div></div>
                <span class="num-col">${v.toFixed(1)}</span>
              </div>`
            )
            .join('')}
          ${
            user.role === 'technician'
              ? `<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border);font-size:12.5px">
                   <div style="font-weight:600;margin-bottom:4px">Histórico na Plataforma</div>
                   <div style="color:var(--ink-secondary)">${history && history.length ? history.map(esc).join(' · ') : 'Sem eventos concluídos.'}</div>
                 </div>`
              : ''
          }
        </div>
      </section>
    </div>

    <div class="cols-2" style="margin-top:14px">
      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Saída iCal — Freework para Google / Apple / Outlook</div>
            <div class="panel-desc">Subscreve o feed ou exporta ficheiro .ics</div>
          </div>
        </div>
        <div class="panel-body">
          <div style="display:flex;gap:6px;margin-bottom:10px">
            <input class="control mono" style="flex:1;font-size:11.5px" readonly value="${esc(`${window.location.origin}/api/calendar/${user.id}.ics`)}" id="ics-sub-url" />
            <button class="btn btn-outline" id="btn-copy-ics-url">Copiar URL</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-solid btn-xs" id="btn-download-ics">${ICON.download} Exportar .ics</button>
            <a class="btn btn-outline btn-xs" target="_blank" href="https://calendar.google.com/calendar/u/0/r/settings/addbyurl">Google Calendar</a>
            <a class="btn btn-outline btn-xs" target="_blank" href="https://outlook.live.com/calendar/0/addcalendar">Outlook</a>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-head">
          <div>
            <div class="panel-title">Entrada Bidirecional — Bloquear Dias Ocupados</div>
            <div class="panel-desc">Importa eventos do Google, Apple iCloud ou Outlook</div>
          </div>
        </div>
        <div class="panel-body">
          <div style="display:flex;gap:6px;margin-bottom:10px">
            <input class="control mono" style="flex:1;font-size:11.5px" placeholder="https://calendar.google.com/calendar/ical/..." id="external-ics-url" value="${esc(user.calendarSync?.externalFeedUrl || '')}" />
            <button class="btn btn-solid" id="btn-sync-ics-url">Sincronizar</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
            <label class="btn btn-outline btn-xs" style="cursor:pointer">
              Carregar ficheiro .ics
              <input type="file" accept=".ics,text/calendar" id="input-import-ics-file" style="display:none" />
            </label>
            <span class="mono" style="font-size:11px;color:var(--ink-muted)">
              ${user.calendarSync?.lastSyncAt ? `Sync: ${new Date(user.calendarSync.lastSyncAt).toLocaleString('pt-PT')}` : 'Sem feed externo ativo'}
            </span>
          </div>
        </div>
      </section>

      <section class="panel" style="grid-column:1 / -1">
        <div class="panel-head">
          <div>
            <div class="panel-title">Privacidade (RGPD), Termos & Direitos Profissionais</div>
            <div class="panel-desc">Controlo dos teus dados pessoais (Reg. UE 2016/679), DSA e ligações sindicais do setor AV</div>
          </div>
        </div>
        <div class="panel-body" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn btn-outline btn-xs" data-open-legal="terms">Termos e Condições</button>
            <button type="button" class="btn btn-outline btn-xs" data-open-legal="privacy">Política de Privacidade (RGPD)</button>
            <button type="button" class="btn btn-outline btn-xs" data-open-legal="rights">Direitos, Seguro & Sindicatos (CENA-STE / SINTTAV)</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <button type="button" class="btn btn-outline btn-xs" id="btn-export-my-data">${ICON.download} Exportar os meus dados (JSON)</button>
            <button type="button" class="btn btn-outline btn-xs" id="btn-delete-account" style="color:var(--st-danger);border-color:var(--st-danger)">Apagar a minha conta</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

// ============================================================
// 7. BACKOFFICE (MODERAÇÃO)
// ============================================================
function renderBackofficeView() {
  const techs = store.state.users.filter((u) => u.role === 'technician');
  const companies = store.state.users.filter((u) => u.role === 'company');
  const completedCount = store.state.bookings.filter((b) => b.status === 'completed_event').length;
  const totalVol = store.state.bookings
    .filter((b) => b.status === 'confirmed' || b.status === 'completed_event')
    .reduce((s, b) => s + Number(b.agreedGrossAmount || 0), 0);

  return `
    <section class="metric-strip">
      <div class="metric-cell">
        <span class="metric-kicker">Técnicos</span>
        <span class="metric-val">${techs.length}</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">Empresas</span>
        <span class="metric-val">${companies.length}</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">Eventos Concluídos</span>
        <span class="metric-val">${completedCount}</span>
      </div>
      <div class="metric-cell">
        <span class="metric-kicker">Volume Bruto Contratado</span>
        <span class="metric-val">${formatCurrency(totalVol)}</span>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Ocorrências Privadas — 3 ou Mais Avaliações Abaixo de 3 Estrelas</div>
          <div class="panel-desc">Justificações internas visíveis apenas pela administração</div>
        </div>
      </div>
      <div class="table-scroll">
        <table class="ledger">
          <thead><tr><th>Entidade / Técnico</th><th>Registo</th><th>Comentário Interno</th><th>Estado</th><th class="num-col">Ações</th></tr></thead>
          <tbody>
            ${store.state.backofficeAlerts
              .map(
                (a) => `<tr>
                  <td>
                    <strong>${esc(a.targetName)}</strong>
                    <div style="font-size:11.5px;color:var(--ink-muted)">${a.targetRole === 'company' ? 'Empresa' : 'Técnico'}</div>
                  </td>
                  <td><span class="count-pill alert">${a.lowCount}× &lt;3.0</span></td>
                  <td style="max-width:420px">${esc(a.comment)}</td>
                  <td>${a.status === 'resolved' ? '<span class="status-tag"><span class="dot dot-free"></span>Analisado</span>' : '<span class="status-tag"><span class="dot dot-danger"></span>Aberto</span>'}</td>
                  <td class="num-col">
                    <div style="display:inline-flex;gap:6px">
                      ${a.status !== 'resolved' ? `<button class="btn btn-outline btn-xs" data-resolve-alert="${a.id}">Arquivar</button>` : ''}
                      <button class="btn btn-danger btn-xs" data-suspend-user="${a.targetId}">Suspender</button>
                    </div>
                  </td>
                </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="panel">
      <div class="panel-head">
        <div>
          <div class="panel-title">Contas & Validação de NIF</div>
        </div>
      </div>
      <div class="table-scroll">
        <table class="ledger">
          <thead><tr><th>Nome</th><th>Perfil</th><th>NIF / Distrito</th><th>Média</th><th>Estado</th><th class="num-col">Controlo</th></tr></thead>
          <tbody>
            ${store.state.users
              .filter((u) => u.role !== 'admin')
              .map((u) => {
                const st = store.getUserRatingStats(u.id);
                return `<tr>
                  <td><strong>${esc(u.name)}</strong><div style="font-size:11.5px;color:var(--ink-muted)">${esc(u.email)}</div></td>
                  <td class="mono" style="font-size:11.5px">${u.role === 'company' ? 'EMPRESA' : 'TÉCNICO'}</td>
                  <td class="mono" style="font-size:12px">${u.nif ? `${esc(u.nif)} · ` : ''}${esc(u.district)}</td>
                  <td>${renderScore(st.average, st.count)}</td>
                  <td>${u.suspended ? '<span class="status-tag"><span class="dot dot-danger"></span>Suspensa</span>' : u.verified ? '<span class="status-tag"><span class="dot dot-free"></span>Validada</span>' : '<span class="status-tag"><span class="dot dot-option"></span>Pendente</span>'}</td>
                  <td class="num-col">
                    <div style="display:inline-flex;gap:6px">
                      ${!u.verified ? `<button class="btn btn-approve btn-xs" data-verify-user="${u.id}">Validar NIF</button>` : ''}
                      <button class="btn btn-danger btn-xs" data-suspend-user="${u.id}">${u.suspended ? 'Reativar' : 'Suspender'}</button>
                    </div>
                  </td>
                </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

// ============================================================
// MODAIS
// ============================================================
function openCreateJobModal(company, initialDate = null) {
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const in3 = new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10);

  let selStart = initialDate || today;
  let selEnd = initialDate || in3;
  let pickingEnd = false;
  const initDateObj = initialDate ? new Date(`${initialDate}T12:00:00`) : now;
  let viewYear = initDateObj.getFullYear();
  let viewMonth = initDateObj.getMonth();

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  openModal(
    'Novo Trabalho Multi-dia',
    `<form id="form-create-job">
      <div class="field">
        <label>Designação do Evento / Produção</label>
        <input class="control" name="title" placeholder="Ex.: Conferência Anual — Auditório Principal" required />
      </div>
      <div class="field-grid">
        <div class="field">
          <label>Recinto / Local</label>
          <input class="control" name="location" placeholder="Ex.: Centro de Congressos de Lisboa" required />
        </div>
        <div class="field">
          <label>Distrito</label>
          <select class="control" name="district">
            ${DISTRICTS.map((di) => `<option value="${di}" ${di === company.district ? 'selected' : ''}>${di}</option>`).join('')}
          </select>
        </div>
      </div>

      <div class="field-grid">
        <div class="field">
          <label>Data de Início</label>
          <input class="control mono" type="date" name="startDate" id="job-start-date" value="${selStart}" required />
        </div>
        <div class="field">
          <label>Hora de Início Prevista</label>
          <input class="control mono" type="time" name="startTime" value="09:00" required />
        </div>
      </div>

      <div class="field-grid">
        <div class="field">
          <label>Data de Fim</label>
          <input class="control mono" type="date" name="endDate" id="job-end-date" value="${selEnd}" required />
        </div>
        <div class="field">
          <label>Hora de Fim Prevista</label>
          <input class="control mono" type="time" name="endTime" value="19:00" required />
        </div>
      </div>

      <div class="mini-cal hidden" id="job-mini-cal"></div>

      <div class="field">
        <label>Notas de Operação</label>
        <textarea class="control" rows="2" name="description" placeholder="Horários previstos de carga, montagem, operação e desmontagem..."></textarea>
      </div>

      <div style="border:1px solid var(--border);border-radius:var(--r-sm);padding:12px;margin-bottom:14px;background:var(--bg-subtle)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <span style="font-size:12px;font-weight:600">Funções & Regime de Escala</span>
          <button type="button" class="btn btn-outline btn-xs" id="btn-add-slot">${ICON.plus} Função</button>
        </div>
        <div id="slots-container">${renderSlotInputRow()}</div>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Cancelar</button>
        <button type="submit" class="btn btn-solid">Publicar Escala</button>
      </div>
    </form>`
  );

  const startInput = document.getElementById('job-start-date');
  const endInput = document.getElementById('job-end-date');
  const miniCalEl = document.getElementById('job-mini-cal');

  const renderMiniCal = () => {
    const first = new Date(viewYear, viewMonth, 1);
    const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startWeekday = (first.getDay() + 6) % 7;

    let daysHtml = '';
    for (let i = 0; i < startWeekday; i++) daysHtml += `<div></div>`;
    for (let d = 1; d <= totalDays; d++) {
      const ds = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isEdge = ds === selStart || ds === selEnd;
      const inRange = selStart && selEnd && ds > selStart && ds < selEnd;
      const isToday = ds === today;
      daysHtml += `<button type="button" class="mini-cal-day ${isEdge ? 'is-edge' : ''} ${inRange ? 'in-range' : ''} ${isToday ? 'is-today' : ''}" data-mini-day="${ds}">${d}</button>`;
    }

    const dayCount = selStart && selEnd ? getDateRange(selStart, selEnd).length : 0;
    miniCalEl.innerHTML = `
      <div class="mini-cal-head">
        <button type="button" class="btn btn-outline btn-xs" id="mini-cal-prev" aria-label="Mês anterior">${ICON.chevL}</button>
        <span class="mini-cal-title">${monthNames[viewMonth]} <span class="mono">${viewYear}</span></span>
        <button type="button" class="btn btn-outline btn-xs" id="mini-cal-next" aria-label="Mês seguinte">${ICON.chevR}</button>
      </div>
      <div class="mini-cal-grid">
        <div class="mini-cal-dow">Seg</div>
        <div class="mini-cal-dow">Ter</div>
        <div class="mini-cal-dow">Qua</div>
        <div class="mini-cal-dow">Qui</div>
        <div class="mini-cal-dow">Sex</div>
        <div class="mini-cal-dow">Sáb</div>
        <div class="mini-cal-dow">Dom</div>
        ${daysHtml}
      </div>
      <div class="mini-cal-summary">
        <span>${pickingEnd ? 'Clica na data de fim' : 'Clica para escolher início e fim'}</span>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="mono">${formatDatePT(selStart)} → ${formatDatePT(selEnd)} (${dayCount}d)</span>
          <button type="button" class="btn btn-outline btn-xs" id="mini-cal-close">Fechar</button>
        </div>
      </div>
    `;

    miniCalEl.querySelector('#mini-cal-close').onclick = () => {
      miniCalEl.classList.add('hidden');
    };
    miniCalEl.querySelector('#mini-cal-prev').onclick = () => {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderMiniCal();
    };
    miniCalEl.querySelector('#mini-cal-next').onclick = () => {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderMiniCal();
    };
    miniCalEl.querySelectorAll('[data-mini-day]').forEach((btn) => {
      btn.onclick = () => {
        const ds = btn.dataset.miniDay;
        if (!pickingEnd) {
          selStart = ds;
          selEnd = ds;
          pickingEnd = true;
        } else {
          if (ds < selStart) {
            selEnd = selStart;
            selStart = ds;
          } else {
            selEnd = ds;
          }
          pickingEnd = false;
          miniCalEl.classList.add('hidden');
        }
        startInput.value = selStart;
        endInput.value = selEnd;
        renderMiniCal();
      };
    });
  };

  const openMiniCal = () => {
    miniCalEl.classList.remove('hidden');
    renderMiniCal();
  };
  startInput.addEventListener('focus', openMiniCal);
  startInput.addEventListener('click', openMiniCal);
  endInput.addEventListener('focus', openMiniCal);
  endInput.addEventListener('click', openMiniCal);

  startInput.onchange = () => {
    selStart = startInput.value;
    if (selEnd < selStart) {
      selEnd = selStart;
      endInput.value = selEnd;
    }
    const [y, m] = selStart.split('-').map(Number);
    if (y && m) { viewYear = y; viewMonth = m - 1; }
    pickingEnd = false;
    renderMiniCal();
  };
  endInput.onchange = () => {
    selEnd = endInput.value;
    if (selEnd < selStart) {
      selStart = selEnd;
      startInput.value = selStart;
    }
    pickingEnd = false;
    renderMiniCal();
  };

  renderMiniCal();

  const slotsContainer = document.getElementById('slots-container');
  document.getElementById('modal-cancel').onclick = closeModal;
  document.getElementById('btn-add-slot').onclick = () => {
    slotsContainer.insertAdjacentHTML('beforeend', renderSlotInputRow());
  };
  slotsContainer.addEventListener('click', (e) => {
    const removeBtn = e.target.closest('[data-remove-slot]');
    if (!removeBtn) return;
    const rows = slotsContainer.querySelectorAll('.slot-row');
    if (rows.length <= 1) {
      showToast('É necessária pelo menos uma função.');
      return;
    }
    removeBtn.closest('.slot-row')?.remove();
  });

  document.getElementById('form-create-job').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const slots = Array.from(document.querySelectorAll('.slot-row')).map((row) => ({
      role: row.querySelector('[data-f="role"]').value,
      quantity: Number(row.querySelector('[data-f="qty"]').value || 1),
      regime: row.querySelector('[data-f="regime"]').value,
      suggestedDailyRate: Number(row.querySelector('[data-f="rate"]').value || 150)
    }));

    const res = await store.createJob({
      companyId: company.id,
      title: fd.get('title'),
      location: fd.get('location'),
      district: fd.get('district'),
      startDate: fd.get('startDate'),
      endDate: fd.get('endDate'),
      startTime: fd.get('startTime'),
      endTime: fd.get('endTime'),
      description: fd.get('description'),
      slots
    });
    if (!res.ok) {
      showToast(res.error || 'Erro ao publicar trabalho.');
      return;
    }
    closeModal();
    showToast('Trabalho publicado.');
  };
}

function renderSlotInputRow() {
  return `
    <div class="slot-row">
      <select class="control" data-f="role">${SPECIALTIES.map((sp) => `<option value="${sp}">${sp}</option>`).join('')}</select>
      <input class="control mono" type="number" min="1" value="1" data-f="qty" title="Qtd" />
      <select class="control" data-f="regime">
        <option value="continuous">Bloco contínuo (mesmo técnico)</option>
        <option value="flexible">Dias flexíveis (pode rodar)</option>
      </select>
      <input class="control mono" type="number" min="0" value="150" data-f="rate" placeholder="€/dia" />
      <button type="button" class="btn btn-outline btn-xs slot-remove-btn" data-remove-slot title="Eliminar função" aria-label="Eliminar função">${ICON.close}</button>
    </div>`;
}

function openProposalModal({ mode, jobId, slotId, technicianId, companyId, bookingId, initiator }) {
  const isCounter = mode === 'counter';
  const existingBooking = bookingId ? store.state.bookings.find((b) => b.id === bookingId) : null;
  const latestProp = existingBooking?.proposals?.[existingBooking.proposals.length - 1] || null;
  const companyJobs = companyId ? store.state.jobs.filter((j) => j.companyId === companyId && j.status === 'open') : [];
  const job = jobId ? store.state.jobs.find((j) => j.id === jobId) : companyJobs[0];
  const slot = job && slotId ? job.slots.find((s) => s.id === slotId) : job?.slots[0];
  const daysList = existingBooking ? existingBooking.dates : slot ? slot.dates : [];
  const defaultDailyRate = isCounter && latestProp ? latestProp.dailyRate : (slot?.suggestedDailyRate || 150);
  const defaultExtraAmount = isCounter && latestProp?.extras?.[0] ? latestProp.extras[0].amount : 0;
  const defaultExtraLabel = isCounter && latestProp?.extras?.[0] ? latestProp.extras[0].label : '';

  if (!isCounter && !job) {
    showToast('Cria primeiro um trabalho antes de enviar convite.');
    return;
  }

  openModal(
    isCounter
      ? 'Contra-proposta de Valor Bruto'
      : initiator === 'company'
      ? 'Convidar Técnico — Valor Inicial da Empresa'
      : 'Entrar nas Datas — Valor Inicial do Técnico',
    `<p style="font-size:12px;color:var(--ink-secondary);margin-bottom:12px">
      Todos os montantes referem-se ao <strong>valor bruto pago pela entidade contratante</strong>.
    </p>
    <form id="form-proposal">
      ${
        !isCounter && initiator === 'company'
          ? `<div class="field">
               <label>Trabalho & Vaga</label>
               <select class="control" id="prop-job-slot">
                 ${companyJobs
                   .flatMap((j) =>
                     j.slots.map(
                       (s) =>
                         `<option value="${j.id}|${s.id}">${esc(j.title)} · ${esc(s.role)} (${s.dates.length}d · ${
                           s.regime === 'continuous' ? 'Contínuo' : 'Flexível'
                         })</option>`
                     )
                   )
                   .join('')}
               </select>
             </div>`
          : ''
      }
      ${
        !isCounter && slot && slot.regime === 'flexible'
          ? `<div class="field">
               <label>Dias selecionados (vaga flexível)</label>
               <div class="spec-pills">
                 ${daysList
                   .map(
                     (dt) =>
                       `<label class="spec-pill on" style="display:inline-flex;align-items:center;gap:5px">
                          <input type="checkbox" name="flexDates" value="${dt}" checked /> ${formatDatePT(dt)}
                        </label>`
                   )
                   .join('')}
               </div>
             </div>`
          : ''
      }
      <div class="field-grid">
        <div class="field">
          <label>Cachet Diário Bruto (€)</label>
          <input class="control mono" type="number" min="0" step="5" name="dailyRate" value="${defaultDailyRate}" required />
        </div>
        <div class="field">
          <label>Valor de Extras (€ opcional)</label>
          <input class="control mono" type="number" min="0" step="5" name="extraAmount" value="${defaultExtraAmount}" />
        </div>
      </div>
      <div class="field-grid">
        <div class="field">
          <label>Descrição dos Extras</label>
          <input class="control" name="extraLabel" value="${esc(defaultExtraLabel)}" placeholder="Ex.: Km / Per diem / Horas extra" />
        </div>
        <div class="field">
          <label>Observação</label>
          <input class="control" name="note" placeholder="Condições da proposta" />
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Cancelar</button>
        <button type="submit" class="btn btn-solid">Submeter Proposta</button>
      </div>
    </form>`
  );

  document.getElementById('modal-cancel').onclick = closeModal;
  document.getElementById('form-proposal').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const extraAmt = Number(fd.get('extraAmount') || 0);
    const extras = extraAmt > 0 ? [{ label: fd.get('extraLabel') || 'Extras acordados', amount: extraAmt }] : [];
    const payload = {
      mode: extras.length > 0 ? 'itemized' : 'daily',
      dailyRate: Number(fd.get('dailyRate') || 0),
      extras,
      note: fd.get('note') || ''
    };

    if (isCounter) {
      const u = store.getCurrentUser();
      const res = await store.sendCounterProposal(bookingId, u.id, u.role, payload);
      if (!res.ok) {
        showToast(res.error || 'Erro ao enviar contra-proposta.');
        return;
      }
      closeModal();
      showToast('Contra-proposta registada.');
      return;
    }

    let finalJobId = jobId;
    let finalSlotId = slotId;
    const sel = document.getElementById('prop-job-slot');
    if (sel) [finalJobId, finalSlotId] = sel.value.split('|');

    const flexDates = fd.getAll('flexDates');
    const res = await store.startBooking({
      jobId: finalJobId,
      slotId: finalSlotId,
      technicianId,
      initiator,
      selectedDates: flexDates.length ? flexDates : undefined,
      proposal: payload
    });
    if (!res.ok) {
      showToast(res.error || 'Erro ao submeter proposta.');
      return;
    }
    closeModal();
    ui.selectedBookingId = res.booking.id;
    ui.tab = 'chat';
    render();
    showToast('Proposta enviada.');
  };
}

function openRatingModal(booking, currentUser) {
  const targetId = currentUser.role === 'company' ? booking.technicianId : booking.companyId;
  const target = store.getUserById(targetId);
  const targetRole = target.role;
  const currentLowCount = store.getUserRatingStats(targetId).lowCount;

  const criteriaDefs =
    targetRole === 'technician'
      ? [
          { key: 'tecnica', label: 'Competência Técnica' },
          { key: 'pontualidade', label: 'Pontualidade e Rigor' },
          { key: 'postura', label: 'Trabalho em Equipa' }
        ]
      : [
          { key: 'organizacao', label: 'Organização Técnica' },
          { key: 'condicoes', label: 'Condições de Trabalho' },
          { key: 'comunicacao', label: 'Clareza e Cumprimento' }
        ];

  openModal(
    `Avaliação Anónima — ${target.name}`,
    `<p style="font-size:12px;color:var(--ink-secondary);margin-bottom:14px">
      Avaliação 100% anónima (ninguém vê o autor) e limitada a 1 registo por evento concluído.
    </p>
    <form id="form-rating">
      ${criteriaDefs
        .map(
          (c) => `
          <div class="field">
            <div style="display:flex;justify-content:space-between">
              <label>${c.label}</label>
              <span class="mono" style="font-size:12px" data-val-for="${c.key}">4.5 / 5.0</span>
            </div>
            <input type="range" min="0" max="5" step="0.5" value="4.5" name="${c.key}" class="rating-slider" style="width:100%" />
          </div>`
        )
        .join('')}

      <div id="backoffice-comment-wrap" style="display:none;padding:12px;border:1px solid var(--st-danger);border-radius:var(--r-sm);margin-bottom:12px">
        <label style="display:block;font-size:12px;font-weight:600;color:var(--st-danger);margin-bottom:6px">
          3.ª avaliação inferior a 3 estrelas — Relatório interno para o Backoffice
        </label>
        <textarea class="control" style="width:100%" rows="3" name="backofficeComment" placeholder="Descreve o motivo. Visível exclusivamente pela administração no Backoffice."></textarea>
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Cancelar</button>
        <button type="submit" class="btn btn-solid">Confirmar Avaliação</button>
      </div>
    </form>`
  );

  document.getElementById('modal-cancel').onclick = closeModal;

  const checkLowTrigger = () => {
    const sliders = Array.from(document.querySelectorAll('.rating-slider'));
    const avg = sliders.reduce((s, el) => s + Number(el.value), 0) / sliders.length;
    document.getElementById('backoffice-comment-wrap').style.display =
      avg < 3 && currentLowCount + 1 >= 3 ? 'block' : 'none';
  };

  document.querySelectorAll('.rating-slider').forEach((sl) => {
    sl.oninput = () => {
      document.querySelector(`[data-val-for="${sl.name}"]`).textContent = `${Number(sl.value).toFixed(1)} / 5.0`;
      checkLowTrigger();
    };
  });

  document.getElementById('form-rating').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const criteria = {};
    for (const c of criteriaDefs) criteria[c.key] = Number(fd.get(c.key));
    const res = await store.submitRating({
      bookingId: booking.id,
      targetId,
      targetRole,
      raterId: currentUser.id,
      criteria,
      backofficeComment: fd.get('backofficeComment') || ''
    });
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    closeModal();
    showToast('Avaliação registada.');
  };
}

function openCalendarDayModal(user, dateStr) {
  if (user.role === 'company') {
    const dayBookings = store.state.bookings.filter(
      (b) => b.companyId === user.id && b.dates.includes(dateStr) && b.status !== 'declined'
    );
    const bookedJobIds = new Set(dayBookings.map((b) => b.jobId));
    const openJobs = store.state.jobs.filter(
      (j) => j.companyId === user.id && j.dates.includes(dateStr) && !bookedJobIds.has(j.id)
    );

    if (dayBookings.length === 0 && openJobs.length === 0) {
      openCreateJobModal(user, dateStr);
      return;
    }

    openModal(
      `Trabalhos — ${formatDatePT(dateStr)}`,
      `<div style="margin-bottom:14px">
        ${dayBookings
          .map((b) => {
            const job = store.state.jobs.find((j) => j.id === b.jobId);
            const tech = store.getUserById(b.technicianId);
            const latestProp = b.proposals[b.proposals.length - 1];
            return `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:8px">
                <div>
                  <div style="font-weight:600;font-size:13px">${esc(job?.title || 'Trabalho')} · ${esc(b.role)}</div>
                  <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px">${esc(tech?.name || 'Técnico')} · <span class="mono">${formatCurrency(b.agreedGrossAmount || latestProp?.totalGross || 0)}</span></div>
                  <div style="margin-top:5px">${renderStatusTag(b.status)}</div>
                </div>
                <button class="btn btn-outline btn-xs" data-cal-open-booking="${b.id}">${b.status === 'negotiating' ? 'Ver Negociação' : 'Ver Detalhes da Data'}</button>
              </div>`;
          })
          .join('')}
        ${openJobs
          .map(
            (j) => `
              <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:8px">
                <div>
                  <div style="font-weight:600;font-size:13px">${esc(j.title)}</div>
                  <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px">${esc(j.location || j.district || '')}${j.startTime ? ` · <span class="mono">${j.startTime}</span>` : ''}</div>
                  <div style="margin-top:5px"><span class="status-tag"><span class="dot dot-option"></span>Em aberto</span></div>
                </div>
                <button class="btn btn-outline btn-xs" data-cal-open-jobs="1">Ver Trabalho</button>
              </div>`
          )
          .join('')}
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--border);padding-top:12px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Fechar</button>
        <button type="button" class="btn btn-solid" id="btn-cal-add-job">${ICON.plus} Novo Trabalho nesta data</button>
      </div>`
    );

    document.getElementById('modal-cancel').onclick = closeModal;
    document.getElementById('btn-cal-add-job').onclick = () => {
      closeModal();
      openCreateJobModal(user, dateStr);
    };
    document.querySelectorAll('[data-cal-open-booking]').forEach((btn) => {
      btn.onclick = () => {
        ui.selectedBookingId = btn.dataset.calOpenBooking;
        ui.tab = 'chat';
        closeModal();
        render();
      };
    });
    document.querySelectorAll('[data-cal-open-jobs]').forEach((btn) => {
      btn.onclick = () => {
        ui.tab = 'jobs';
        closeModal();
        render();
      };
    });
    return;
  }

  const dayBookings = store.state.bookings.filter(
    (b) => b.technicianId === user.id && b.dates.includes(dateStr) && b.status !== 'declined'
  );
  const dayEvents = store.state.calendarEvents.filter(
    (e) => e.userId === user.id && e.date === dateStr && !e.bookingId
  );

  openModal(
    `Agenda — ${formatDatePT(dateStr)}`,
    `${
      dayBookings.length > 0 || dayEvents.length > 0
        ? `<div style="margin-bottom:14px">
             ${dayBookings
               .map((b) => {
                 const job = store.state.jobs.find((j) => j.id === b.jobId);
                 const company = store.getUserById(b.companyId);
                 const latestProp = b.proposals[b.proposals.length - 1];
                 return `
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:6px">
                   <div>
                     <div style="font-weight:600;font-size:12.5px">${esc(job?.title || 'Trabalho')} · ${esc(b.role)}</div>
                     <div style="font-size:11.5px;color:var(--ink-secondary)">${esc(company?.name || '')} · <span class="mono">${formatCurrency(b.agreedGrossAmount || latestProp?.totalGross || 0)}</span></div>
                     <div style="margin-top:4px">${renderStatusTag(b.status)}</div>
                   </div>
                   <button class="btn btn-outline btn-xs" data-cal-open-booking="${b.id}">${b.status === 'negotiating' ? 'Ver Negociação' : 'Ver Detalhes da Data'}</button>
                 </div>`;
               })
               .join('')}
             ${dayEvents
               .map(
                 (ev) => `
               <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid var(--border);border-radius:var(--r-sm);margin-bottom:6px">
                 <div>
                   <div style="font-weight:600;font-size:12.5px">${esc(ev.title)}</div>
                   <div class="mono" style="font-size:11px;color:var(--ink-muted)">${ev.grossAmount ? formatCurrency(ev.grossAmount) : 'Bloqueio de data'}</div>
                 </div>
                 <button class="btn btn-danger btn-xs" data-del-cal="${ev.id}">Apagar</button>
               </div>`
               )
               .join('')}
           </div>`
        : `<p style="font-size:12px;color:var(--ink-secondary);margin-bottom:12px">Data livre.</p>`
    }
    <form id="form-cal-day" style="border-top:1px solid var(--border);padding-top:12px">
      <div class="field-grid">
        <div class="field">
          <label>Descrição (Bloqueio / Indisponibilidade)</label>
          <input class="control" name="title" placeholder="Ex.: Folga ou Indisponível" required />
        </div>
        <div class="field">
          <label>Data Final</label>
          <input class="control mono" type="date" name="endDate" value="${dateStr}" />
        </div>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px">
        <button type="button" class="btn btn-outline" id="modal-cancel">Fechar</button>
        <button type="submit" class="btn btn-solid">Bloquear Data</button>
      </div>
    </form>`
  );

  document.getElementById('modal-cancel').onclick = closeModal;
  document.querySelectorAll('[data-cal-open-booking]').forEach((btn) => {
    btn.onclick = () => {
      const bId = btn.dataset.calOpenBooking;
      const bk = store.state.bookings.find((x) => x.id === bId);
      if (bk && bk.status !== 'negotiating') {
        ui.highlightBookingId = bId;
        ui.tab = 'dashboard';
      } else {
        ui.selectedBookingId = bId;
        ui.tab = 'chat';
      }
      closeModal();
      render();
    };
  });
  document.querySelectorAll('[data-del-cal]').forEach((btn) => {
    btn.onclick = async () => {
      await store.removeCalendarEvent(btn.dataset.delCal);
      closeModal();
      showToast('Registo eliminado.');
    };
  });
  document.getElementById('form-cal-day').onsubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await store.addManualCalendarEvent({
      userId: user.id,
      startDate: dateStr,
      endDate: fd.get('endDate') || dateStr,
      status: 'unavailable',
      title: fd.get('title')
    });
    if (!res.ok) {
      showToast(res.error || 'Erro ao atualizar agenda.');
      return;
    }
    closeModal();
    showToast('Agenda atualizada.');
  };
}

function openPublicProfileModal(targetId, viewer) {
  const u = store.getUserById(targetId);
  if (!u) return;
  const stats = store.getUserRatingStats(u.id);
  const history = u.role === 'technician' ? store.getTechnicianCompanyHistory(u.id, viewer) : null;

  openModal(
    u.name,
    `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">
      <span class="tech-tag">${u.role === 'company' ? 'Empresa AV' : 'Técnico'}</span>
      <span style="font-size:12px;color:var(--ink-secondary)">${esc(u.district)}</span>
      ${renderScore(stats.average, stats.count)}
    </div>
    <p style="font-size:13px;margin-bottom:10px">${esc(u.bio || 'Sem notas.')}</p>
    ${u.portfolioNotes ? `<p style="font-size:12px;color:var(--ink-secondary);margin-bottom:10px"><strong>Referências:</strong> ${esc(u.portfolioNotes)}</p>` : ''}
    ${(u.portfolioLinks || []).length ? `<p style="font-size:12px;margin-bottom:12px"><a href="${esc(u.portfolioLinks[0])}" target="_blank" style="color:var(--ink)">${esc(u.portfolioLinks[0])}</a></p>` : ''}
    <div class="spec-pills" style="margin-bottom:14px">${(u.specialties || []).map((sp) => `<span class="spec-pill on">${esc(sp)}</span>`).join('')}</div>
    ${
      u.role === 'technician'
        ? `<div style="padding:10px;border:1px solid var(--border);border-radius:var(--r-sm);font-size:12px;color:var(--ink-secondary)">
             ${
               history === null
                 ? 'Histórico de empresas reservado pelo técnico.'
                 : history.length > 0
                 ? `Empresas anteriores: <strong>${history.map(esc).join(', ')}</strong>`
                 : 'Sem histórico público na plataforma.'
             }
           </div>`
        : ''
    }`
  );
}

// ============================================================
// EVENTOS
// ============================================================
function bindGlobalEvents(user) {
  const handleSignOut = async () => {
    ui.selectedBookingId = null;
    ui.authError = '';
    ui.authMessage = '';
    await store.signOut();
  };
  const btnSignOut = document.getElementById('btn-sign-out');
  const btnSignOutTop = document.getElementById('btn-sign-out-top');
  if (btnSignOut) btnSignOut.onclick = handleSignOut;
  if (btnSignOutTop) btnSignOutTop.onclick = handleSignOut;

  document.querySelectorAll('[data-open-legal]').forEach((el) => {
    el.onclick = (e) => {
      e.preventDefault();
      openLegalModal(el.dataset.openLegal || 'terms');
    };
  });

  const btnExportMyData = document.getElementById('btn-export-my-data');
  if (btnExportMyData) {
    btnExportMyData.onclick = () => {
      const payload = store.exportPersonalData();
      if (!payload) return;
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `freework-dados-pessoais-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Dados pessoais exportados em JSON (Art. 20.º RGPD).');
    };
  }

  const btnDeleteAccount = document.getElementById('btn-delete-account');
  if (btnDeleteAccount) {
    btnDeleteAccount.onclick = async () => {
      const ok1 = window.confirm(
        'Tens a certeza que queres apagar a tua conta Freework? Os teus dados pessoais e agenda serão eliminados/anonimizados de forma irreversível (Art. 17.º RGPD).'
      );
      if (!ok1) return;
      const typed = window.prompt('Escreve APAGAR para confirmar a eliminação definitiva da conta:');
      if (String(typed || '').trim().toUpperCase() !== 'APAGAR') {
        showToast('Eliminação cancelada.');
        return;
      }
      const res = await store.deleteOwnAccount();
      if (!res.ok) {
        showToast(res.error || 'Erro ao apagar conta.');
      } else {
        showToast('Conta eliminada com sucesso.');
      }
    };
  }

  const btnTheme = document.getElementById('btn-theme');
  if (btnTheme) {
    btnTheme.onclick = () => {
      ui.theme = ui.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', ui.theme);
      localStorage.setItem('freework_theme', ui.theme);
      render();
    };
  }

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.onclick = () => {
      ui.tab = btn.dataset.tab;
      render();
    };
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.onclick = () => {
      ui.tab = btn.dataset.goto;
      render();
    };
  });

  const btnNotifs = document.getElementById('btn-notifs');
  if (btnNotifs) {
    btnNotifs.onclick = () => {
      const list = store.state.notifications.filter((n) => n.userId === user.id);
      store.markNotificationsRead(user.id);
      openModal(
        'Avisos de Operação',
        list.length === 0
          ? `<p style="color:var(--ink-muted)">Sem avisos registados.</p>`
          : list
              .slice(0, 15)
              .map(
                (n) => `<button type="button" class="notif-item-btn" data-notif-id="${esc(n.id)}" style="width:100%;text-align:left;background:transparent;border:0;border-bottom:1px solid var(--border);padding:10px 6px;cursor:pointer;display:block;color:inherit">
                  <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px">
                    <span style="font-weight:600;font-size:12.5px">${esc(n.title)}</span>
                    <span class="mono" style="font-size:10.5px;color:var(--ink-muted)">Abrir →</span>
                  </div>
                  <div style="font-size:12px;color:var(--ink-secondary);margin-top:2px">${esc(n.body)}</div>
                </button>`
              )
              .join('')
      );

      document.querySelectorAll('[data-notif-id]').forEach((btn) => {
        btn.onclick = () => {
          const notif = list.find((x) => x.id === btn.dataset.notifId);
          closeModal();
          if (!notif) return;
          const text = normText(`${notif.title} ${notif.body}`);

          if (text.includes('recibo') || text.includes('pagamento') || text.includes('fatur')) {
            ui.tab = 'reports';
            render();
            return;
          }

          const myBks = store.state.bookings.filter(
            (b) => b.technicianId === user.id || b.companyId === user.id
          );
          const matchedBk = myBks.find((b) => {
            const j = store.state.jobs.find((x) => x.id === b.jobId);
            return j && j.title && text.includes(normText(j.title));
          });

          if (matchedBk) {
            ui.selectedBookingId = matchedBk.id;
            ui.chatTab = matchedBk.status === 'negotiating' ? 'active' : 'closed';
            ui.tab = 'chat';
            render();
            return;
          }

          if (text.includes('proposta') || text.includes('mensagem') || text.includes('negoci') || text.includes('convite') || text.includes('confirmad') || text.includes('fechad')) {
            ui.tab = 'chat';
            render();
            return;
          }

          ui.tab = 'calendar';
          render();
        };
      });
    };
  }

  const btnTopJob = document.getElementById('btn-top-create-job');
  if (btnTopJob) btnTopJob.onclick = () => openCreateJobModal(user);

  const btnTopBlock = document.getElementById('btn-top-block-date');
  if (btnTopBlock) btnTopBlock.onclick = () => openCalendarDayModal(user, new Date().toISOString().slice(0, 10));

  const btnPush = document.getElementById('btn-enable-push');
  if (btnPush) {
    btnPush.onclick = async () => {
      if (typeof Notification === 'undefined') {
        showToast('Notificações não suportadas neste navegador.');
        return;
      }
      const perm = await Notification.requestPermission();
      showToast(perm === 'granted' ? 'Alertas Push ativos.' : 'Permissão negada.');
    };
  }
}

function bindTabEvents(user) {
  document.querySelectorAll('[data-open-booking]').forEach((el) => {
    el.onclick = () => {
      ui.selectedBookingId = el.dataset.openBooking;
      ui.tab = 'chat';
      render();
    };
  });

  document.querySelectorAll('[data-goto-service-sheet]').forEach((el) => {
    el.onclick = () => {
      ui.highlightBookingId = el.dataset.gotoServiceSheet;
      ui.tab = 'dashboard';
      render();
    };
  });

  document.querySelectorAll('[data-job-cat]').forEach((btn) => {
    btn.onclick = () => {
      ui.jobCategory = btn.dataset.jobCat;
      render();
    };
  });

  document.querySelectorAll('[data-chat-tab]').forEach((btn) => {
    btn.onclick = () => {
      ui.chatTab = btn.dataset.chatTab;
      ui.selectedBookingId = null;
      render();
    };
  });

  const bindReportFilter = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.onchange = () => {
      ui.reportFilters[key] = el.value;
      render();
    };
  };
  bindReportFilter('rflt-year', 'year');
  bindReportFilter('rflt-month', 'month');
  bindReportFilter('rflt-entity', 'entity');
  bindReportFilter('rflt-work', 'workType');
  bindReportFilter('rflt-billing', 'billingStatus');

  document.querySelectorAll('[data-open-billing]').forEach((btn) => {
    btn.onclick = () => {
      const bk = store.state.bookings.find((b) => b.id === btn.dataset.openBilling);
      if (bk) openBillingReceiptModal(bk, user);
    };
  });

  document.querySelectorAll('[data-mark-paid]').forEach((btn) => {
    btn.onclick = () => {
      const bk = store.state.bookings.find((b) => b.id === btn.dataset.markPaid);
      if (bk) openPaymentProofModal(bk, user);
    };
  });

  document.querySelectorAll('[data-view-profile]').forEach((el) => {
    el.onclick = () => openPublicProfileModal(el.dataset.viewProfile, user);
  });

  const prev = document.getElementById('cal-prev');
  const next = document.getElementById('cal-next');
  const today = document.getElementById('cal-today');
  if (prev) prev.onclick = () => { ui.calMonth--; if (ui.calMonth < 0) { ui.calMonth = 11; ui.calYear--; } render(); };
  if (next) next.onclick = () => { ui.calMonth++; if (ui.calMonth > 11) { ui.calMonth = 0; ui.calYear++; } render(); };
  if (today) today.onclick = () => { const n = new Date(); ui.calYear = n.getFullYear(); ui.calMonth = n.getMonth(); render(); };

  document.querySelectorAll('[data-cal-day]').forEach((el) => {
    el.onclick = () => openCalendarDayModal(user, el.dataset.calDay);
  });

  const btnCopyUrl = document.getElementById('btn-copy-ics-url');
  if (btnCopyUrl) {
    btnCopyUrl.onclick = () => {
      navigator.clipboard?.writeText(document.getElementById('ics-sub-url').value);
      showToast('URL iCal copiado.');
    };
  }

  const btnDlIcs = document.getElementById('btn-download-ics');
  if (btnDlIcs) {
    btnDlIcs.onclick = () => {
      downloadICSFile(user, store.state.calendarEvents);
      showToast('Ficheiro .ics exportado.');
    };
  }

  const fileIcs = document.getElementById('input-import-ics-file');
  if (fileIcs) {
    fileIcs.onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      importExternalICS(user, await f.text());
    };
  }

  const btnSyncUrl = document.getElementById('btn-sync-ics-url');
  if (btnSyncUrl) {
    btnSyncUrl.onclick = async () => {
      const url = document.getElementById('external-ics-url').value.trim();
      if (!url) {
        showToast('Indica um endereço iCal válido.');
        return;
      }
      try {
        const res = await fetch('/api/calendar/import-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url })
        });
        const data = await res.json();
        if (!data.ok) {
          showToast(data.error || 'Erro ao ler feed.');
          return;
        }
        store.updateProfile(user.id, {
          calendarSync: { ...(user.calendarSync || {}), externalFeedUrl: url, lastSyncAt: new Date().toISOString() }
        });
        importExternalICS(user, data.icsText);
      } catch (_) {
        showToast('Em modo estático (GitHub Pages), usa o botão "Carregar ficheiro .ics".');
      }
    };
  }

  const btnCreateMain = document.getElementById('btn-create-job-main');
  if (btnCreateMain) btnCreateMain.onclick = () => openCreateJobModal(user);

  const fltStart = document.getElementById('flt-start');
  if (fltStart) {
    fltStart.onchange = () => { ui.searchFilters.startDate = fltStart.value; render(); };
    document.getElementById('flt-end').onchange = (e) => { ui.searchFilters.endDate = e.target.value; render(); };
    document.getElementById('flt-spec').onchange = (e) => { ui.searchFilters.specialty = e.target.value; render(); };
    document.getElementById('flt-dist').onchange = (e) => { ui.searchFilters.district = e.target.value; render(); };
    document.getElementById('flt-rating').onchange = (e) => { ui.searchFilters.minRating = Number(e.target.value); render(); };
    document.getElementById('flt-fav').onchange = (e) => { ui.searchFilters.favoritesOnly = e.target.checked; render(); };
  }

  const cfltQuery = document.getElementById('cflt-query');
  if (cfltQuery) {
    cfltQuery.oninput = (e) => { ui.companyJobFilters.query = e.target.value; render(); };
    document.getElementById('cflt-spec').onchange = (e) => { ui.companyJobFilters.specialty = e.target.value; render(); };
    document.getElementById('cflt-regime').onchange = (e) => { ui.companyJobFilters.regime = e.target.value; render(); };
    document.getElementById('cflt-state').onchange = (e) => { ui.companyJobFilters.slotState = e.target.value; render(); };
  }
  const resetCompanyFilters = () => {
    ui.companyJobFilters = createDefaultCompanyJobFilters();
    render();
  };
  const cfltReset = document.getElementById('cflt-reset');
  const cfltResetEmpty = document.getElementById('cflt-reset-empty');
  if (cfltReset) cfltReset.onclick = resetCompanyFilters;
  if (cfltResetEmpty) cfltResetEmpty.onclick = resetCompanyFilters;

  const jfltQuery = document.getElementById('jflt-query');
  if (jfltQuery) {
    jfltQuery.oninput = (e) => { ui.jobFilters.query = e.target.value; render(); };
    document.getElementById('jflt-spec').onchange = (e) => { ui.jobFilters.specialty = e.target.value; render(); };
    document.getElementById('jflt-dist').onchange = (e) => { ui.jobFilters.district = e.target.value; render(); };
    document.getElementById('jflt-regime').onchange = (e) => { ui.jobFilters.regime = e.target.value; render(); };
    document.getElementById('jflt-start').onchange = (e) => { ui.jobFilters.startDate = e.target.value; render(); };
    document.getElementById('jflt-end').onchange = (e) => { ui.jobFilters.endDate = e.target.value; render(); };
    document.getElementById('jflt-rating').onchange = (e) => { ui.jobFilters.minRating = Number(e.target.value); render(); };
    document.getElementById('jflt-sort').onchange = (e) => { ui.jobFilters.sortBy = e.target.value; render(); };

    const jfltStatus = document.getElementById('jflt-status');
    if (jfltStatus) jfltStatus.onchange = (e) => { ui.jobFilters.status = e.target.value; render(); };

    const jfltMySpecs = document.getElementById('jflt-myspecs');
    if (jfltMySpecs) jfltMySpecs.onchange = (e) => { ui.jobFilters.mySpecsOnly = e.target.checked; render(); };

    const jfltAvail = document.getElementById('jflt-avail');
    if (jfltAvail) jfltAvail.onchange = (e) => { ui.jobFilters.availableOnly = e.target.checked; render(); };
  }
  const resetJobFilters = () => {
    ui.jobFilters = createDefaultJobFilters();
    render();
  };
  const jfltReset = document.getElementById('jflt-reset');
  const jfltResetEmpty = document.getElementById('jflt-reset-empty');
  if (jfltReset) jfltReset.onclick = resetJobFilters;
  if (jfltResetEmpty) jfltResetEmpty.onclick = resetJobFilters;

  document.querySelectorAll('[data-toggle-fav]').forEach((btn) => {
    btn.onclick = async () => {
      await store.toggleFavoriteTech(user.id, btn.dataset.toggleFav);
      showToast('Favoritos atualizados.');
    };
  });

  document.querySelectorAll('[data-invite-tech]').forEach((btn) => {
    btn.onclick = () =>
      openProposalModal({
        mode: 'new',
        companyId: user.id,
        technicianId: btn.dataset.inviteTech,
        initiator: 'company'
      });
  });

  document.querySelectorAll('[data-apply-slot]').forEach((btn) => {
    btn.onclick = () => {
      const [jobId, slotId] = btn.dataset.applySlot.split('|');
      openProposalModal({
        mode: 'new',
        jobId,
        slotId,
        technicianId: user.id,
        initiator: 'technician'
      });
    };
  });

  document.querySelectorAll('[data-select-booking]').forEach((el) => {
    el.onclick = () => {
      ui.selectedBookingId = el.dataset.selectBooking;
      render();
    };
  });

  const chatForm = document.getElementById('chat-send-form');
  if (chatForm) {
    chatForm.onsubmit = async (e) => {
      e.preventDefault();
      const inp = document.getElementById('chat-input');
      const txt = inp.value.trim();
      if (!txt) return;
      inp.value = '';
      await store.sendChatMessage(ui.selectedBookingId, user.id, txt);
    };
  }

  const btnAskDesc = document.getElementById('btn-ask-job-desc');
  if (btnAskDesc) {
    btnAskDesc.onclick = async () => {
      await store.sendChatMessage(
        ui.selectedBookingId,
        user.id,
        'Olá! Pode enviar o descritivo detalhado do trabalho (horários, local exato, equipamento e condições)?'
      );
      showToast('Pedido de descritivo enviado.');
    };
  }

  const openCounter = () => openProposalModal({ mode: 'counter', bookingId: ui.selectedBookingId });
  const btnCounter = document.getElementById('btn-open-counter');
  const btnCounterInline = document.getElementById('btn-counter-inline');
  if (btnCounter) btnCounter.onclick = openCounter;
  if (btnCounterInline) btnCounterInline.onclick = openCounter;

  document.querySelectorAll('[data-accept-prop]').forEach((btn) => {
    btn.onclick = async () => {
      const [bId, pId] = btn.dataset.acceptProp.split('|');
      const res = await store.acceptProposal(bId, pId, user.id);
      showToast(
        res.ok
          ? res.pendingOther
            ? 'Proposta aceite. A aguardar confirmação da outra parte.'
            : 'Data fechada! Email de confirmação enviado para ambos.'
          : res.error || 'Erro ao aceitar proposta.'
      );
    };
  });

  document.querySelectorAll('[data-decline-booking]').forEach((btn) => {
    btn.onclick = async () => {
      await store.declineBooking(btn.dataset.declineBooking, user.id);
      showToast('Proposta recusada.');
    };
  });

  const btnComp = document.getElementById('btn-mark-completed');
  if (btnComp) {
    btnComp.onclick = async () => {
      await store.markEventCompleted(ui.selectedBookingId, user.id);
      showToast('Evento Concluído registado.');
    };
  }

  const btnRate = document.getElementById('btn-open-rating');
  if (btnRate) {
    btnRate.onclick = () => {
      const active = store.state.bookings.find((b) => b.id === ui.selectedBookingId);
      if (active) openRatingModal(active, user);
    };
  }

  const btnCsv = document.getElementById('btn-export-csv');
  if (btnCsv) {
    btnCsv.onclick = () => {
      const myBookings = store.state.bookings.filter(
        (b) => (b.technicianId === user.id || b.companyId === user.id) && (b.status === 'confirmed' || b.status === 'completed_event')
      );
      const rows = myBookings.map((b) => {
        const job = store.state.jobs.find((j) => j.id === b.jobId);
        const other = store.getUserById(user.role === 'company' ? b.technicianId : b.companyId);
        return [
          job?.title || 'Trabalho',
          other?.name || '',
          b.role,
          b.dates.join(' / '),
          b.status === 'completed_event' ? 'Evento Concluído' : 'Confirmado',
          b.agreedGrossAmount || 0
        ];
      });
      exportCSV(
        `freework-extrato-${user.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
        ['Evento', user.role === 'company' ? 'Técnico' : 'Entidade', 'Função', 'Datas', 'Estado', 'Valor Bruto (EUR)'],
        rows
      );
      showToast('Ficheiro CSV exportado.');
    };
  }

  const btnPdf = document.getElementById('btn-export-pdf');
  if (btnPdf) btnPdf.onclick = () => window.print();

  const profForm = document.getElementById('profile-form');
  if (profForm) {
    document.querySelectorAll('#profile-specs .spec-pill').forEach((ch) => {
      ch.onclick = () => ch.classList.toggle('on');
    });
    profForm.onsubmit = async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const selectedSpecs = Array.from(document.querySelectorAll('#profile-specs .spec-pill.on')).map((el) => el.dataset.spec);
      const link = String(fd.get('portfolioLink') || '').trim();
      const res = await store.updateProfile(user.id, {
        name: fd.get('name'),
        district: fd.get('district'),
        nif: user.role === 'company' ? fd.get('nif') : user.nif,
        phone: user.role === 'technician' ? fd.get('phone') : user.phone,
        homeAddress: user.role === 'technician' ? fd.get('homeAddress') : undefined,
        billingEmail: user.role === 'company' ? fd.get('billingEmail') : undefined,
        bio: fd.get('bio'),
        portfolioNotes: fd.get('portfolioNotes'),
        portfolioLinks: link ? [link] : [],
        specialties: selectedSpecs,
        showCompanyHistory: user.role === 'technician' ? fd.get('showCompanyHistory') === 'on' : undefined
      });
      showToast(res.ok ? 'Ficha atualizada.' : (res.error || 'Erro ao guardar ficha.'));
    };
  }

  document.querySelectorAll('[data-verify-user]').forEach((btn) => {
    btn.onclick = async () => {
      await store.verifyUser(btn.dataset.verifyUser, true);
      showToast('Conta validada.');
    };
  });
  document.querySelectorAll('[data-suspend-user]').forEach((btn) => {
    btn.onclick = async () => {
      await store.toggleSuspendUser(btn.dataset.suspendUser);
      showToast('Estado da conta alterado.');
    };
  });
  document.querySelectorAll('[data-resolve-alert]').forEach((btn) => {
    btn.onclick = async () => {
      await store.resolveBackofficeAlert(btn.dataset.resolveAlert);
      showToast('Ocorrência arquivada.');
    };
  });
}

async function importExternalICS(user, icsText) {
  const parsed = parseICSEvents(icsText);
  if (parsed.length === 0) {
    showToast('Sem eventos válidos no ficheiro .ics.');
    return;
  }
  for (const ev of parsed.slice(0, 60)) {
    await store.addManualCalendarEvent({
      userId: user.id,
      startDate: ev.startDate,
      endDate: ev.endDate,
      status: 'unavailable_external',
      title: `Externo: ${ev.title}`,
      notes: 'Sincronização bidirecional'
    });
  }
  showToast(`${parsed.length} data(s) externa(s) bloqueada(s).`);
}

store.subscribe(() => render());
render();
store.init();
