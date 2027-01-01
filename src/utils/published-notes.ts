import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import slugify from '@sindresorhus/slugify';

const GARDEN_DIR = './src/content/garden';

/**
 * Maps the names a wiki link can use (file name or title, as slugs) to the slug
 * of the published page. Notes without `publish: true` are left out.
 */
export function getPublishedNotes(dir = GARDEN_DIR): Map<string, string> {
  const byTitle = new Map<string, string>();
  const byFileName = new Map<string, string>();

  for (const entry of readdirSync(dir, { recursive: true }) as string[]) {
    if (!entry.endsWith('.md')) continue;

    const frontmatter = readFileSync(join(dir, entry), 'utf8').match(
      /^---\r?\n([\s\S]*?)\r?\n---/
    )?.[1];
    if (!frontmatter || !/^publish:\s*true\s*$/m.test(frontmatter)) continue;

    const title = frontmatter
      .match(/^title:\s*(.+?)\s*$/m)?.[1]
      .replace(/^(["'])(.*)\1$/, '$2');
    if (!title) continue;

    const slug = slugify(title);
    byTitle.set(slug, slug);
    byFileName.set(slugify(basename(entry, '.md')), slug);
  }

  // Obsidian links by file name, so that wins when both match.
  return new Map([...byTitle, ...byFileName]);
}
