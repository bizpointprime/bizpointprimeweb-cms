import type { CollectionConfig } from 'payload'

import { makeRevalidateDeleteHook, makeRevalidateHook } from './hooks/revalidateBizpoint'

export const GalleryImages: CollectionConfig = {
  slug: 'gallery-images',
  defaultSort: 'order',
  admin: {
    group: 'Content',
    useAsTitle: 'caption',
    defaultColumns: ['image', 'caption', 'category', 'published', 'order'],
    description: 'Photos shown on the Bizpoint Prime gallery page.',
  },
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [makeRevalidateHook('gallery')],
    afterDelete: [makeRevalidateDeleteHook('gallery')],
  },
  fields: [
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      required: true,
      admin: {
        description: 'Recommended: square or portrait photos work best in the gallery grid.',
      },
    },
    {
      name: 'caption',
      type: 'text',
      admin: {
        description: 'Optional. Shown as the image alt text.',
      },
    },
    {
      name: 'published',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Uncheck to hide this photo from the live site without deleting it.',
      },
    },
    {
      name: 'category',
      type: 'select',
      options: ['Team', 'Office', 'Events', 'Clients'],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first in the gallery grid.',
      },
    },
  ],
}
