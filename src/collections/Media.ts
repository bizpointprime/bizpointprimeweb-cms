import type { CollectionConfig } from 'payload'

/** Strip Payload's "-N" duplicate suffix: foo-1.jpg → foo.jpg */
function baseFilename(filename: string): string {
  return filename.replace(/-\d+(\.[^.]+)$/, '$1')
}

/**
 * Seeded uploads live on Vercel ephemeral disk and 404 after redeploy when S3
 * is not configured. Rewrite known seed filenames to durable Unsplash URLs.
 */
const DURABLE_MEDIA_BY_BASE: Record<string, string> = {
  'uae-corporate-tax.jpg':
    'https://images.unsplash.com/photo-1768069794826-a31af289449f?w=1200&q=80&fm=jpg&fit=crop&auto=format',
  'mainland-free-zone.jpg':
    'https://images.unsplash.com/photo-1523270918669-1fd17ac1742d?w=900&q=80&fm=jpg&fit=crop&auto=format',
  'legal-translation.jpg':
    'https://images.unsplash.com/photo-1664575262619-b28fef7a40a4?w=900&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1454165804606-c3d57bc86b40.jpg':
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1450101499163-c8848c66ca85.jpg':
    'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1521791136064-7986c2920216.jpg':
    'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1589829545856-d10d557cf95f.jpg':
    'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1507842217343-583bb7270b66.jpg':
    'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1423592707957-3b212afa6733.jpg':
    'https://images.unsplash.com/photo-1423592707957-3b212afa6733?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1521737604893-d14cc237f11d.jpg':
    'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=700&q=80&fm=jpg&fit=crop&auto=format',
  'photo-1600880292089-90a7e086ee0c.jpg':
    'https://images.unsplash.com/photo-1600880292089-90a7e086ee0c?w=700&q=80&fm=jpg&fit=crop&auto=format',
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    description: 'Uploaded files. Usually you should upload images directly from Blog Posts or Gallery Images instead of here.',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
  upload: true,
  hooks: {
    afterRead: [
      ({ doc }) => {
        const filename = typeof doc?.filename === 'string' ? doc.filename : ''
        const durable = DURABLE_MEDIA_BY_BASE[baseFilename(filename)]
        if (durable) {
          doc.url = durable
        }
        return doc
      },
    ],
  },
}
