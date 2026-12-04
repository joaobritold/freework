const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3080;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'freework-state.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

app.use(express.json({ limit: '5mb' }));
app.use(express.static(path.join(__dirname, 'public')));

function readState() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (err) {
    console.error('Erro ao ler estado local:', err.message);
  }
  return null;
}

function writeState(state) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Erro ao gravar estado local:', err.message);
    return false;
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, app: 'Freework', mode: 'local-express' });
});

app.get('/api/state', (_req, res) => {
  const state = readState();
  res.json({ ok: true, state });
});

app.post('/api/state', (req, res) => {
  const { state } = req.body || {};
  if (!state || typeof state !== 'object') {
    return res.status(400).json({ ok: false, error: 'Estado inválido' });
  }
  writeState(state);
  res.json({ ok: true, updatedAt: new Date().toISOString() });
});

// Disparo de email apenas quando uma data é fechada/confirmada
app.post('/api/notify-confirmed', (req, res) => {
  const { to, subject, body, jobTitle, dates } = req.body || {};
  const record = {
    id: 'email_' + Date.now(),
    to: to || [],
    subject: subject || `Data fechada: ${jobTitle || 'Trabalho Freework'}`,
    body: body || '',
    dates: dates || [],
    sentAt: new Date().toISOString(),
    delivery: process.env.SMTP_HOST ? 'smtp' : 'simulado-local'
  };
  console.log(`[EMAIL DATA FECHADA] Para: ${JSON.stringify(record.to)} | Assunto: ${record.subject}`);
  res.json({ ok: true, record });
});

// Proxy seguro para importar feed iCal (.ics) externo (Google / Apple / Outlook) para sincronização bidirecional
app.post('/api/calendar/import-url', async (req, res) => {
  const { url } = req.body || {};
  if (!url || typeof url !== 'string' || !/^https?:\/\//i.test(url)) {
    return res.status(400).json({ ok: false, error: 'URL de calendário inválido (use https://...)' });
  }
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'Freework-Calendar-Sync/1.0' } });
    if (!response.ok) {
      return res.status(502).json({ ok: false, error: `Falha ao obter calendário (${response.status})` });
    }
    const icsText = await response.text();
    res.json({ ok: true, icsText });
  } catch (err) {
    res.status(502).json({ ok: false, error: 'Não foi possível contactar o URL do calendário externo.' });
  }
});

// Feed iCal (.ics) dinâmico por utilizador para subscrição em Google, Apple e Outlook
app.get('/api/calendar/:userId.ics', (req, res) => {
  const state = readState();
  const userId = req.params.userId;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Freework Portugal//Calendario Audiovisual//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Freework — Agenda Audiovisual'
  ];

  if (state && Array.isArray(state.calendarEvents)) {
    const events = state.calendarEvents.filter((e) => e.userId === userId && e.status !== 'unavailable_external');
    for (const ev of events) {
      const dtStart = String(ev.date || '').replace(/-/g, '');
      if (!dtStart) continue;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${ev.id}@freework.pt`,
        `DTSTART;VALUE=DATE:${dtStart}`,
        `DTEND;VALUE=DATE:${dtStart}`,
        `SUMMARY:${(ev.title || 'Trabalho Freework').replace(/[\r\n]/g, ' ')}`,
        `DESCRIPTION:Estado: ${ev.status || 'confirmado'}${ev.notes ? ' | ' + ev.notes.replace(/[\r\n]/g, ' ') : ''}`,
        'END:VEVENT'
      );
    }
  }

  lines.push('END:VCALENDAR');
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="freework-${userId}.ics"`);
  res.send(lines.join('\r\n'));
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Freework a correr em http://localhost:${PORT}`);
});
