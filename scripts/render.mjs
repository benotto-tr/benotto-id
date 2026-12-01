const icons = {
  phone: '<path d="M19.9 16v2.7a1.8 1.8 0 0 1-2 1.8 16.2 16.2 0 0 1-7-2.5 16.2 16.2 0 0 1-5-5 16.2 16.2 0 0 1-2.5-7.1 1.8 1.8 0 0 1 1.8-2h2.7a1.8 1.8 0 0 1 1.8 1.5l.5 2.4a1.8 1.8 0 0 1-.5 1.9l-1.1 1.2a12.6 12.6 0 0 0 4.5 4.4l1.2-1.1a1.8 1.8 0 0 1 1.9-.5l2.4.5a1.8 1.8 0 0 1 1.3 1.8Z"/>',
  whatsapp: '<path d="M20.8 11.8a8.8 8.8 0 0 1-13 7.7L3 21l1.5-4.7a8.8 8.8 0 1 1 16.3-4.5z"/><path d="M9 8.2c-.9.6-.9 1.6-.4 2.5a8 8 0 0 0 4.7 4.1c1 .3 2-.1 2.4-.9l.3-.8-2.1-.9-.8 1c-1.4-.5-2.5-1.4-3.1-2.7l.6-.8L9.7 8z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="m4 7 8 5.5L20 7"/>',
  contact: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h3m-3 5h3m-3 5h3m3.5 0a3.5 3.5 0 0 1 7 0"/><circle cx="13" cy="9" r="2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 11v5m0-8h.01m4 8v-5m0 2a2 2 0 0 1 4 0v3"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="3.5"/><path d="M17 7h.01"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h.01m6 0h.01M9 11h.01m6 0h.01M9 15h.01m6 0h.01m-4 6v-3h2v3"/>',
  download: '<path d="M12 3.5v11m-3.5-3.5 3.5 3.5 3.5-3.5M5 16.5v3h14v-3"/>',
};

const htmlEntities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
const brandLogo = '/assets/brand/benotto_logo_yarinin_imzasi_vektor.svg';

function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
}

