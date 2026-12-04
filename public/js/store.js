// Motor de dados de produção da Freework — Supabase Auth + Postgres + RLS + Realtime
import { supabase, ADMIN_EMAIL } from './supabaseClient.js';

const _initialUrlParams = new URLSearchParams(window.location.search);
const _initialHashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
const _hasAuthError = _initialUrlParams.has('error') || _initialHashParams.has('error');
const _isEmailConfirmationRedirect =
  !_hasAuthError &&
  (_initialUrlParams.get('confirmed') === '1' ||
    _initialHashParams.get('type') === 'signup' ||
    _initialHashParams.get('type') === 'email' ||
    _initialUrlParams.get('type') === 'signup' ||
    _initialUrlParams.get('type') === 'email');

export const SPECIALTIES = [
  'Som FOH',
  'Som Monitores',
  'Iluminação',
  'Vídeo / LED',
  'Operador de Câmara',
  'Realização',
  'Rigging',
  'Direção Técnica',
  'Stagehand / Montagem',
  'Streaming / Broadcast'
];

export const DISTRICTS = [
  'Lisboa', 'Porto', 'Setúbal', 'Braga', 'Aveiro', 'Coimbra',
  'Faro', 'Leiria', 'Santarém', 'Viseu', 'Évora', 'Madeira', 'Açores'
];

export function getDateRange(startStr, endStr) {
  if (!startStr) return [];
  const dates = [];
  const cur = new Date(startStr + 'T12:00:00');
  const end = new Date((endStr || startStr) + 'T12:00:00');
  while (cur <= end && dates.length < 60) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

export function formatCurrency(val) {
  const num = Number(val || 0);
  return num.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });
}

export function formatDatePT(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = String(dateStr).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

const PT_COORDS = {
  lisboa: [38.7223, -9.1393],
  sintra: [38.8029, -9.3817],
  cascais: [38.6979, -9.4215],
  oeiras: [38.6910, -9.3109],
  amadora: [38.7595, -9.2397],
  loures: [38.8309, -9.1684],
  odivelas: [38.7927, -9.1838],
  almada: [38.6790, -9.1569],
  seixal: [38.6400, -9.1011],
  barreiro: [38.6631, -9.0724],
  setubal: [38.5244, -8.8882],
  porto: [41.1579, -8.6291],
  gaia: [41.1239, -8.6118],
  'vila nova de gaia': [41.1239, -8.6118],
  matosinhos: [41.1844, -8.6963],
  maia: [41.2357, -8.6199],
  gondomar: [41.1444, -8.5322],
  valongo: [41.1886, -8.4983],
  braga: [41.5454, -8.4265],
  guimaraes: [41.4425, -8.2918],
  famalicao: [41.4079, -8.5198],
  barcelos: [41.5388, -8.6151],
  aveiro: [40.6405, -8.6538],
  coimbra: [40.2033, -8.4103],
  'figueira da foz': [40.1508, -8.8618],
  leiria: [39.7436, -8.8071],
  santarem: [39.2362, -8.6860],
  faro: [37.0194, -7.9304],
  portimao: [37.1362, -8.5377],
  albufeira: [37.0891, -8.2479],
  lagos: [37.1028, -8.6730],
  tavira: [37.1273, -7.6486],
  loule: [37.1378, -8.0192],
  evora: [38.5714, -7.9135],
  beja: [38.0151, -7.8632],
  viseu: [40.6566, -7.9125],
  'viana do castelo': [41.6932, -8.8329],
  'vila real': [41.3006, -7.7441],
  braganca: [41.8061, -6.7567],
  guarda: [40.5373, -7.2658],
  'castelo branco': [39.8222, -7.4909],
  portalegre: [39.2967, -7.4285],
  funchal: [32.6669, -16.9241],
  madeira: [32.7607, -16.9595],
  'ponta delgada': [37.7412, -25.6756],
  acores: [37.7412, -25.6756]
};

function normalizePlace(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function resolveCoords(text, fallbackDistrict) {
  const norm = normalizePlace(text);
  if (norm) {
    for (const [key, coords] of Object.entries(PT_COORDS)) {
      if (norm.includes(key)) return coords;
    }
  }
  const distNorm = normalizePlace(fallbackDistrict);
  if (distNorm && PT_COORDS[distNorm]) return PT_COORDS[distNorm];
  return null;
}

export function estimateTravelInfo(originAddress, originDistrict, destAddress, destDistrict) {
  const originLabel = String(originAddress || '').trim();
  const destLabel = String(destAddress || destDistrict || '').trim();
  if (!destLabel) return null;

  const c1 = resolveCoords(originLabel, originDistrict);
  const c2 = resolveCoords(destLabel, destDistrict);
  if (!c1 || !c2) return null;

  const R = 6371;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(c2[0] - c1[0]);
  const dLon = toRad(c2[1] - c1[1]);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(c1[0])) * Math.cos(toRad(c2[0])) * Math.sin(dLon / 2) ** 2;
  const straightKm = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const roadKm = Math.max(3, Math.round(straightKm * 1.24));
  const avgSpeedKmh = roadKm < 25 ? 45 : roadKm < 80 ? 75 : 100;
  const minutes = Math.max(8, Math.round((roadKm / avgSpeedKmh) * 60));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const durationLabel = h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${minutes} min`;
  const mapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originLabel || originDistrict || 'Lisboa, Portugal')}&destination=${encodeURIComponent(destLabel + ', Portugal')}`;

  return {
    km: roadKm,
    minutes,
    durationLabel,
    hasHomeAddress: Boolean(originLabel),
    mapsUrl
  };
}

function mapProfile(row) {
  if (!row) return null;
  return {
    id: row.id,
    role: row.role,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    nif: row.nif || '',
    district: row.district || 'Lisboa',
    bio: row.bio || '',
    specialties: Array.isArray(row.specialties) ? row.specialties : [],
    portfolioLinks: Array.isArray(row.portfolio_links) ? row.portfolio_links : [],
    portfolioNotes: row.portfolio_notes || '',
    showCompanyHistory: row.show_company_history !== false,
    favoriteTechIds: Array.isArray(row.favorite_tech_ids) ? row.favorite_tech_ids : [],
    verified: Boolean(row.verified),
    suspended: Boolean(row.suspended),
    calendarSync: row.calendar_sync || {},
    homeAddress: (row.calendar_sync || {}).homeAddress || '',
    billingEmail: (row.calendar_sync || {}).billingEmail || '',
    createdAt: row.created_at
  };
}

function mapJob(row) {
  const slots = Array.isArray(row.slots) ? row.slots : [];
  return {
    id: row.id,
    companyId: row.company_id,
    title: row.title,
    location: row.location || '',
    district: row.district || 'Lisboa',
    startDate: row.start_date,
    endDate: row.end_date,
    startTime: row.start_time || slots[0]?.startTime || '',
    endTime: row.end_time || slots[0]?.endTime || '',
    dates: Array.isArray(row.dates) ? row.dates : getDateRange(row.start_date, row.end_date),
    description: row.description || '',
    status: row.status || 'open',
    slots,
    createdAt: row.created_at
  };
}

function mapBooking(row) {
  return {
    id: row.id,
    jobId: row.job_id,
    slotId: row.slot_id,
    companyId: row.company_id,
    technicianId: row.technician_id,
    role: row.role,
    regime: row.regime || 'continuous',
    dates: Array.isArray(row.dates) ? row.dates : [],
    initiator: row.initiator,
    status: row.status,
    agreedGrossAmount: row.agreed_gross_amount !== null ? Number(row.agreed_gross_amount) : null,
    agreedBreakdown: row.agreed_breakdown || null,
    proposals: Array.isArray(row.proposals) ? row.proposals : [],
    messages: Array.isArray(row.messages) ? row.messages : [],
    confirmedAt: row.confirmed_at,
    completedAt: row.completed_at,
    createdAt: row.created_at
  };
}

function mapCalendarEvent(row) {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.event_date,
    status: row.status,
    title: row.title || '',
    jobId: row.job_id || null,
    bookingId: row.booking_id || null,
    companyId: row.company_id || null,
    externalCompanyName: row.external_company_name || '',
    grossAmount: Number(row.gross_amount || 0),
    isExternal: Boolean(row.is_external),
    notes: row.notes || ''
  };
}

