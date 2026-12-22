// prettynailss40.fr/agenda : un seul bouton « Ajouter à mon agenda »
// iPhone, iPad, Mac -> fichier .ics (Calendrier Apple) ; Android, PC… -> Google Agenda
export async function onRequest({ request }) {
  const q = new URL(request.url).searchParams;
  const date = v => /^\d{8}T\d{6}Z$/.test(v || '') ? v : null;
  const debut = date(q.get('debut')), fin = date(q.get('fin'));
  if (!debut || !fin) return new Response('Lien invalide', { status: 400 });
  const ua = request.headers.get('user-agent') || '';
  const apple = /iPhone|iPad|iPod|Macintosh/i.test(ua) && !/Android/i.test(ua);
  if (!apple) {
    const g = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent(q.get('titre') || 'Rendez-vous Pretty Nailss') + '&dates=' + debut + '/' + fin +
      '&details=' + encodeURIComponent(q.get('details') || '') + (q.get('lieu') ? '&location=' + encodeURIComponent(q.get('lieu')) : '');
    return Response.redirect(g, 302);
  }
  const txt = (v, max) => String(v || '').slice(0, max)
    .replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\r?\n/g, '\\n');
  const titre = txt(q.get('titre'), 120) || 'Rendez-vous Pretty Nailss';
  const lieu = txt(q.get('lieu'), 200), details = txt(q.get('details'), 600);
  const maintenant = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Pretty Nailss//FR', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:' + debut + '-' + crypto.randomUUID() + '@prettynailss40.fr', 'DTSTAMP:' + maintenant,
    'DTSTART:' + debut, 'DTEND:' + fin, 'SUMMARY:' + titre,
    ...(details ? ['DESCRIPTION:' + details] : []), ...(lieu ? ['LOCATION:' + lieu] : []),
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:' + titre, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return new Response(ics, {
    headers: { 'content-type': 'text/calendar; charset=utf-8', 'content-disposition': 'inline; filename="rendez-vous.ics"', 'cache-control': 'no-store' },
  });
}
