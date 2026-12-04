import {
  hero as localHero, steps as localSteps, formats as localFormats, kelas as localKelas,
  features as localFeatures, jadwal as localJadwal, testimonials as localTestimonials, faq as localFaq,
} from './site';

const text = (v: unknown, fallback = ''): string =>
  typeof v === 'string' && v.trim() !== '' ? v : fallback;

// Getter CMS-first dengan fallback lokal: build tidak pernah gagal gara-gara CMS.
export async function getHero() {
  try {
    const { getField } = await import('../services/rabuxCms');
    return {
      ...localHero,
      badge: text(await getField('hero', 'badge'), localHero.badge),
      headlineTop: text(await getField('hero', 'headline_top'), localHero.headlineTop),
      headlineBottom: text(await getField('hero', 'headline_bottom'), localHero.headlineBottom),
      subheadline: text(await getField('hero', 'subheadline'), localHero.subheadline),
      microcopy: text(await getField('hero', 'microcopy'), localHero.microcopy),
    };
  } catch { return localHero; }
}

export async function getSteps() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('steps', 'items');
    const mapped = items.map((row, i) => ({
      title: text(row.title, localSteps[i]?.title ?? ''),
      text: text(row.description, localSteps[i]?.text ?? ''),
    })).filter((s) => s.title !== '');
    return mapped.length ? mapped : localSteps;
  } catch { return localSteps; }
}

export async function getFormats() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('formats', 'items');
    const mapped = items.map((row, i) => ({
      title: text(row.title, localFormats[i]?.title ?? ''),
      text: text(row.description, localFormats[i]?.text ?? ''),
      points: localFormats[i]?.points ?? [],
    })).filter((s) => s.title !== '');
    return mapped.length ? mapped : localFormats;
  } catch { return localFormats; }
}

export async function getKelas() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('kelas', 'items');
    const mapped = items.map((row, i) => {
      const local = localKelas[i];
      if (!local) return null;
      return {
        ...local,
        title: text(row.title, local.title),
        schedule: text(row.schedule, local.schedule),
        price: text(row.price, local.price),
      };
    }).filter(Boolean) as typeof localKelas;
    return mapped.length ? mapped : localKelas;
  } catch { return localKelas; }
}

export async function getFeatures() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('features', 'items');
    const mapped = items.map((row, i) => ({
      title: text(row.title, localFeatures[i]?.title ?? ''),
      text: text(row.description, localFeatures[i]?.text ?? ''),
      mock: localFeatures[i]?.mock ?? 'rekaman',
    })).filter((s) => s.title !== '');
    return mapped.length ? mapped : localFeatures;
  } catch { return localFeatures; }
}

export async function getJadwal() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('jadwal', 'items');
    const mapped = items.map((row, i) => ({
      kelas: text(row.kelas, localJadwal[i]?.kelas ?? ''),
      hari: text(row.hari, localJadwal[i]?.hari ?? ''),
      jam: text(row.jam, localJadwal[i]?.jam ?? ''),
      slug: localJadwal[i]?.slug ?? 'muhadatsah',
    })).filter((s) => s.kelas !== '');
    return mapped.length ? mapped : localJadwal;
  } catch { return localJadwal; }
}

export async function getTestimonials() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('testimonials', 'items');
    const mapped = items.map((row, i) => ({
      name: text(row.name, localTestimonials[i]?.name ?? ''),
      city: text(row.city, localTestimonials[i]?.city ?? ''),
      text: text(row.description, localTestimonials[i]?.text ?? ''),
      pastel: localTestimonials[i]?.pastel ?? '#ddf4ff',
    })).filter((s) => s.name !== '');
    return mapped.length ? mapped : localTestimonials;
  } catch { return localTestimonials; }
}

export async function getFaq() {
  try {
    const { getItems } = await import('../services/rabuxCms');
    const items = await getItems('faq', 'items');
    const mapped = items.map((row, i) => ({
      q: text(row.question, localFaq[i]?.q ?? ''),
      a: text(row.answer, localFaq[i]?.a ?? ''),
    })).filter((s) => s.q !== '');
    return mapped.length ? mapped : localFaq;
  } catch { return localFaq; }
}