function mapAlert(row) {
  return {
    id: row.id,
    targetId: row.target_id,
    targetName: row.target_name,
    targetRole: row.target_role,
    lowCount: Number(row.low_count || 0),
    comment: row.comment,
    status: row.status,
    createdAt: row.created_at
  };
}

function mapEmailLog(row) {
  return {
    id: row.id,
    bookingId: row.booking_id,
    to: Array.isArray(row.recipients) ? row.recipients : [],
    subject: row.subject,
    dates: Array.isArray(row.dates) ? row.dates : [],
    grossAmount: Number(row.gross_amount || 0),
    sentAt: row.sent_at
  };
}

function mapNotification(row) {
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    body: row.body || '',
    read: Boolean(row.read),
    createdAt: row.created_at
  };
}

function createEmptyState() {
  return {
    ready: false,
    loading: false,
    emailConfirmedNotice: false,
    session: null,
    currentUser: null,
    users: [],
    jobs: [],
    bookings: [],
    calendarEvents: [],
    busyDatesByTech: new Map(),
    ratingSummaries: new Map(),
    myRatedBookingIds: new Set(),
    slotFillCounts: new Map(),
    publicHistories: new Map(),
    backofficeAlerts: [],
    emailLogs: [],
    notifications: []
  };
}

class FreeworkStore {
  constructor() {
    this.state = createEmptyState();
    this.listeners = new Set();
    this._realtimeChannel = null;
    this._reloadTimer = null;
    this._handlingEmailConfirmation = _isEmailConfirmationRedirect;
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  async init() {
    supabase.auth.onAuthStateChange((event, session) => {
      // Defer async work outside the auth lock to avoid supabase-js v2 Web Lock deadlocks
      setTimeout(() => {
        this._handleAuthChange(event, session);
      }, 0);
    });

    const failsafe = setTimeout(() => {
      if (!this.state.ready) {
        this.state.ready = true;
        this.notify();
      }
    }, 5000);

    try {
      const { data, error } = await supabase.auth.getSession();
      if (this._handlingEmailConfirmation) {
        if (data?.session) {
          await supabase.auth.signOut();
        }
        this._handlingEmailConfirmation = false;
        this.state = createEmptyState();
        this.state.emailConfirmedNotice = true;
        if (window.history?.replaceState) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      } else if (!error && data?.session) {
        this.state.session = data.session;
        await this.loadAll();
        this._startRealtime();
      }
    } catch (err) {
      console.error('Erro ao iniciar sessão Supabase:', err);
    } finally {
      clearTimeout(failsafe);
      this.state.ready = true;
      this.notify();
    }
  }

  async _handleAuthChange(event, session) {
    if (this._handlingEmailConfirmation) {
      return;
    }
    if (event === 'SIGNED_OUT' || !session) {
      this._stopRealtime();
      const keepNotice = this.state.emailConfirmedNotice;
      this.state = createEmptyState();
      this.state.emailConfirmedNotice = keepNotice;
      this.state.ready = true;
      this.notify();
      return;
    }

    const prevUid = this.state.session?.user?.id;
    this.state.session = session;
    if (event === 'SIGNED_IN' || event === 'USER_UPDATED' || prevUid !== session.user.id || !this.state.currentUser) {
      await this.loadAll();
      this._startRealtime();
    }
    this.state.ready = true;
    this.notify();
  }

  _startRealtime() {
    if (this._realtimeChannel) return;
    const scheduleReload = () => {
      clearTimeout(this._reloadTimer);
      this._reloadTimer = setTimeout(() => {
        if (this.state.session) this.loadAll();
      }, 300);
    };

    this._realtimeChannel = supabase
      .channel('freework-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'jobs' }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'calendar_events' }, scheduleReload)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, scheduleReload)
      .subscribe();
  }

  _stopRealtime() {
    if (this._realtimeChannel) {
      supabase.removeChannel(this._realtimeChannel);
      this._realtimeChannel = null;
    }
  }

  async loadAll() {
    const uid = this.state.session?.user?.id;
    if (!uid) return;

    this.state.loading = true;
    const prevNotifIds = new Set(this.state.notifications.map((n) => n.id));

    try {
      const [
        profilesRes,
        jobsRes,
        bookingsRes,
        calRes,
        myRatingsRes,
        notifsRes,
        busyRes,
        ratingSumRes,
        slotFillRes,
        historiesRes
      ] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: true }),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }),
        supabase.from('bookings').select('*').order('created_at', { ascending: false }),
        supabase.from('calendar_events').select('*').order('event_date', { ascending: true }),
        supabase.from('ratings').select('booking_id').eq('rater_id', uid),
        supabase.from('notifications').select('*').eq('user_id', uid).order('created_at', { ascending: false }).limit(40),
        supabase.rpc('get_technician_busy_dates'),
        supabase.rpc('get_rating_summaries'),
        supabase.rpc('get_slot_fill_counts'),
        supabase.rpc('get_public_company_histories')
      ]);

      const users = (profilesRes.data || []).map(mapProfile);
      const currentUser = users.find((u) => u.id === uid) || null;

      this.state.users = users;
      this.state.currentUser = currentUser;
      this.state.jobs = (jobsRes.data || []).map(mapJob);
      this.state.bookings = (bookingsRes.data || []).map(mapBooking);
      this.state.calendarEvents = (calRes.data || []).map(mapCalendarEvent);
      this.state.myRatedBookingIds = new Set((myRatingsRes.data || []).map((r) => r.booking_id));
      this.state.notifications = (notifsRes.data || []).map(mapNotification);

      const busyMap = new Map();
      for (const row of busyRes.data || []) {
        if (!busyMap.has(row.user_id)) busyMap.set(row.user_id, new Set());
        busyMap.get(row.user_id).add(row.busy_date);
      }
      this.state.busyDatesByTech = busyMap;

      const ratingMap = new Map();
      for (const row of ratingSumRes.data || []) {
        ratingMap.set(row.target_id, {
          average: row.average !== null ? Number(row.average) : null,
          count: Number(row.rating_count || 0),
          lowCount: Number(row.low_count || 0),
          criteriaAvg: row.criteria_avg || {}
        });
      }
      this.state.ratingSummaries = ratingMap;

      const fillMap = new Map();
      for (const row of slotFillRes.data || []) {
        fillMap.set(`${row.job_id}|${row.slot_id}`, Number(row.closed_count || 0));
      }
      this.state.slotFillCounts = fillMap;

      const histMap = new Map();
      for (const row of historiesRes.data || []) {
        if (!histMap.has(row.technician_id)) histMap.set(row.technician_id, []);
        histMap.get(row.technician_id).push(row.company_name);
      }
      this.state.publicHistories = histMap;

      // Backoffice data only loaded for admin
      if (currentUser?.role === 'admin' && currentUser.email.toLowerCase() === ADMIN_EMAIL) {
        const [alertsRes, emailLogsRes] = await Promise.all([
          supabase.from('backoffice_alerts').select('*').order('created_at', { ascending: false }),
          supabase.from('email_logs').select('*').order('sent_at', { ascending: false }).limit(100)
        ]);
        this.state.backofficeAlerts = (alertsRes.data || []).map(mapAlert);
        this.state.emailLogs = (emailLogsRes.data || []).map(mapEmailLog);
      } else {
        this.state.backofficeAlerts = [];
        this.state.emailLogs = [];
      }

      // Native push notification for new unread alerts
      if (
        prevNotifIds.size > 0 &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted'
      ) {
        const fresh = this.state.notifications.find((n) => !n.read && !prevNotifIds.has(n.id));
        if (fresh) {
          try {
            new Notification(fresh.title, { body: fresh.body, icon: './icon.svg' });
          } catch (_) {}
        }
      }
    } catch (err) {
      console.error('Erro ao carregar dados do Supabase:', err);
    } finally {
      this.state.loading = false;
      this.notify();
    }
  }

  // ============================================================
  // AUTENTICAÇÃO REAL (SUPABASE AUTH)
  // ============================================================
  async signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(email || '').trim().toLowerCase(),
      password
    });
    if (error) return { ok: false, error: error.message };
    if (data?.session) {
      this.state.session = data.session;
      this.state.ready = true;
      await this.loadAll();
      this._startRealtime();
    }
    return { ok: true, session: data.session };
  }

  async signUp({ role, name, email, password, district, nif, phone, specialty }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}?confirmed=1`,
        data: {
          role: role === 'company' ? 'company' : 'technician',
          name: String(name || '').trim(),
          district: district || 'Lisboa',
          nif: String(nif || '').trim(),
          phone: String(phone || '').trim(),
          specialty: specialty || ''
        }
      }
    });
    if (error) return { ok: false, error: error.message };
    if (data?.session) {
      this.state.session = data.session;
      this.state.ready = true;
      await this.loadAll();
      this._startRealtime();
    }
    const needsEmailConfirmation = !data.session;
    return { ok: true, needsEmailConfirmation };
  }

  async resetPassword(email) {
    const { error } = await supabase.auth.resetPasswordForEmail(
      String(email || '').trim().toLowerCase(),
      { redirectTo: `${window.location.origin}${window.location.pathname}` }
    );
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }

  async signOut() {
    await supabase.auth.signOut();
  }

  exportPersonalData() {
    const user = this.state.currentUser;
    if (!user) return null;
    const myCalendar = this.state.calendarEvents.filter((e) => e.userId === user.id);
    const myBookings = this.state.bookings.filter(
      (b) => b.technicianId === user.id || b.companyId === user.id
    );
    return {
      exportedAt: new Date().toISOString(),
      platform: 'Freework',
      legalBasis: 'RGPD Art. 20.º (Direito à Portabilidade dos Dados)',
      profile: user,
      calendarEvents: myCalendar,
      bookings: myBookings
    };
  }

  async deleteOwnAccount() {
    const user = this.state.currentUser;
    if (!user) return { ok: false, error: 'Sessão não encontrada.' };
    const uid = user.id;

    // 1. Remover eventos de agenda pessoal
    await supabase.from('calendar_events').delete().eq('user_id', uid);

    // 2. Tentar apagar o perfil; se existirem registos históricos com FK, anonimizar (Art. 17.º RGPD)
    const { error: delErr } = await supabase.from('profiles').delete().eq('id', uid);
    if (delErr) {
      const anonEmail = `eliminada-${uid.slice(0, 8)}@anon.freework`;
      const { error: anonErr } = await supabase
        .from('profiles')
        .update({
          name: 'Conta Eliminada',
          email: anonEmail,
          phone: '',
          nif: '',
          bio: '',
          specialties: [],
          portfolio_links: [],
          portfolio_notes: '',
          favorite_tech_ids: [],
          calendar_sync: {},
          suspended: true
        })
        .eq('id', uid);
      if (anonErr) {
        return { ok: false, error: anonErr.message };
      }
    }

    await supabase.auth.signOut();
    return { ok: true };
  }

  // ============================================================
  // GETTERS & REGRAS DE PRIVACIDADE
  // ============================================================
  getCurrentUser() {
    return this.state.currentUser;
  }

  getUserById(id) {
    return this.state.users.find((u) => u.id === id) || null;
  }

  getSlotClosedCount(jobId, slotId) {
    return this.state.slotFillCounts.get(`${jobId}|${slotId}`) || 0;
  }

  isTechnicianAvailableForDates(techId, dates) {
    const busyDates = [];
    const isSelf = techId === this.state.currentUser?.id;
    const busySet = isSelf
      ? new Set(this.state.calendarEvents.filter((e) => e.userId === techId).map((e) => e.date))
      : (this.state.busyDatesByTech.get(techId) || new Set());

    for (const dt of dates) {
      if (busySet.has(dt)) busyDates.push(dt);
    }
    return {
      allFree: busyDates.length === 0,
      freeDates: dates.filter((d) => !busyDates.includes(d)),
      busyDates
    };
  }

  getTechnicianCompanyHistory(techId, viewer) {
    const tech = this.getUserById(techId);
    if (!tech) return [];
    const canSee = tech.showCompanyHistory || (viewer && (viewer.id === techId || viewer.role === 'admin'));
    if (!canSee) return null;
    return this.state.publicHistories.get(techId) || [];
  }

  getUserRatingStats(userId) {
    return (
      this.state.ratingSummaries.get(userId) || {
        average: null,
        count: 0,
        lowCount: 0,
        criteriaAvg: {}
      }
    );
  }

  hasUserRatedBooking(bookingId) {
    return this.state.myRatedBookingIds.has(bookingId);
  }

  // ============================================================
  // ESCRITAS NA BASE DE DADOS (POSTGRES)
  // ============================================================
  async updateProfile(userId, updates) {
    const payload = {};
    if (updates.name !== undefined) payload.name = updates.name;
    if (updates.district !== undefined) payload.district = updates.district;
    if (updates.phone !== undefined) payload.phone = updates.phone;
    if (updates.nif !== undefined) payload.nif = updates.nif;
    if (updates.bio !== undefined) payload.bio = updates.bio;
    if (updates.portfolioNotes !== undefined) payload.portfolio_notes = updates.portfolioNotes;
    if (updates.portfolioLinks !== undefined) payload.portfolio_links = updates.portfolioLinks;
    if (updates.specialties !== undefined) payload.specialties = updates.specialties;
    if (updates.showCompanyHistory !== undefined) payload.show_company_history = updates.showCompanyHistory;
    if (updates.calendarSync !== undefined || updates.homeAddress !== undefined || updates.billingEmail !== undefined) {
      const existing = this.getUserById(userId)?.calendarSync || {};
      const merged = { ...existing, ...(updates.calendarSync || {}) };
      if (updates.homeAddress !== undefined) merged.homeAddress = String(updates.homeAddress || '').trim();
      if (updates.billingEmail !== undefined) merged.billingEmail = String(updates.billingEmail || '').trim();
      payload.calendar_sync = merged;
    }

    const { error } = await supabase.from('profiles').update(payload).eq('id', userId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async createJob({ companyId, title, location, district, startDate, endDate, startTime, endTime, description, slots }) {
    const dates = getDateRange(startDate, endDate);
    const formattedSlots = slots.map((s, idx) => ({
      id: `slot_${Date.now()}_${idx}`,
      role: s.role,
      quantity: Number(s.quantity || 1),
      regime: s.regime || 'continuous',
      dates: s.dates && s.dates.length ? s.dates : dates,
      startTime: startTime || '',
      endTime: endTime || '',
      suggestedDailyRate: Number(s.suggestedDailyRate || 150)
    }));

    const { data, error } = await supabase
      .from('jobs')
      .insert({
        company_id: companyId,
        title,
        location,
        district,
        start_date: startDate,
        end_date: endDate,
        dates,
        description: description || '',
        status: 'open',
        slots: formattedSlots
      })
      .select()
      .single();

    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true, job: mapJob(data) };
  }

  async startBooking({ jobId, slotId, technicianId, initiator, selectedDates, proposal }) {
    const job = this.state.jobs.find((j) => j.id === jobId);
    if (!job) return { ok: false, error: 'Trabalho não encontrado.' };
    const slot = job.slots.find((s) => s.id === slotId);
    if (!slot) return { ok: false, error: 'Vaga não encontrada.' };

    const dates = slot.regime === 'flexible' && selectedDates && selectedDates.length ? selectedDates : slot.dates;
    const existing = this.state.bookings.find(
      (b) => b.jobId === jobId && b.slotId === slotId && b.technicianId === technicianId && b.status !== 'declined'
    );
    if (existing) return { ok: true, booking: existing, alreadyExists: true };

    const senderId = initiator === 'company' ? job.companyId : technicianId;
    const company = this.getUserById(job.companyId);
    const tech = this.getUserById(technicianId);

    const extrasTotal = (proposal.extras || []).reduce((acc, ex) => acc + Number(ex.amount || 0), 0);
    const totalGross = Number(proposal.dailyRate || 0) * dates.length + extrasTotal;

    const proposals = [
      {
        id: 'prop_' + Date.now(),
        senderId,
        senderRole: initiator,
        mode: proposal.mode || 'daily',
        dailyRate: Number(proposal.dailyRate || 0),
        daysCount: dates.length,
        extras: proposal.extras || [],
        totalGross,
        note: proposal.note || '',
        status: 'pending',
        acceptedBy: [senderId],
        createdAt: new Date().toISOString()
      }
    ];

    const messages = [
      {
        id: 'msg_' + Date.now(),
        senderId,
        type: 'system',
        text:
          initiator === 'company'
            ? `${company?.name || 'Empresa'} convidou ${tech?.name || 'Técnico'} para ${slot.role} (${dates.length} dia(s) · ${slot.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}) e enviou o valor inicial.`
            : `${tech?.name || 'Técnico'} entrou nas datas de ${company?.name || 'Empresa'} para ${slot.role} (${dates.length} dia(s) · ${slot.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}) e enviou o valor inicial.`,
        createdAt: new Date().toISOString()
      }
    ];

    const { data, error } = await supabase
      .from('bookings')
      .insert({
        job_id: jobId,
        slot_id: slotId,
        company_id: job.companyId,
        technician_id: technicianId,
        role: slot.role,
        regime: slot.regime,
        dates,
        initiator,
        status: 'negotiating',
        proposals,
        messages
      })
      .select()
      .single();

    if (error) return { ok: false, error: error.message };

    await this.pushNotification(
      initiator === 'company' ? technicianId : job.companyId,
      initiator === 'company' ? `Novo pedido: ${job.title}` : `Nova candidatura: ${job.title}`,
      `${initiator === 'company' ? company?.name : tech?.name} enviou proposta de ${formatCurrency(totalGross)} (${dates.length} dia(s)).`
    );

    await this.loadAll();
    return { ok: true, booking: mapBooking(data) };
  }

  async sendChatMessage(bookingId, senderId, text) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b || !text.trim()) return;

    const messages = [
      ...b.messages,
      {
        id: 'msg_' + Date.now(),
        senderId,
        type: 'text',
        text: text.trim(),
        createdAt: new Date().toISOString()
      }
    ];

    const { error } = await supabase
      .from('bookings')
      .update({ messages, updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };

    const recipientId = senderId === b.companyId ? b.technicianId : b.companyId;
    const sender = this.getUserById(senderId);
    await this.pushNotification(recipientId, `Mensagem de ${sender?.name || 'Utilizador'}`, text.trim().slice(0, 80));
    await this.loadAll();
    return { ok: true };
  }

  async sendCounterProposal(bookingId, senderId, senderRole, { mode, dailyRate, extras, note }) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false };

    const updatedProposals = b.proposals.map((p) => (p.status === 'pending' ? { ...p, status: 'countered' } : p));
    const extrasTotal = (extras || []).reduce((acc, ex) => acc + Number(ex.amount || 0), 0);
    const totalGross = Number(dailyRate || 0) * b.dates.length + extrasTotal;

    updatedProposals.push({
      id: 'prop_' + Date.now(),
      senderId,
      senderRole,
      mode: mode || 'daily',
      dailyRate: Number(dailyRate || 0),
      daysCount: b.dates.length,
      extras: extras || [],
      totalGross,
      note: note || '',
      status: 'pending',
      acceptedBy: [senderId],
      createdAt: new Date().toISOString()
    });

    const sender = this.getUserById(senderId);
    const messages = [
      ...b.messages,
      {
        id: 'msg_' + Date.now(),
        senderId,
        type: 'system',
        text: `${sender?.name || 'Utilizador'} enviou uma contra-proposta de ${formatCurrency(totalGross)} (valor bruto que a entidade paga).`,
        createdAt: new Date().toISOString()
      }
    ];

    const { error } = await supabase
      .from('bookings')
      .update({ proposals: updatedProposals, messages, updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };

    const recipientId = senderId === b.companyId ? b.technicianId : b.companyId;
    await this.pushNotification(recipientId, 'Nova contra-proposta de preço', `${sender?.name || 'Utilizador'} propôs ${formatCurrency(totalGross)}.`);
    await this.loadAll();
    return { ok: true };
  }

  async acceptProposal(bookingId, proposalId, accepterId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false };
    const prop = b.proposals.find((p) => p.id === proposalId);
    if (!prop) return { ok: false };

    const acceptedBy = Array.isArray(prop.acceptedBy) ? [...prop.acceptedBy] : [];
    if (!acceptedBy.includes(accepterId)) {
      acceptedBy.push(accepterId);
    }

    const bothAccepted = acceptedBy.includes(b.companyId) && acceptedBy.includes(b.technicianId);
    const nowIso = new Date().toISOString();
    const accepter = this.getUserById(accepterId);
    const otherId = accepterId === b.companyId ? b.technicianId : b.companyId;
    const job = this.state.jobs.find((j) => j.id === b.jobId);

    if (!bothAccepted) {
      const updatedProposals = b.proposals.map((p) =>
        p.id === proposalId ? { ...p, acceptedBy } : p
      );
      const messages = [
        ...b.messages,
        {
          id: 'msg_' + Date.now(),
          senderId: accepterId,
          type: 'system',
          text: `${accepter?.name || 'Utilizador'} aceitou a proposta de ${formatCurrency(prop.totalGross)}. A aguardar confirmação da outra parte.`,
          createdAt: nowIso
        }
      ];

      const { error } = await supabase
        .from('bookings')
        .update({
          proposals: updatedProposals,
          messages,
          updated_at: nowIso
        })
        .eq('id', bookingId);

      if (error) return { ok: false, error: error.message };

      await this.pushNotification(
        otherId,
        'Proposta aceite — falta a tua confirmação',
        `${accepter?.name || 'A outra parte'} aceitou ${formatCurrency(prop.totalGross)} em ${job?.title || 'Trabalho'}.`
      );
      await this.loadAll();
      return { ok: true, pendingOther: true };
    }

    const updatedProposals = b.proposals.map((p) =>
      p.id === proposalId ? { ...p, acceptedBy, status: 'accepted' } : p
    );
    const messages = [
      ...b.messages,
      {
        id: 'msg_' + Date.now(),
        senderId: accepterId,
        type: 'system',
        text: `Data fechada! Acordo confirmado por ambas as partes no valor bruto de ${formatCurrency(prop.totalGross)}.`,
        createdAt: nowIso
      }
    ];

    const { error } = await supabase
      .from('bookings')
      .update({
        status: 'confirmed',
        agreed_gross_amount: prop.totalGross,
        agreed_breakdown: {
          mode: prop.mode,
          dailyRate: prop.dailyRate,
          daysCount: prop.daysCount,
          extras: prop.extras || []
        },
        proposals: updatedProposals,
        messages,
        confirmed_at: nowIso,
        updated_at: nowIso
      })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };

    const company = this.getUserById(b.companyId);
    const tech = this.getUserById(b.technicianId);
    const perDayAmount = Number((prop.totalGross / Math.max(1, b.dates.length)).toFixed(2));

    const calRows = b.dates.map((dt) => ({
      user_id: b.technicianId,
      event_date: dt,
      status: 'confirmed',
      title: `${job ? job.title : 'Trabalho'} (${b.role})`,
      job_id: b.jobId,
      booking_id: b.id,
      company_id: b.companyId,
      gross_amount: perDayAmount,
      is_external: false
    }));

    if (calRows.length > 0) {
      await supabase.from('calendar_events').insert(calRows);
    }

    const recipients = [tech?.email, company?.email].filter(Boolean);
    const emailSubject = `Confirmação Bilateral: ${job?.title || 'Trabalho'} (${b.role})`;
    const emailBody = `Evento confirmado por ambas as partes!\n\nEvento: ${job?.title || 'Trabalho'}\nFunção: ${b.role}\nEmpresa: ${company?.name || 'Empresa'}\nTécnico: ${tech?.name || 'Técnico'}\nDatas: ${b.dates.map(formatDatePT).join(', ')}\nLocal: ${job?.location || job?.district || 'A definir'}\nValor Bruto Acordado: ${formatCurrency(prop.totalGross)}`;

    await supabase.from('email_logs').insert({
      booking_id: b.id,
      recipients,
      subject: emailSubject,
      dates: b.dates,
      gross_amount: prop.totalGross
    });

    try {
      await fetch('/api/notify-confirmed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipients,
          subject: emailSubject,
          body: emailBody,
          jobTitle: job?.title || 'Trabalho',
          dates: b.dates
        })
      });
    } catch (_) {}

    await this.pushNotification(
      otherId,
      'Data fechada e confirmada!',
      `${job?.title || 'Trabalho'} — ${formatCurrency(prop.totalGross)} confirmado. Email enviado para ambos.`
    );
    await this.pushNotification(
      accepterId,
      'Confirmação bilateral enviada por email',
      `${job?.title || 'Trabalho'} — ${formatCurrency(prop.totalGross)} confirmado. Email registado para ${recipients.join(' e ')}.`
    );
    await this.loadAll();
    return { ok: true, emailRecipients: recipients, emailSubject, emailBody };
  }

  async updateBookingBilling(
    bookingId,
    userId,
    {
      status,
      receiptRef = '',
      receiptEmail = '',
      notes = '',
      receiptFileName,
      receiptFileDataUrl,
      paymentProofFileName,
      paymentProofDataUrl,
      paymentProofHash,
      paymentProofAudit
    }
  ) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false, error: 'Marcação não encontrada.' };
    const nowIso = new Date().toISOString();
    const prevBilling = (b.agreedBreakdown && b.agreedBreakdown.billing) || {};
    const nextBilling = {
      ...prevBilling,
      status,
      receiptRef: receiptRef !== undefined ? String(receiptRef).trim() : prevBilling.receiptRef || '',
      receiptEmail: receiptEmail !== undefined ? String(receiptEmail).trim() : prevBilling.receiptEmail || '',
      notes: notes !== undefined ? String(notes).trim() : prevBilling.notes || '',
      receiptFileName: receiptFileName !== undefined ? receiptFileName : prevBilling.receiptFileName || '',
      receiptFileDataUrl: receiptFileDataUrl !== undefined ? receiptFileDataUrl : prevBilling.receiptFileDataUrl || '',
      paymentProofFileName: paymentProofFileName !== undefined ? paymentProofFileName : prevBilling.paymentProofFileName || '',
      paymentProofDataUrl: paymentProofDataUrl !== undefined ? paymentProofDataUrl : prevBilling.paymentProofDataUrl || '',
      paymentProofHash: paymentProofHash !== undefined ? paymentProofHash : prevBilling.paymentProofHash || '',
      paymentProofAudit: paymentProofAudit !== undefined ? paymentProofAudit : prevBilling.paymentProofAudit || null,
      updatedAt: nowIso
    };
    if (status === 'receipt_sent' && !nextBilling.sentAt) nextBilling.sentAt = nowIso;
    if (status === 'paid') nextBilling.paidAt = nowIso;

    const nextBreakdown = {
      ...(b.agreedBreakdown || {}),
      billing: nextBilling
    };

    const { error } = await supabase
      .from('bookings')
      .update({
        agreed_breakdown: nextBreakdown,
        updated_at: nowIso
      })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };

    const job = this.state.jobs.find((j) => j.id === b.jobId);
    const company = this.getUserById(b.companyId);
    const tech = this.getUserById(b.technicianId);

    if (status === 'receipt_sent') {
      const targetEmail = nextBilling.receiptEmail || company?.billingEmail || company?.email || '';
      if (targetEmail) {
        await supabase.from('email_logs').insert({
          booking_id: b.id,
          recipients: [targetEmail, tech?.email].filter(Boolean),
          subject: `Recibo enviado: ${job?.title || 'Trabalho'} (${tech?.name || 'Técnico'})`,
          dates: b.dates,
          gross_amount: b.agreedGrossAmount || 0
        });
      }
      await this.pushNotification(
        b.companyId,
        'Recibo recebido — Aguarda pagamento',
        `${tech?.name || 'Técnico'} enviou recibo${nextBilling.receiptRef ? ` (${nextBilling.receiptRef})` : ''} para ${job?.title || 'Trabalho'} no valor de ${formatCurrency(b.agreedGrossAmount || 0)}.`
      );
    } else if (status === 'paid') {
      await this.pushNotification(
        b.technicianId,
        'Pagamento confirmado pela empresa',
        `${company?.name || 'Empresa'} marcou como pago o recibo de ${job?.title || 'Trabalho'} (${formatCurrency(b.agreedGrossAmount || 0)}).`
      );
    }

    await this.loadAll();
    return { ok: true, billing: nextBilling };
  }

  async declineBooking(bookingId, userId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false };

    const updatedProposals = b.proposals.map((p) => (p.status === 'pending' ? { ...p, status: 'rejected' } : p));
    const sender = this.getUserById(userId);
    const messages = [
      ...b.messages,
      {
        id: 'msg_' + Date.now(),
        senderId: userId,
        type: 'system',
        text: `${sender?.name || 'Utilizador'} recusou a negociação.`,
        createdAt: new Date().toISOString()
      }
    ];

    const { error } = await supabase
      .from('bookings')
      .update({ status: 'declined', proposals: updatedProposals, messages, updated_at: new Date().toISOString() })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async markEventCompleted(bookingId, userId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== 'confirmed') return { ok: false };

    const sender = this.getUserById(userId);
    const nowIso = new Date().toISOString();
    const messages = [
      ...b.messages,
      {
        id: 'msg_' + Date.now(),
        senderId: userId,
        type: 'system',
        text: `Marcado como "Evento Concluído" por ${sender?.name || 'Utilizador'}. Relatórios atualizados e avaliação anónima desbloqueada.`,
        createdAt: nowIso
      }
    ];

    const { error } = await supabase
      .from('bookings')
      .update({ status: 'completed_event', completed_at: nowIso, messages, updated_at: nowIso })
      .eq('id', bookingId);

    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async submitRating({ bookingId, targetId, targetRole, raterId, criteria, backofficeComment }) {
    if (this.hasUserRatedBooking(bookingId)) {
      return { ok: false, error: 'Já avaliaste este trabalho (apenas 1 avaliação por trabalho).' };
    }
    const vals = Object.values(criteria).map(Number);
    const score = Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
    const currentLowCount = this.getUserRatingStats(targetId).lowCount;
    const newLowCount = score < 3 ? currentLowCount + 1 : currentLowCount;

    if (score < 3 && newLowCount >= 3 && (!backofficeComment || !backofficeComment.trim())) {
      return {
        ok: false,
        needsBackofficeComment: true,
        error: 'Esta entidade atingiu 3 avaliações abaixo de 3 estrelas. Por favor indica o motivo (visível apenas no Backoffice).'
      };
    }

    const booking = this.state.bookings.find((b) => b.id === bookingId);
    const { error } = await supabase.from('ratings').insert({
      booking_id: bookingId,
      job_id: booking ? booking.jobId : null,
      target_id: targetId,
      target_role: targetRole,
      rater_id: raterId,
      criteria,
      score
    });

    if (error) return { ok: false, error: error.message };

    if (score < 3 && newLowCount >= 3) {
      const target = this.getUserById(targetId);
      await supabase.from('backoffice_alerts').insert({
        target_id: targetId,
        target_name: target ? target.name : targetId,
        target_role: targetRole,
        low_count: newLowCount,
        comment: backofficeComment.trim(),
        status: 'open'
      });
    }

    await this.loadAll();
    return { ok: true, score };
  }

  async addManualCalendarEvent({ userId, startDate, endDate, status = 'unavailable', title, notes }) {
    const dates = getDateRange(startDate, endDate || startDate);
    if (dates.length === 0) return { ok: false };

    const rows = dates.map((dt) => ({
      user_id: userId,
      event_date: dt,
      status: status || 'unavailable',
      title: title || 'Indisponível',
      external_company_name: '',
      gross_amount: 0,
      is_external: false,
      notes: notes || ''
    }));

    const { error } = await supabase.from('calendar_events').insert(rows);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async removeCalendarEvent(eventId) {
    const { error } = await supabase.from('calendar_events').delete().eq('id', eventId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async toggleFavoriteTech(companyId, techId) {
    const comp = this.getUserById(companyId);
    if (!comp) return { ok: false };
    const current = Array.isArray(comp.favoriteTechIds) ? comp.favoriteTechIds : [];
    const next = current.includes(techId) ? current.filter((id) => id !== techId) : [...current, techId];
    const { error } = await supabase.from('profiles').update({ favorite_tech_ids: next }).eq('id', companyId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  // Backoffice actions (RLS enforced on server — only joaobrito.ld@gmail.com)
  async verifyUser(userId, verified) {
    const { error } = await supabase.from('profiles').update({ verified }).eq('id', userId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async toggleSuspendUser(userId) {
    const u = this.getUserById(userId);
    if (!u || u.role === 'admin') return { ok: false };
    const { error } = await supabase.from('profiles').update({ suspended: !u.suspended }).eq('id', userId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async resolveBackofficeAlert(alertId) {
    const { error } = await supabase.from('backoffice_alerts').update({ status: 'resolved' }).eq('id', alertId);
    if (error) return { ok: false, error: error.message };
    await this.loadAll();
    return { ok: true };
  }

  async pushNotification(userId, title, body) {
    if (!userId) return;
    await supabase.from('notifications').insert({
      user_id: userId,
      title,
      body: body || ''
    });
  }

  async markNotificationsRead(userId) {
    await supabase.from('notifications').update({ read: true }).eq('user_id', userId).eq('read', false);
    await this.loadAll();
  }
}

export const store = new FreeworkStore();
