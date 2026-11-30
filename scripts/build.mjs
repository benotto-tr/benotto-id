import { cp, mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadProfiles, normalizeSite, readJson } from './profiles.mjs';
import { renderHome, renderNotFound, renderProfile } from './render.mjs';
import { renderVCard } from './vcard.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

export async function build({ preview = false } = {}) {
  const site = normalizeSite(
    await readJson(join(root, 'site.json')),
    process.env.GITHUB_PAGES_BASE_URL || undefined,
  );
  const basePath = preview ? '' : site.basePath;
  const profiles = await loadProfiles(root, site.siteUrl);
  const featured = profiles.find((profile) => profile.slug === site.featuredProfile);
  if (!featured) throw new Error(`Öne çıkarılan profil bulunamadı: ${site.featuredProfile}`);

  const staging = await mkdtemp(join(root, '.dist-'));
  const output = join(root, 'dist');

  try {
    await Promise.all([
      cp(join(root, 'assets'), join(staging, 'assets'), { recursive: true }),
      writeFile(join(staging, 'index.html'), renderHome(featured, basePath)),
      writeFile(join(staging, '404.html'), renderNotFound(basePath)),
      ...profiles.map(async (profile) => {
        const directory = join(staging, profile.slug);
        await mkdir(directory);
        await Promise.all([
          writeFile(join(directory, 'index.html'), renderProfile(profile, basePath)),
          writeFile(join(directory, `${profile.slug}.vcf`), renderVCard(profile)),
        ]);
      }),
    ]);

    await rm(output, { recursive: true, force: true });
    await rename(staging, output);
    console.log(`${profiles.length} profil dist/ dizinine oluşturuldu.`);
    return output;
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
