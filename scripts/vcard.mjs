function escapeValue(value) {
  return value
    .replaceAll('\\', '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replaceAll(';', '\\;')
    .replaceAll(',', '\\,');
}

function foldLine(line) {
  let result = '';
  let bytes = 0;

  for (const character of line) {
    const size = Buffer.byteLength(character);
    if (bytes + size > 75) {
      result += '\r\n ';
      bytes = 1;
    }
    result += character;
    bytes += size;
  }

  return result;
}

export function renderVCard(profile) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${escapeValue(profile.familyName)};${escapeValue(profile.givenName)};;;`,
    `FN:${escapeValue(profile.name)}`,
  ];

  if (profile.company) lines.push(`ORG:${escapeValue(profile.company)}`);
  if (profile.title) lines.push(`TITLE:${escapeValue(profile.title)}`);
  if (profile.phone) lines.push(`TEL;TYPE=WORK,VOICE:${profile.phone}`);
  if (profile.email) lines.push(`EMAIL;TYPE=INTERNET,WORK:${escapeValue(profile.email)}`);

  lines.push(`URL:${profile.url}`, 'END:VCARD');
  return `${lines.map(foldLine).join('\r\n')}\r\n`;
}
