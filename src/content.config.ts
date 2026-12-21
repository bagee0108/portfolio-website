import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Case studies. One MDX file per project; the file name is the URL slug
 * (/work/<slug>). `order` sets the "Next case study" chain, which wraps
 * from the last back to the first.
 */
const work = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      /** Short project name: page title and the "next" link. */
      title: z.string(),
      /** Mono line above the heading. */
      label: z.string(),
      heading: z.string(),
      description: z.string(),
      order: z.number().int(),
      meta: z
        .array(
          z.object({
            k: z.string(),
            v: z.string(),
            href: z.string().url().optional(),
          }),
        )
        .min(1),
      hero: image(),
      heroAlt: z.string().min(1),
    }),
});

export const collections = { work };
