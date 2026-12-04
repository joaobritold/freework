// Sincronização Bidirecional de Calendário (Google Calendar, Apple iCloud, Outlook / iCal .ics)

export function generateICSForUser(user, calendarEvents) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Freework Portugal//Agenda Audiovisual//PT',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:Freework — ${user.name}`
  ];

  const ownEvents = calendarEvents.filter(
    (e) => e.userId === user.id && e.status !== 'unavailable_external'
  );

  for (const ev of ownEvents) {
    const dt = String(ev.date || '').replace(/-/g, '');
    if (!dt || dt.length !== 8) continue;
    const summary = (ev.title || 'Trabalho Freework').replace(/[\r\n,;]/g, ' ');
    const desc = [
      `Estado: ${ev.status === 'confirmed' ? 'Confirmado' : ev.status === 'external_work' ? 'Trabalho Externo' : 'Indisponível'}`,
      ev.grossAmount ? `Valor bruto/dia: ${ev.grossAmount} EUR` : '',
      ev.notes || ''
    ]
      .filter(Boolean)
      .join(' | ')
      .replace(/[\r\n]/g, ' ');

    lines.push(
      'BEGIN:VEVENT',
      `UID:${ev.id}@freework.pt`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART;VALUE=DATE:${dt}`,
      `DTEND;VALUE=DATE:${dt}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

export function downloadICSFile(user, calendarEvents) {
  const ics = generateICSForUser(user, calendarEvents);
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `freework-${user.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Parser de ficheiro/feed .ics externo (Google / Apple / Outlook) para bloquear dias na Freework (Bidirecional)
export function parseICSEvents(icsText) {
  const results = [];
  const blocks = String(icsText || '').split('BEGIN:VEVENT').slice(1);

  for (const block of blocks) {
    const endIdx = block.indexOf('END:VEVENT');
    const body = endIdx >= 0 ? block.slice(0, endIdx) : block;
    const startMatch = body.match(/DTSTART[^:]*:(\d{8})/);
    const endMatch = body.match(/DTEND[^:]*:(\d{8})/);
    const summaryMatch = body.match(/SUMMARY[^:]*:([^\r\n]+)/);

    if (!startMatch) continue;
    const rawStart = startMatch[1];
    const startDate = `${rawStart.slice(0, 4)}-${rawStart.slice(4, 6)}-${rawStart.slice(6, 8)}`;

    let endDate = startDate;
    if (endMatch) {
      const rawEnd = endMatch[1];
      const parsedEnd = `${rawEnd.slice(0, 4)}-${rawEnd.slice(4, 6)}-${rawEnd.slice(6, 8)}`;
      // Em iCal VALUE=DATE, DTEND é exclusivo (+1 dia); ajustamos se for diferente
      if (parsedEnd > startDate) {
        const d = new Date(parsedEnd + 'T12:00:00');
        d.setDate(d.getDate() - 1);
        endDate = d.toISOString().slice(0, 10);
      }
    }

    results.push({
      startDate,
      endDate,
      title: summaryMatch ? summaryMatch[1].trim() : 'Evento Calendário Externo'
    });
  }

  return results;
}

export function buildGoogleCalendarQuickLink({ title, startDate, endDate, location, details }) {
  const s = startDate.replace(/-/g, '');
  const endD = new Date((endDate || startDate) + 'T12:00:00');
  endD.setDate(endD.getDate() + 1);
  const e = endD.toISOString().slice(0, 10).replace(/-/g, '');
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title || 'Trabalho Freework',
    dates: `${s}/${e}`,
    location: location || '',
    details: details || 'Confirmado via Freework'
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildOutlookQuickLink({ title, startDate, endDate, location, details }) {
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title || 'Trabalho Freework',
    startdt: startDate,
    enddt: endDate || startDate,
    location: location || '',
    body: details || 'Confirmado via Freework'
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}

export function exportCSV(filename, headers, rows) {
  const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csvLines = [
    headers.map(escapeCell).join(';'),
    ...rows.map((r) => r.map(escapeCell).join(';'))
  ];
  // BOM UTF-8 para abrir com acentos perfeitos no Excel em Portugal
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