function layout({ title, description, canonical = '', basePath, main }) {
  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#192f24">
  <meta name="description" content="${escapeHtml(description)}">
  ${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : ''}
  <link rel="stylesheet" href="${basePath}/assets/site.css">
  <link rel="icon" type="image/svg+xml" href="${basePath}${brandLogo}">
  <title>${escapeHtml(title)} | Benotto ID</title>
</head>
<body>
  <div class="page">
    <header class="masthead">
      <img class="logo" src="${basePath}${brandLogo}" width="386" height="179" alt="Benotto — Yarının İmzası">
      <p class="masthead-label">Dijital kartvizit</p>
    </header>
    ${main}
  </div>
</body>
</html>
`;
}

function mailto(email) {
  const [local, domain] = email.split('@');
  return `mailto:${encodeURIComponent(local)}@${domain}`;
}

function contactAction(label, symbol, href) {
  const name = label.split(' ').map((word) => `<span>${escapeHtml(word)}</span>`).join(' ');
  const content = `${icon(symbol)}<span class="contact-label">${name}</span>`;
  if (href) {
    return `<a class="contact-action" href="${escapeHtml(href)}">${content}</a>`;
  }
  return `<button class="contact-action" type="button" disabled>${content}<small>Eklenmedi</small></button>`;
}

function companyLink(label, symbol, href) {
  const content = `${icon(symbol)}<span>${escapeHtml(label)}</span>`;
  return href
    ? `<li><a class="company-link" href="${escapeHtml(href)}">${content}</a></li>`
    : `<li class="company-link is-missing">${content}<small>Eklenmedi</small></li>`;
}

function renderOsmanTosun(profile, basePath) {
  const { name, givenName, familyName, title, url, email, phone, links } = profile;
  const displayName = `${givenName} ${familyName.toLocaleUpperCase('tr-TR')}`;
  const businessLogo = (name, file, width, height, alt = name) => {
    const affiliate = links.affiliates.find((entry) => entry.name === name);
    const image = `<img src="${basePath}/assets/osman-tosun/${file}" width="${width}" height="${height}" alt="${escapeHtml(alt)}">`;
    return affiliate ? `<a href="${escapeHtml(affiliate.url)}">${image}</a>` : image;
  };
  const contacts = [
    email && ['mail', email, mailto(email)],
    phone && ['phone', phone.replace(/^(\+90)(\d{3})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4 $5'), `tel:${phone}`],
    links.website && ['globe', new URL(links.website).hostname, links.website],
    links.instagram && ['instagram', `@${new URL(links.instagram).pathname.split('/').filter(Boolean)[0]}`, links.instagram],
  ].filter(Boolean);

  return `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#002a27">
  <meta name="description" content="${escapeHtml(name)} dijital kartviziti.">
  <link rel="canonical" href="${escapeHtml(url)}">
  <link rel="stylesheet" href="${basePath}/assets/osman-tosun/profile.css">
  <link rel="icon" type="image/svg+xml" href="${basePath}${brandLogo}">
  <title>${escapeHtml(name)} | Benotto ID</title>
</head>
<body>
  <main class="profile" aria-labelledby="profile-name">
    <header>
      <img class="benotto-logo" src="${basePath}${brandLogo}" width="386" height="179" alt="Benotto — Yarının İmzası">
      <h1 id="profile-name">${escapeHtml(displayName)}</h1>
      <p class="profile-title">${escapeHtml(title)}</p>
    </header>
    <div class="business-logo otto-logo">${businessLogo('Otto Spa Center', 'ottobeyaz.webp', 1280, 1280)}</div>
    <hr class="divider divider-brands">
    <div class="business-logo woom-logo">${businessLogo('WOOM', 'woom.webp', 397, 190, 'WOOM — Spa for Woman')}</div>
    <hr class="divider divider-contact">
    <ul class="contacts" aria-label="İletişim">
      ${contacts.map(([symbol, label, href]) => `<li><a href="${escapeHtml(href)}">${icon(symbol)}<span>${escapeHtml(label)}</span></a></li>`).join('\n      ')}
    </ul>
  </main>
</body>
</html>
`;
}

export function renderProfile(profile, basePath = '') {
  if (profile.slug === 'osman-tosun') return renderOsmanTosun(profile, basePath);

  const { givenName, familyName, company, title, photo, description, phone, whatsapp, email, slug, url, links } = profile;
  const name = escapeHtml(profile.name);
  const initials = [givenName, familyName]
    .map((part) => Array.from(part)[0].toLocaleUpperCase('tr-TR'))
    .join('');
  const portrait = photo
    ? `<img class="portrait" src="${basePath}${escapeHtml(photo)}" width="152" height="152" alt="${name}, profil fotoğrafı">`
    : `<div class="portrait portrait-placeholder" aria-hidden="true">${escapeHtml(initials)}</div>`;

  return layout({
    title: profile.name,
    description: description || `${profile.name} dijital kartviziti.`,
    canonical: url,
    basePath,
    main: `<main class="card" aria-labelledby="profile-name">
      <section class="identity" aria-labelledby="profile-name">
        ${portrait}
        <h1 id="profile-name">${name}</h1>
        ${company ? `<p class="company">${escapeHtml(company)}</p>` : ''}
        <p class="role${title ? '' : ' is-missing'}">${title ? escapeHtml(title) : 'Unvan henüz eklenmedi'}</p>
        ${description ? `<p class="bio">${escapeHtml(description)}</p>` : ''}
      </section>

      <div class="details">
        <section aria-labelledby="contact-heading">
          <h2 id="contact-heading">İletişim</h2>
          <div class="contact-grid">
            ${contactAction('Telefonla ara', 'phone', phone && `tel:${phone}`)}
            ${contactAction('WhatsApp', 'whatsapp', whatsapp && `https://wa.me/${whatsapp.slice(1)}`)}
            ${contactAction('E-posta gönder', 'mail', email && mailto(email))}
          </div>
          <a class="primary" href="${basePath}/${slug}/${slug}.vcf" download="${slug}.vcf">
            ${icon('contact')}<span>Rehbere kaydet</span>${icon('download')}
          </a>
        </section>

        <section class="company-section" aria-labelledby="company-heading">
          <h2 id="company-heading">Kurumsal bağlantılar</h2>
          <ul class="company-links">
            ${companyLink('Şirket internet sitesi', 'globe', links.website)}
            ${companyLink('LinkedIn', 'linkedin', links.linkedin)}
            ${companyLink('Instagram', 'instagram', links.instagram)}
            ${links.affiliates.map(({ name, url }) => companyLink(name, 'building', url)).join('\n            ')}
          </ul>
        </section>
      </div>
    </main>`,
  });
}

export function renderHome(profile, basePath = '') {
  return layout({
    title: 'Dijital kartvizit',
    description: 'Benotto dijital kartvizit.',
    basePath,
    main: `<main class="message-card">
      <h1>Dijital kartvizit</h1>
      <a class="primary" href="${basePath}/${profile.slug}">${icon('contact')}<span>${escapeHtml(profile.name)}</span></a>
    </main>`,
  });
}

export function renderNotFound(basePath = '') {
  return layout({
    title: 'Profil bulunamadı',
    description: 'Aradığınız dijital kartvizit bulunamadı.',
    basePath,
    main: `<main class="message-card">
      <p class="message-code">404</p>
      <h1>Profil bulunamadı</h1>
      <p class="message-text">Kartvizitteki QR kodu yeniden tarayabilir veya adresi kontrol edebilirsiniz.</p>
      <a class="primary" href="${basePath}/"><span>Ana sayfaya dön</span></a>
    </main>`,
  });
}
