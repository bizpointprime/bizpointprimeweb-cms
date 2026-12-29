import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { GalleryImages } from './collections/GalleryImages'
import { BlogPosts } from './collections/BlogPosts'
import { ContactSubmissions } from './collections/ContactSubmissions'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      title: 'Bizpoint Prime CMS',
      icons: [{ url: '/favicon.png', type: 'image/png' }],
    },
    components: {
      graphics: {
        Logo: '/graphics/Logo#default',
        Icon: '/graphics/Icon#default',
      },
      beforeDashboard: ['/components/BeforeDashboard#default'],
    },
  },
  collections: [Users, Media, GalleryImages, BlogPosts, ContactSubmissions],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  sharp,
  plugins: [
    s3Storage({
      collections: {
        media: true,
      },
      bucket: process.env.S3_BUCKET || '',
      config: {
        region: process.env.S3_REGION || '',
        endpoint: process.env.S3_ENDPOINT || undefined,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
      enabled: Boolean(process.env.S3_BUCKET),
    }),
    // Vercel's filesystem is read-only, so uploads there need object storage.
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      // Upload straight from the browser: Vercel rejects request bodies over 4.5 MB.
      clientUploads: true,
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN) && !process.env.S3_BUCKET,
    }),
  ],
})
