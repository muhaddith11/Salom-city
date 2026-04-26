import type { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = 'https://salomcity.uz';
  const now = new Date();

  // Statik sahifalar
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    {
      url: `${base}/#projects`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${base}/#flats`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
  ];

  // Dinamik loyihalar (hozircha hardcoded — keyinroq DB dan o'qiladi)
  const projectSlugs = [
    'mavarounnahr',
    'salom-city-quqon-sadosi',
    'salom-city-mavarounnahr',
    'salom-city-yaypan',
  ];

  const projectRoutes: MetadataRoute.Sitemap = projectSlugs.map((slug) => ({
    url: `${base}/projects/${slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.9,
  }));

  return [...staticRoutes, ...projectRoutes];
}
