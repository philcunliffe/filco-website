import { visit } from 'unist-util-visit';
import slugify from '@sindresorhus/slugify';
import { getPublishedNotes } from './published-notes';

export function remarkWikiLinks() {
  const publishedNotes = getPublishedNotes();

  return (tree: any) => {
    visit(tree, 'text', (node, index, parent) => {
      const wikiLinkRegex = /\[\[([^\]]+)\]\]/g;
      const value = node.value as string;

      if (!wikiLinkRegex.test(value)) return;

      // Reset regex
      wikiLinkRegex.lastIndex = 0;

      const children: any[] = [];
      let lastIndex = 0;
      let match;

      while ((match = wikiLinkRegex.exec(value)) !== null) {
        // Add text before the match
        if (match.index > lastIndex) {
          children.push({
            type: 'text',
            value: value.slice(lastIndex, match.index),
          });
        }

        // Link to published notes only. Anything else stays as plain text.
        const linkText = match[1];
        const slug = publishedNotes.get(slugify(linkText.split('#')[0]));
        const label = { type: 'text', value: linkText };

        children.push(
          slug
            ? { type: 'link', url: `/garden/${slug}/`, children: [label] }
            : label
        );

        lastIndex = match.index + match[0].length;
      }

      // Add remaining text
      if (lastIndex < value.length) {
        children.push({
          type: 'text',
          value: value.slice(lastIndex),
        });
      }

      if (children.length > 0 && parent && typeof index === 'number') {
        parent.children.splice(index, 1, ...children);
      }
    });
  };
}
