import { access, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const reservedSlugs = new Set(['404', 'assets']);
const phonePattern = /^\+[1-9]\d{6,14}$/;
const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
const photoPattern = /^\/assets\/photos\/[a-z0-9][a-z0-9._-]*\.(?:avif|jpe?g|png|webp)$/i;

export async function readJson(path) {
  try {
    return JSON.parse(await readFile(path, 'utf8'));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`, { cause: error });
  }
}

export function isProfileSlug(slug) {
  return slugPattern.test(slug) && !reservedSlugs.has(slug);
}

function object(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} nesne olmalı.`);
  }
  return value;
}

function optionalText(value, label, pattern = null) {
  if (value == null) return '';
  if (typeof value !== 'string') throw new Error(`${label} metin veya null olmalı.`);
  const text = value.trim();
  if (text && pattern && !pattern.test(text)) {
    throw new Error(`${label} geçerli biçimde değil.`);
  }
  return text;
}

function requiredText(value, label) {
  const text = optionalText(value, label);
  if (!text) throw new Error(`${label} boş olamaz.`);
  return text;
}

function optionalUrl(value, label) {
  const text = optionalText(value, label);
  if (!text) return '';
  const url = URL.canParse(text) ? new URL(text) : null;
  if (!url || url.protocol !== 'https:' || url.username || url.password) {
    throw new Error(`${label} geçerli bir HTTPS adresi olmalı.`);
  }
  return url.href;
}

export function normalizeSite(data, deploymentUrl = data.url ?? data.origin) {
  const address = optionalUrl(deploymentUrl, 'Yayın adresi');
  const url = address && new URL(address);
  if (!url || url.search || url.hash || !/^(?:\/[a-z0-9._-]+)*\/?$/i.test(url.pathname)) {
    throw new Error('Yayın adresi geçerli bir HTTPS site adresi olmalı.');
  }
  const featuredProfile = requiredText(data.featuredProfile, 'featuredProfile');
  if (!isProfileSlug(featuredProfile)) {
    throw new Error('featuredProfile geçerli bir profil adı olmalı.');
  }
  const basePath = url.pathname.replace(/\/$/, '');
  return { siteUrl: `${url.origin}${basePath}`, basePath, featuredProfile };
}

function normalizeProfile(data, slug, siteUrl) {
  object(data, 'Profil');
  const givenName = requiredText(data.givenName, 'givenName');
  const familyName = requiredText(data.familyName, 'familyName');
  const links = object(data.links ?? {}, 'links');
  const affiliates = links.affiliates ?? [];
  if (!Array.isArray(affiliates)) throw new Error('links.affiliates bir dizi olmalı.');

  return {
    slug,
    url: `${siteUrl}/${slug}/`,
    givenName,
    familyName,
    name: `${givenName} ${familyName}`,
    title: optionalText(data.title, 'title'),
    company: optionalText(data.company, 'company'),
    description: optionalText(data.description, 'description'),
    photo: optionalText(data.photo, 'photo', photoPattern),
    phone: optionalText(data.phone, 'phone', phonePattern),
    whatsapp: optionalText(data.whatsapp, 'whatsapp', phonePattern),
    email: optionalText(data.email, 'email', emailPattern),
    links: {
      website: optionalUrl(links.website, 'links.website'),
      linkedin: optionalUrl(links.linkedin, 'links.linkedin'),
      instagram: optionalUrl(links.instagram, 'links.instagram'),
      affiliates: affiliates.map((entry, index) => {
        const label = `links.affiliates[${index}]`;
        object(entry, label);
        const name = requiredText(entry.name, `${label}.name`);
        const url = optionalUrl(entry.url, `${label}.url`);
        if (!url) throw new Error(`${label}.url boş olamaz.`);
        return { name, url };
      }),
    },
  };
}

export async function loadProfiles(root, siteUrl) {
  const directory = join(root, 'profiles');
  const files = (await readdir(directory, { withFileTypes: true }))
    .filter((file) => file.isFile() && file.name.endsWith('.json'))
    .map((file) => file.name)
    .sort();

  return Promise.all(files.map(async (file) => {
    const slug = file.slice(0, -5);
    try {
      if (!isProfileSlug(slug)) throw new Error('Dosya adı geçerli bir profil yolu olmalı.');
      const profile = normalizeProfile(await readJson(join(directory, file)), slug, siteUrl);
      if (profile.photo) await access(join(root, profile.photo.slice(1)));
      return profile;
    } catch (error) {
      throw new Error(`${file}: ${error.message}`, { cause: error });
    }
  }));
}
