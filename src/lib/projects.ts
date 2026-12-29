import { getCollection, type CollectionEntry } from 'astro:content';
import { profile } from '../data/profile';

export type Project = CollectionEntry<'projects'>;

export async function getPortfolio() {
  const entries = await getCollection('projects');
  entries.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
  const projects = entries.filter(({ data }) => !data.archived);
  const featured = projects.find(({ id }) => id === profile.featured);
  if (!featured) throw new Error('Choose a non-archived project ID in profile.featured.');
  return {
    featured,
    selected: projects.filter(({ id }) => id !== featured.id),
    archive: entries.filter(({ data }) => data.archived),
    projects,
  };
}
