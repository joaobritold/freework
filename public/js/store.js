// Motor de dados da Freework — Estado, Regras de Privacidade, Negociação, Avaliações Anónimas e Sync Cloud/Local

const STORAGE_KEY = 'freework_pt_state_v1';
const DEVICE_USER_KEY = 'freework_pt_device_user_v1';
const CLOUD_TOPIC_BASE = 'freework_pt_v1';
const IS_LOCAL_SERVER = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
);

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

function addDays(baseDate, offset) {
  const d = new Date(baseDate);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}

export function getDateRange(startStr, endStr) {
  const dates = [];
  const cur = new Date(startStr + 'T12:00:00');
  const end = new Date(endStr + 'T12:00:00');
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
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

export function createInitialState() {
  const today = new Date();
  const d = (offset) => addDays(today, offset);

  return {
    currentUserId: 'tech_1',
    users: [
      {
        id: 'tech_1',
        role: 'technician',
        name: 'Pedro Silva',
        email: 'pedro.silva@freework.pt',
        phone: '+351 912 345 678',
        district: 'Lisboa',
        bio: 'Técnico de Som FOH e Direção Técnica com 10 anos em festivais, conferências e televisão.',
        specialties: ['Som FOH', 'Som Monitores', 'Direção Técnica'],
        portfolioLinks: ['https://instagram.com/pedrosilva.av'],
        portfolioNotes: 'MEO Arena, Web Summit, Festivais de Verão, Eventos Corporativos.',
        showCompanyHistory: true,
        verified: true,
        suspended: false,
        calendarSync: {
          googleConnected: false,
          outlookConnected: false,
          appleConnected: false,
          externalFeedUrl: '',
          lastSyncAt: null
        }
      },
      {
        id: 'tech_2',
        role: 'technician',
        name: 'Mariana Costa',
        email: 'mariana.costa@freework.pt',
        phone: '+351 933 221 100',
        district: 'Porto',
        bio: 'Operadora de Iluminação (GrandMA3) e Vídeo/LED para concertos e eventos corporativos.',
        specialties: ['Iluminação', 'Vídeo / LED'],
        portfolioLinks: ['https://vimeo.com/marianacosta-luz'],
        portfolioNotes: 'Super Bock Arena, Coliseu do Porto, Congressos Internacionais.',
        showCompanyHistory: false,
        verified: true,
        suspended: false,
        calendarSync: {
          googleConnected: false,
          outlookConnected: false,
          appleConnected: false,
          externalFeedUrl: '',
          lastSyncAt: null
        }
      },
      {
        id: 'tech_3',
        role: 'technician',
        name: 'Tiago Ferreira',
        email: 'tiago.ferreira@freework.pt',
        phone: '+351 966 445 522',
        district: 'Coimbra',
        bio: 'Operador de Câmara e Streaming para conferências híbridas e espetáculos.',
        specialties: ['Operador de Câmara', 'Streaming / Broadcast', 'Realização'],
        portfolioLinks: [],
        portfolioNotes: 'Transmissões multicâmara e eventos universitários.',
        showCompanyHistory: true,
        verified: true,
        suspended: false,
        calendarSync: {
          googleConnected: false,
          outlookConnected: false,
          appleConnected: false,
          externalFeedUrl: '',
          lastSyncAt: null
        }
      },
      {
        id: 'tech_4',
        role: 'technician',
        name: 'Inês Almeida',
        email: 'ines.almeida@freework.pt',
        phone: '+351 918 776 543',
        district: 'Braga',
        bio: 'Rigger certificada (trabalhos em altura) e montagem de estruturas/LED.',
        specialties: ['Rigging', 'Stagehand / Montagem', 'Vídeo / LED'],
        portfolioLinks: [],
        portfolioNotes: 'Certificação IRATA / Trabalhos em altura e empilhador.',
        showCompanyHistory: true,
        verified: true,
        suspended: false,
        calendarSync: {
          googleConnected: false,
          outlookConnected: false,
          appleConnected: false,
          externalFeedUrl: '',
          lastSyncAt: null
        }
      },
      {
        id: 'comp_1',
        role: 'company',
        name: 'Luz & Som Produções Lda.',
        email: 'producao@luzesom.pt',
        phone: '+351 213 456 789',
        nif: '509123456',
        district: 'Lisboa',
        bio: 'Produtora audiovisual especializada em conferências, galas corporativas e espetáculos ao vivo em todo o país.',
        specialties: ['Som FOH', 'Iluminação', 'Vídeo / LED', 'Direção Técnica'],
        portfolioLinks: ['https://luzesom.pt'],
        portfolioNotes: 'Equipas técnicas de norte a sul, material próprio de som, luz e LED.',
        favoriteTechIds: ['tech_1', 'tech_2'],
        verified: true,
        suspended: false
      },
      {
        id: 'comp_2',
        role: 'company',
        name: 'Atlântico Eventos AV',
        email: 'booking@atlanticoav.pt',
        phone: '+351 226 112 334',
        nif: '514987654',
        district: 'Porto',
        bio: 'Soluções técnicas para congressos médicos, feiras internacionais e streaming profissional.',
        specialties: ['Vídeo / LED', 'Operador de Câmara', 'Streaming / Broadcast'],
        portfolioLinks: ['https://atlanticoav.pt'],
        portfolioNotes: 'Mais de 120 eventos anuais na Península Ibérica.',
        favoriteTechIds: ['tech_2'],
        verified: true,
        suspended: false
      },
      {
        id: 'comp_3',
        role: 'company',
        name: 'Palco Rápido Lda.',
        email: 'geral@palcorapido.pt',
        phone: '+351 289 555 111',
        nif: '516333222',
        district: 'Faro',
        bio: 'Montagens rápidas e som/luz para eventos hoteleiros no Algarve.',
        specialties: ['Som FOH', 'Iluminação', 'Stagehand / Montagem'],
        portfolioLinks: [],
        portfolioNotes: 'Nova conta a aguardar validação de NIF no Backoffice.',
        favoriteTechIds: [],
        verified: false,
        suspended: false
      },
      {
        id: 'admin_1',
        role: 'admin',
        name: 'Backoffice Freework',
        email: 'admin@freework.pt',
        district: 'Lisboa',
        verified: true,
        suspended: false
      }
    ],

    jobs: [
      {
        id: 'job_1',
        companyId: 'comp_1',
        title: 'Conferência Inovação Lisboa',
        location: 'FIL — Parque das Nações, Lisboa',
        district: 'Lisboa',
        startDate: d(4),
        endDate: d(7),
        dates: getDateRange(d(4), d(7)),
        description: 'Evento corporativo de 4 dias (1 dia de montagem, 2 dias de conferência, 1 dia de desmontagem).',
        status: 'open',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        slots: [
          {
            id: 'slot_1a',
            role: 'Som FOH',
            quantity: 1,
            regime: 'continuous', // mesmo técnico todos os dias
            dates: getDateRange(d(4), d(7)),
            suggestedDailyRate: 280
          },
          {
            id: 'slot_1b',
            role: 'Iluminação',
            quantity: 1,
            regime: 'flexible', // pode ser técnico diferente por dia
            dates: getDateRange(d(4), d(7)),
            suggestedDailyRate: 250
          }
        ]
      },
      {
        id: 'job_2',
        companyId: 'comp_2',
        title: 'Congresso Médico do Norte',
        location: 'Alfândega do Porto',
        district: 'Porto',
        startDate: d(10),
        endDate: d(12),
        dates: getDateRange(d(10), d(12)),
        description: 'Congresso internacional com 3 auditórios em simultâneo e streaming.',
        status: 'open',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        slots: [
          {
            id: 'slot_2a',
            role: 'Vídeo / LED',
            quantity: 1,
            regime: 'continuous',
            dates: getDateRange(d(10), d(12)),
            suggestedDailyRate: 260
          },
          {
            id: 'slot_2b',
            role: 'Operador de Câmara',
            quantity: 2,
            regime: 'flexible',
            dates: getDateRange(d(10), d(12)),
            suggestedDailyRate: 220
          }
        ]
      },
      {
        id: 'job_3',
        companyId: 'comp_1',
        title: 'Gala Corporativa Tejo',
        location: 'Convento do Beato, Lisboa',
        district: 'Lisboa',
        startDate: d(-5),
        endDate: d(-4),
        dates: getDateRange(d(-5), d(-4)),
        description: 'Gala anual com banda ao vivo e projeção panorâmica.',
        status: 'completed',
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        slots: [
          {
            id: 'slot_3a',
            role: 'Som FOH',
            quantity: 1,
            regime: 'continuous',
            dates: getDateRange(d(-5), d(-4)),
            suggestedDailyRate: 280
          }
        ]
      }
    ],

    // Negociações / Mini-chats dedicados por (Trabalho + Vaga + Técnico)
    bookings: [
      {
        id: 'book_1',
        jobId: 'job_1',
        slotId: 'slot_1a',
        companyId: 'comp_1',
        technicianId: 'tech_1',
        role: 'Som FOH',
        regime: 'continuous',
        dates: getDateRange(d(4), d(7)),
        initiator: 'company', // empresa procurou técnico -> empresa mandou valor inicial
        status: 'negotiating', // negotiating | confirmed | completed_event | declined
        agreedGrossAmount: null,
        agreedBreakdown: null,
        proposals: [
          {
            id: 'prop_1',
            senderId: 'comp_1',
            senderRole: 'company',
            mode: 'itemized',
            dailyRate: 280,
            daysCount: 4,
            extras: [{ label: 'Alimentação / Per diem (4 dias)', amount: 80 }],
            totalGross: 1200,
            note: 'Olá Pedro! Precisamos de ti os 4 dias seguidos na FIL. Este é o valor bruto que a empresa paga.',
            status: 'pending',
            createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
          }
        ],
        messages: [
          {
            id: 'msg_1',
            senderId: 'comp_1',
            type: 'system',
            text: 'Luz & Som Produções convidou Pedro Silva para Som FOH (Bloco contínuo — 4 dias) e enviou o valor inicial.',
            createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
          }
        ]
      },
      {
        id: 'book_2',
        jobId: 'job_3',
        slotId: 'slot_3a',
        companyId: 'comp_1',
        technicianId: 'tech_1',
        role: 'Som FOH',
        regime: 'continuous',
        dates: getDateRange(d(-5), d(-4)),
        initiator: 'company',
        status: 'completed_event', // Evento Concluído (privado para relatórios)
        agreedGrossAmount: 660,
        agreedBreakdown: {
          mode: 'itemized',
          dailyRate: 280,
          daysCount: 2,
          extras: [{ label: 'Horas extra desmontagem', amount: 100 }]
        },
        confirmedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        completedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        proposals: [
          {
            id: 'prop_2',
            senderId: 'comp_1',
            senderRole: 'company',
            mode: 'itemized',
            dailyRate: 280,
            daysCount: 2,
            extras: [{ label: 'Horas extra desmontagem', amount: 100 }],
            totalGross: 660,
            note: 'Fechado para a Gala no Convento do Beato.',
            status: 'accepted',
            createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
          }
        ],
        messages: [
          {
            id: 'msg_2',
            senderId: 'comp_1',
            type: 'system',
            text: 'Data fechada e confirmada! Email de confirmação enviado.',
            createdAt: new Date(Date.now() - 86400000 * 10).toISOString()
          }
        ]
      }
    ],

    // Eventos de calendário (confirmados, em opção, pessoais, trabalhos externos, ou importados via sync bidirecional)
    calendarEvents: [
      {
        id: 'cal_1',
        userId: 'tech_1',
        date: d(-5),
        status: 'confirmed',
        title: 'Gala Corporativa Tejo (Som FOH)',
        jobId: 'job_3',
        bookingId: 'book_2',
        companyId: 'comp_1',
        grossAmount: 330,
        isExternal: false
      },
      {
        id: 'cal_2',
        userId: 'tech_1',
        date: d(-4),
        status: 'confirmed',
        title: 'Gala Corporativa Tejo (Som FOH)',
        jobId: 'job_3',
        bookingId: 'book_2',
        companyId: 'comp_1',
        grossAmount: 330,
        isExternal: false
      },
      {
        id: 'cal_3',
        userId: 'tech_1',
        date: d(1),
        status: 'external_work',
        title: 'Festival Privado Cascais (Empresa externa)',
        externalCompanyName: 'Produtora Externa Cascais',
        grossAmount: 300,
        isExternal: true,
        notes: 'Registado manualmente para controlo de agenda e faturação.'
      },
      {
        id: 'cal_4',
        userId: 'tech_1',
        date: d(2),
        status: 'unavailable',
        title: 'Compromisso Pessoal',
        isExternal: false,
        notes: 'Indisponível'
      },
      {
        id: 'cal_5',
        userId: 'tech_2',
        date: d(4),
        status: 'confirmed',
        title: 'Espetáculo Porto',
        companyId: 'comp_2',
        grossAmount: 250,
        isExternal: false
      }
    ],

    // Avaliações 100% anónimas na UI (raterId só serve internamente para garantir 1 avaliação por trabalho)
    ratings: [
      {
        id: 'rat_1',
        jobId: 'job_past_1',
        targetId: 'tech_1',
        targetRole: 'technician',
        raterId: 'comp_2',
        criteria: { tecnica: 5, pontualidade: 5, postura: 4.5 },
        score: 4.8,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString()
      },
      {
        id: 'rat_2',
        jobId: 'job_past_2',
        targetId: 'tech_2',
        targetRole: 'technician',
        raterId: 'comp_1',
        criteria: { tecnica: 5, pontualidade: 5, postura: 4.8 },
        score: 4.9,
        createdAt: new Date(Date.now() - 86400000 * 25).toISOString()
      },
      {
        id: 'rat_3',
        jobId: 'job_past_3',
        targetId: 'comp_1',
        targetRole: 'company',
        raterId: 'tech_2',
        criteria: { organizacao: 4.8, condicoes: 4.5, comunicacao: 4.8 },
        score: 4.7,
        createdAt: new Date(Date.now() - 86400000 * 20).toISOString()
      },
      // Tiago Ferreira tem 2 avaliações < 3 estrelas (a 3.ª abre comentário privado para o Backoffice!)
      {
        id: 'rat_4',
        jobId: 'job_past_4',
        targetId: 'tech_3',
        targetRole: 'technician',
        raterId: 'comp_1',
        criteria: { tecnica: 2.5, pontualidade: 2, postura: 3 },
        score: 2.5,
        createdAt: new Date(Date.now() - 86400000 * 40).toISOString()
      },
      {
        id: 'rat_5',
        jobId: 'job_past_5',
        targetId: 'tech_3',
        targetRole: 'technician',
        raterId: 'comp_2',
        criteria: { tecnica: 2, pontualidade: 2.5, postura: 2.5 },
        score: 2.3,
        createdAt: new Date(Date.now() - 86400000 * 18).toISOString()
      }
    ],

    // Alertas privados do Backoffice (comentários quando alguém acumula 3 avaliações abaixo de 3 estrelas)
    backofficeAlerts: [
      {
        id: 'alert_demo_1',
        targetId: 'tech_3',
        targetName: 'Tiago Ferreira',
        targetRole: 'technician',
        lowCount: 2,
        comment: 'Monitorização preventiva: 2 avaliações abaixo de 3 estrelas. Ao atingir a 3.ª, será recolhido comentário privado obrigatório.',
        status: 'watching',
        createdAt: new Date(Date.now() - 86400000 * 18).toISOString()
      }
    ],

    // Registo de emails disparados APENAS quando a data está fechada
    emailLogs: [
      {
        id: 'email_init_1',
        to: ['pedro.silva@freework.pt', 'producao@luzesom.pt'],
        subject: 'Data fechada: Gala Corporativa Tejo (Som FOH)',
        dates: getDateRange(d(-5), d(-4)),
        grossAmount: 660,
        sentAt: new Date(Date.now() - 86400000 * 10).toISOString()
      }
    ],

    notifications: [
      {
        id: 'notif_1',
        userId: 'tech_1',
        title: 'Novo pedido de trabalho (4 dias)',
        body: 'Luz & Som Produções convidou-te para Som FOH — Conferência Inovação Lisboa.',
        read: false,
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
      }
    ]
  };
}

class FreeworkStore {
  constructor() {
    this.clientId = 'fw_' + Math.random().toString(36).slice(2, 10);
    this.room = this._resolveRoom();
    this.cloudTopic = `${CLOUD_TOPIC_BASE}/${this.room}/state`;
    this._mqttClients = [];
    this._mqttLoading = false;
    this.channel = null;
    this.state = this.loadLocal();
    const savedDeviceUser = this.getDeviceUserId();
    if (savedDeviceUser && this.state.users.some((u) => u.id === savedDeviceUser)) {
      this.state.currentUserId = savedDeviceUser;
    } else {
      this.setDeviceUserId(this.state.currentUserId);
    }
    this.listeners = new Set();
    this._initLocalBroadcast();
  }

  _resolveRoom() {
    try {
      const params = new URLSearchParams(window.location.search);
      const r = (params.get('room') || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (r) return r;
    } catch (_) {}
    return 'PORTUGAL_MAIN';
  }

  getDeviceUserId() {
    try {
      return sessionStorage.getItem(DEVICE_USER_KEY) || localStorage.getItem(DEVICE_USER_KEY) || null;
    } catch (_) {
      return null;
    }
  }

  setDeviceUserId(userId) {
    if (!userId) return;
    try {
      sessionStorage.setItem(DEVICE_USER_KEY, userId);
      localStorage.setItem(DEVICE_USER_KEY, userId);
    } catch (_) {}
  }

  loadLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users)) return parsed;
      }
    } catch (_) {}
    const initial = createInitialState();
    initial._rev = 0;
    return initial;
  }

  _initLocalBroadcast() {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(`freework_sync_${this.room}`);
        this.channel.onmessage = (ev) => {
          const msg = ev.data;
          if (!msg || msg.sender === this.clientId || !msg.state) return;
          this._applyIncomingState(msg.state);
        };
      } catch (_) {}
    }
  }

  _applyIncomingState(incoming) {
    if (!incoming || !Array.isArray(incoming.users)) return;
    const inRev = Number(incoming._rev || 0);
    const curRev = Number(this.state._rev || 0);
    if (inRev && curRev && inRev <= curRev) return;

    const myUserId = this.getDeviceUserId() || this.state.currentUserId;
    const prevNotifIds = new Set((this.state.notifications || []).map((n) => n.id));

    this.state = {
      ...incoming,
      currentUserId: incoming.users.some((u) => u.id === myUserId)
        ? myUserId
        : (incoming.users[0]?.id || 'tech_1')
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (_) {}

    // Notificação nativa caso chegue um alerta novo para o utilizador ativo neste dispositivo
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      const newMine = (this.state.notifications || []).find(
        (n) => n.userId === this.state.currentUserId && !n.read && !prevNotifIds.has(n.id)
      );
      if (newMine) {
        try {
          new Notification(newMine.title, { body: newMine.body, icon: './icon.svg' });
        } catch (_) {}
      }
    }

    this.notify();
  }

  _buildSharedPayload() {
    const cloned = JSON.parse(JSON.stringify(this.state));
    delete cloned.currentUserId;
    cloned._sender = this.clientId;
    return cloned;
  }

  _loadMqttScript() {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (window.mqtt) return Promise.resolve(true);
    if (this._mqttPromise) return this._mqttPromise;

    this._mqttPromise = new Promise((resolve) => {
      const s = document.createElement('script');
      s.src = './js/mqtt.min.js?v=3';
      s.onload = () => resolve(Boolean(window.mqtt));
      s.onerror = () => {
        const fb = document.createElement('script');
        fb.src = 'https://cdn.jsdelivr.net/npm/mqtt@5.10.4/dist/mqtt.min.js';
        fb.onload = () => resolve(Boolean(window.mqtt));
        fb.onerror = () => resolve(false);
        document.head.appendChild(fb);
      };
      document.head.appendChild(s);
    });
    return this._mqttPromise;
  }

  async initCloudSync() {
    // 1. Se estiver em localhost com Node Express, sincroniza também com /api/state
    if (IS_LOCAL_SERVER) {
      try {
        const res = await fetch('/api/state');
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.state && Array.isArray(data.state.users)) {
            this._applyIncomingState({ ...data.state, _rev: data.state._rev || 1 });
          } else {
            await this.pushCloud();
          }
        }
      } catch (_) {}
    }

    // 2. Sincronização Cloud em Tempo Real (MQTT over WSS — 100% compatível com GitHub Pages)
    const ok = await this._loadMqttScript();
    if (!ok || !window.mqtt || this._mqttClients.length > 0) return;

    const brokers = [
      { url: 'wss://broker.emqx.io:8084/mqtt', suffix: 'emqx' },
      { url: 'wss://broker.hivemq.com:8884/mqtt', suffix: 'hmq' }
    ];

    for (const b of brokers) {
      try {
        const client = window.mqtt.connect(b.url, {
          clientId: `${this.clientId}_${b.suffix}`,
          clean: true,
          connectTimeout: 6000,
          reconnectPeriod: 3000
        });

        client.on('connect', () => {
          client.subscribe(this.cloudTopic, { qos: 1 }, (err) => {
            if (!err && Number(this.state._rev || 0) > 0) {
              // Publica estado local atualizado caso já tenha alterações
              const payload = JSON.stringify(this._buildSharedPayload());
              client.publish(this.cloudTopic, payload, { qos: 1, retain: true });
            }
          });
        });

        client.on('message', (topic, message) => {
          if (topic !== this.cloudTopic) return;
          try {
            const parsed = JSON.parse(message.toString());
            if (!parsed || parsed._sender === this.clientId) return;
            this._applyIncomingState(parsed);
          } catch (_) {}
        });

        this._mqttClients.push(client);
      } catch (_) {}
    }
  }

  async pushCloud() {
    const shared = this._buildSharedPayload();
    const raw = JSON.stringify(shared);

    if (this.channel) {
      try {
        this.channel.postMessage({ sender: this.clientId, state: shared });
      } catch (_) {}
    }

    for (const client of this._mqttClients) {
      try {
        if (client.connected) {
          client.publish(this.cloudTopic, raw, { qos: 1, retain: true });
        }
      } catch (_) {}
    }

    if (IS_LOCAL_SERVER) {
      try {
        await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state: this.state })
        });
      } catch (_) {}
    }
  }

  save() {
    this.state._rev = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
    this.pushCloud();
  }

  resetDemo() {
    const myUserId = this.getDeviceUserId() || 'tech_1';
    this.state = createInitialState();
    this.state.currentUserId = myUserId;
    this.save();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  notify() {
    for (const fn of this.listeners) fn(this.state);
  }

  getCurrentUser() {
    return this.state.users.find((u) => u.id === this.state.currentUserId) || this.state.users[0];
  }

  getUserById(id) {
    return this.state.users.find((u) => u.id === id);
  }

  switchUser(userId) {
    const user = this.getUserById(userId);
    if (!user) return;
    this.setDeviceUserId(userId);
    this.state.currentUserId = userId;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.notify();
  }

  registerUser({ role, name, email, phone, district, nif, specialties, bio }) {
    const id = (role === 'company' ? 'comp_' : 'tech_') + Date.now();
    const user = {
      id,
      role,
      name,
      email,
      phone: phone || '',
      nif: role === 'company' ? nif || '' : undefined,
      district: district || 'Lisboa',
      bio: bio || '',
      specialties: specialties && specialties.length ? specialties : ['Som FOH'],
      portfolioLinks: [],
      portfolioNotes: '',
      showCompanyHistory: true,
      favoriteTechIds: role === 'company' ? [] : undefined,
      verified: role === 'technician', // empresas passam por validação NIF no Backoffice
      suspended: false,
      calendarSync: role === 'technician'
        ? { googleConnected: false, outlookConnected: false, appleConnected: false, externalFeedUrl: '', lastSyncAt: null }
        : undefined
    };
    this.state.users.push(user);
    this.setDeviceUserId(id);
    this.state.currentUserId = id;
    this.save();
    return user;
  }

  updateProfile(userId, updates) {
    const u = this.getUserById(userId);
    if (!u) return;
    Object.assign(u, updates);
    this.save();
  }

  // PRIVACIDADE: Empresas NUNCA veem para que empresa o técnico está a trabalhar num dia específico
  getDayStatusForViewer(techId, dateStr, viewer) {
    const isOwnerOrAdmin = viewer && (viewer.id === techId || viewer.role === 'admin');
    const events = this.state.calendarEvents.filter((e) => e.userId === techId && e.date === dateStr);
    const pendingBooking = this.state.bookings.find(
      (b) => b.technicianId === techId && b.status === 'negotiating' && b.dates.includes(dateStr)
    );

    if (events.length > 0) {
      const ev = events[0];
      if (isOwnerOrAdmin) {
        return {
          status: ev.status, // confirmed | external_work | unavailable | unavailable_external
          label: ev.title,
          event: ev,
          isPrivateMasked: false
        };
      }
      // Empresa vê apenas "Ocupado" — zero detalhes de outra empresa
      return {
        status: 'busy',
        label: 'Ocupado',
        event: null,
        isPrivateMasked: true
      };
    }

    if (pendingBooking) {
      if (isOwnerOrAdmin || (viewer && viewer.id === pendingBooking.companyId)) {
        const job = this.state.jobs.find((j) => j.id === pendingBooking.jobId);
        return {
          status: 'option',
          label: `Em opção: ${job ? job.title : 'Negociação'}`,
          bookingId: pendingBooking.id,
          isPrivateMasked: false
        };
      }
      return {
        status: 'option',
        label: 'Em opção',
        isPrivateMasked: true
      };
    }

    return { status: 'free', label: 'Livre', isPrivateMasked: false };
  }

  isTechnicianAvailableForDates(techId, dates) {
    const busyDates = [];
    for (const dt of dates) {
      const hasHardBlock = this.state.calendarEvents.some((e) => e.userId === techId && e.date === dt);
      if (hasHardBlock) busyDates.push(dt);
    }
    return {
      allFree: busyDates.length === 0,
      freeDates: dates.filter((d) => !busyDates.includes(d)),
      busyDates
    };
  }

  // Histórico de empresas com quem o técnico trabalhou (respeita showCompanyHistory)
  getTechnicianCompanyHistory(techId, viewer) {
    const tech = this.getUserById(techId);
    if (!tech) return [];
    const canSee = tech.showCompanyHistory || (viewer && (viewer.id === techId || viewer.role === 'admin'));
    if (!canSee) return null; // explicitamente oculto pelo técnico
    const compIds = new Set(
      this.state.bookings
        .filter((b) => b.technicianId === techId && (b.status === 'confirmed' || b.status === 'completed_event'))
        .map((b) => b.companyId)
    );
    return Array.from(compIds)
      .map((cid) => this.getUserById(cid))
      .filter(Boolean)
      .map((c) => c.name);
  }

  // Média de avaliações (0 a 5 estrelas) — totalmente anónima
  getUserRatingStats(userId) {
    const list = this.state.ratings.filter((r) => r.targetId === userId);
    if (list.length === 0) return { average: null, count: 0, lowCount: 0, criteriaAvg: {} };
    const sum = list.reduce((acc, r) => acc + Number(r.score || 0), 0);
    const lowCount = list.filter((r) => Number(r.score) < 3).length;
    const criteriaSums = {};
    const criteriaCounts = {};
    for (const r of list) {
      for (const [k, v] of Object.entries(r.criteria || {})) {
        criteriaSums[k] = (criteriaSums[k] || 0) + Number(v);
        criteriaCounts[k] = (criteriaCounts[k] || 0) + 1;
      }
    }
    const criteriaAvg = {};
    for (const k of Object.keys(criteriaSums)) {
      criteriaAvg[k] = Number((criteriaSums[k] / criteriaCounts[k]).toFixed(1));
    }
    return {
      average: Number((sum / list.length).toFixed(1)),
      count: list.length,
      lowCount,
      criteriaAvg
    };
  }

  hasUserRatedBooking(bookingId, raterId) {
    return this.state.ratings.some((r) => r.bookingId === bookingId && r.raterId === raterId);
  }

  submitRating({ bookingId, targetId, targetRole, raterId, criteria, backofficeComment }) {
    if (this.hasUserRatedBooking(bookingId, raterId)) {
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
    this.state.ratings.push({
      id: 'rat_' + Date.now(),
      bookingId,
      jobId: booking ? booking.jobId : bookingId,
      targetId,
      targetRole,
      raterId, // nunca mostrado na UI
      criteria,
      score,
      createdAt: new Date().toISOString()
    });

    if (score < 3 && newLowCount >= 3) {
      const target = this.getUserById(targetId);
      this.state.backofficeAlerts.unshift({
        id: 'alert_' + Date.now(),
        targetId,
        targetName: target ? target.name : targetId,
        targetRole,
        lowCount: newLowCount,
        comment: backofficeComment.trim(),
        status: 'open',
        createdAt: new Date().toISOString()
      });
    }

    this.save();
    return { ok: true, score, triggeredBackoffice: score < 3 && newLowCount >= 3 };
  }

  // Criar trabalho multi-dia pela empresa
  createJob({ companyId, title, location, district, startDate, endDate, description, slots }) {
    const dates = getDateRange(startDate, endDate);
    const job = {
      id: 'job_' + Date.now(),
      companyId,
      title,
      location,
      district,
      startDate,
      endDate,
      dates,
      description,
      status: 'open',
      createdAt: new Date().toISOString(),
      slots: slots.map((s, idx) => ({
        id: `slot_${Date.now()}_${idx}`,
        role: s.role,
        quantity: Number(s.quantity || 1),
        regime: s.regime || 'continuous', // 'continuous' | 'flexible'
        dates: s.dates && s.dates.length ? s.dates : dates,
        suggestedDailyRate: Number(s.suggestedDailyRate || 250)
      }))
    };
    this.state.jobs.unshift(job);
    this.save();
    return job;
  }

  // Iniciar negociação / mini-chat (regra exata: quem inicia manda o valor inicial)
  startBooking({ jobId, slotId, technicianId, initiator, selectedDates, proposal }) {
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
    const baseTotal = Number(proposal.dailyRate || 0) * dates.length;
    const totalGross = baseTotal + extrasTotal;

    const booking = {
      id: 'book_' + Date.now(),
      jobId,
      slotId,
      companyId: job.companyId,
      technicianId,
      role: slot.role,
      regime: slot.regime,
      dates,
      initiator,
      status: 'negotiating',
      agreedGrossAmount: null,
      agreedBreakdown: null,
      proposals: [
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
          createdAt: new Date().toISOString()
        }
      ],
      messages: [
        {
          id: 'msg_' + Date.now(),
          senderId,
          type: 'system',
          text:
            initiator === 'company'
              ? `${company?.name} convidou ${tech?.name} para ${slot.role} (${dates.length} dia(s) · ${slot.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}) e enviou o valor inicial.`
              : `${tech?.name} entrou nas datas de ${company?.name} para ${slot.role} (${dates.length} dia(s) · ${slot.regime === 'continuous' ? 'Bloco contínuo' : 'Dias flexíveis'}) e enviou o valor inicial.`,
          createdAt: new Date().toISOString()
        }
      ]
    };

    this.state.bookings.unshift(booking);
    this.pushNotification(
      initiator === 'company' ? technicianId : job.companyId,
      initiator === 'company' ? `Novo pedido: ${job.title}` : `Nova candidatura: ${job.title}`,
      `${initiator === 'company' ? company?.name : tech?.name} enviou proposta de ${formatCurrency(totalGross)} (${dates.length} dia(s)).`
    );
    this.save();
    return { ok: true, booking };
  }

  sendChatMessage(bookingId, senderId, text) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b || !text.trim()) return;
    b.messages.push({
      id: 'msg_' + Date.now(),
      senderId,
      type: 'text',
      text: text.trim(),
      createdAt: new Date().toISOString()
    });
    const recipientId = senderId === b.companyId ? b.technicianId : b.companyId;
    const sender = this.getUserById(senderId);
    this.pushNotification(recipientId, `Mensagem de ${sender?.name || 'Utilizador'}`, text.trim().slice(0, 80));
    this.save();
  }

  sendCounterProposal(bookingId, senderId, senderRole, { mode, dailyRate, extras, note }) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return;
    b.proposals.forEach((p) => {
      if (p.status === 'pending') p.status = 'countered';
    });
    const extrasTotal = (extras || []).reduce((acc, ex) => acc + Number(ex.amount || 0), 0);
    const totalGross = Number(dailyRate || 0) * b.dates.length + extrasTotal;

    b.proposals.push({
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
      createdAt: new Date().toISOString()
    });

    const sender = this.getUserById(senderId);
    b.messages.push({
      id: 'msg_' + Date.now(),
      senderId,
      type: 'system',
      text: `${sender?.name} enviou uma contra-proposta de ${formatCurrency(totalGross)} (valor bruto que a entidade paga).`,
      createdAt: new Date().toISOString()
    });

    const recipientId = senderId === b.companyId ? b.technicianId : b.companyId;
    this.pushNotification(recipientId, 'Nova contra-proposta de preço', `${sender?.name} propôs ${formatCurrency(totalGross)}.`);
    this.save();
  }

  async acceptProposal(bookingId, proposalId, accepterId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return { ok: false };
    const prop = b.proposals.find((p) => p.id === proposalId);
    if (!prop) return { ok: false };

    prop.status = 'accepted';
    b.status = 'confirmed';
    b.agreedGrossAmount = prop.totalGross;
    b.agreedBreakdown = {
      mode: prop.mode,
      dailyRate: prop.dailyRate,
      daysCount: prop.daysCount,
      extras: prop.extras || []
    };
    b.confirmedAt = new Date().toISOString();

    const job = this.state.jobs.find((j) => j.id === b.jobId);
    const company = this.getUserById(b.companyId);
    const tech = this.getUserById(b.technicianId);

    // Bloquear automaticamente os dias no calendário do técnico
    const perDayAmount = Number((prop.totalGross / b.dates.length).toFixed(2));
    for (const dt of b.dates) {
      const exists = this.state.calendarEvents.some(
        (e) => e.userId === b.technicianId && e.date === dt && e.bookingId === b.id
      );
      if (!exists) {
        this.state.calendarEvents.push({
          id: `cal_${Date.now()}_${dt}`,
          userId: b.technicianId,
          date: dt,
          status: 'confirmed',
          title: `${job ? job.title : 'Trabalho'} (${b.role})`,
          jobId: b.jobId,
          bookingId: b.id,
          companyId: b.companyId,
          grossAmount: perDayAmount,
          isExternal: false
        });
      }
    }

    b.messages.push({
      id: 'msg_' + Date.now(),
      senderId: accepterId,
      type: 'system',
      text: `Data fechada! Acordo confirmado no valor bruto de ${formatCurrency(prop.totalGross)}. Email de confirmação enviado para ambas as entidades.`,
      createdAt: new Date().toISOString()
    });

    // Dispara EMAIL apenas quando a data está fechada
    const emailEntry = {
      id: 'email_' + Date.now(),
      to: [tech?.email, company?.email].filter(Boolean),
      subject: `Data fechada: ${job?.title || 'Trabalho'} (${b.role})`,
      dates: b.dates,
      grossAmount: prop.totalGross,
      sentAt: new Date().toISOString()
    };
    this.state.emailLogs.unshift(emailEntry);

    if (IS_LOCAL_SERVER) {
      try {
        await fetch('/api/notify-confirmed', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: emailEntry.to,
            subject: emailEntry.subject,
            jobTitle: job?.title,
            dates: b.dates,
            body: `Data fechada entre ${company?.name} e ${tech?.name} para ${b.role}. Valor bruto acordado: ${formatCurrency(prop.totalGross)}.`
          })
        });
      } catch (_) {}
    }

    const otherId = accepterId === b.companyId ? b.technicianId : b.companyId;
    this.pushNotification(otherId, 'Data fechada e confirmada!', `${job?.title} — ${formatCurrency(prop.totalGross)} confirmado.`);
    this.save();
    return { ok: true, emailEntry };
  }

  declineBooking(bookingId, userId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b) return;
    b.status = 'declined';
    b.proposals.forEach((p) => {
      if (p.status === 'pending') p.status = 'rejected';
    });
    const sender = this.getUserById(userId);
    b.messages.push({
      id: 'msg_' + Date.now(),
      senderId: userId,
      type: 'system',
      text: `${sender?.name} recusou a negociação.`,
      createdAt: new Date().toISOString()
    });
    this.save();
  }

  // "Evento Concluído" (estado privado que fecha financeiramente para relatórios e desbloqueia avaliação anónima)
  markEventCompleted(bookingId, userId) {
    const b = this.state.bookings.find((x) => x.id === bookingId);
    if (!b || b.status !== 'confirmed') return;
    b.status = 'completed_event';
    b.completedAt = new Date().toISOString();
    const sender = this.getUserById(userId);
    b.messages.push({
      id: 'msg_' + Date.now(),
      senderId: userId,
      type: 'system',
      text: `Marcado como "Evento Concluído" por ${sender?.name}. Relatórios atualizados e avaliação anónima desbloqueada.`,
      createdAt: new Date().toISOString()
    });
    this.save();
  }

  // Calendário: adicionar bloqueio pessoal ou trabalho externo (fora da app)
  addManualCalendarEvent({ userId, startDate, endDate, status, title, externalCompanyName, grossAmount, notes }) {
    const dates = getDateRange(startDate, endDate || startDate);
    const perDay = grossAmount ? Number((Number(grossAmount) / dates.length).toFixed(2)) : 0;
    for (const dt of dates) {
      this.state.calendarEvents.push({
        id: `cal_${Date.now()}_${dt}_${Math.random().toString(36).slice(2, 6)}`,
        userId,
        date: dt,
        status, // 'unavailable' | 'external_work' | 'unavailable_external'
        title: title || (status === 'external_work' ? 'Trabalho Externo' : 'Indisponível'),
        externalCompanyName: externalCompanyName || '',
        grossAmount: perDay,
        isExternal: status === 'external_work',
        notes: notes || ''
      });
    }
    this.save();
  }

  removeCalendarEvent(eventId) {
    this.state.calendarEvents = this.state.calendarEvents.filter((e) => e.id !== eventId);
    this.save();
  }

  toggleFavoriteTech(companyId, techId) {
    const comp = this.getUserById(companyId);
    if (!comp) return;
    comp.favoriteTechIds = comp.favoriteTechIds || [];
    if (comp.favoriteTechIds.includes(techId)) {
      comp.favoriteTechIds = comp.favoriteTechIds.filter((id) => id !== techId);
    } else {
      comp.favoriteTechIds.push(techId);
    }
    this.save();
  }

  // Backoffice actions
  verifyUser(userId, verified) {
    const u = this.getUserById(userId);
    if (!u) return;
    u.verified = verified;
    this.save();
  }

  toggleSuspendUser(userId) {
    const u = this.getUserById(userId);
    if (!u || u.role === 'admin') return;
    u.suspended = !u.suspended;
    this.save();
  }

  resolveBackofficeAlert(alertId) {
    const a = this.state.backofficeAlerts.find((x) => x.id === alertId);
    if (!a) return;
    a.status = 'resolved';
    this.save();
  }

  pushNotification(userId, title, body) {
    this.state.notifications.unshift({
      id: 'notif_' + Date.now() + Math.random().toString(36).slice(2, 5),
      userId,
      title,
      body,
      read: false,
      createdAt: new Date().toISOString()
    });
    // Web Push local se o utilizador deu permissão PWA
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && this.state.currentUserId === userId) {
      try {
        new Notification(title, { body, icon: './icon.svg' });
      } catch (_) {}
    }
  }

  markNotificationsRead(userId) {
    this.state.notifications.forEach((n) => {
      if (n.userId === userId) n.read = true;
    });
    this.save();
  }
}

export const store = new FreeworkStore();
