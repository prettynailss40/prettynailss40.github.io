// prettynailss40.fr/agenda : fabrique le fichier .ics pour ajouter le rendez-vous au Calendrier de l'iPhone
export async function onRequest({ request }) {
  const q = new URL(request.url).searchParams;
  const date = v => /^\d{8}T\d{6}Z$/.test(v || '') ? v : null;
  const debut = date(q.get('debut')), fin = date(q.get('fin'));
  if (!debut || !fin) return new Response('Lien invalide', { status: 400 });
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
