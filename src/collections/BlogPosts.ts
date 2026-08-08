import type { CollectionBeforeValidateHook, CollectionConfig } from 'payload'

import { makeRevalidateDeleteHook, makeRevalidateHook } from './hooks/revalidateBizpoint'

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

const autoSlug: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  const title = data?.title ?? originalDoc?.title
  if (data && !data.slug && title) {
    data.slug = slugify(title)
  }
  return data
}

export const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['featuredImage', 'title', 'category', 'status', 'publishedDate'],
    description: 'Write and publish articles for the Bizpoint Prime blog.',
  },
  access: {
    read: () => true,
  },
  hooks: {
    beforeValidate: [autoSlug],
    afterChange: [makeRevalidateHook('blogs')],
    afterDelete: [makeRevalidateDeleteHook('blogs')],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: {
        placeholder: 'e.g. UAE Corporate Tax: What New Businesses Need to Register For',
      },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'excerpt',
              type: 'textarea',
              required: true,
              admin: {
                description: 'A 1-2 sentence summary shown on the blog list and preview cards.',
              },
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              admin: {
                description: 'The full article body.',
              },
            },
          ],
        },
        {
          label: 'SEO',
          fields: [
            {
              name: 'seoTitle',
              type: 'text',
              admin: {
                description: 'Overrides the page <title>. Leave blank to use the post title.',
              },
            },
            {
              name: 'seoDescription',
              type: 'textarea',
              admin: {
                description: 'Meta description for search results. Leave blank to use the excerpt.',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'publishedDate',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: {
          pickerAppearance: 'dayOnly',
        },
      },
    },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [
        'Tax & Compliance',
        'Business Setup',
        'Legal Translation',
        'Visa Services',
        'Notary Services',
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'readTime',
      type: 'text',
      admin: {
        position: 'sidebar',
        placeholder: 'e.g. 5 min read',
      },
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
        description: 'Auto-filled from the title. Edit only if you need a different URL.',
      },
    },
  ],
}
