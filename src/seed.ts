import 'dotenv/config'
import { getPayload } from 'payload'

import config from './payload.config'

type SeedMedia = {
  alt: string
  filename: string
  url: string
}

const blogImages: SeedMedia[] = [
  {
    alt: 'UAE corporate tax planning',
    filename: 'uae-corporate-tax.jpg',
    url: 'https://images.unsplash.com/photo-1768069794826-a31af289449f?w=1200&q=80&fm=jpg&fit=crop&auto=format',
  },
  {
    alt: 'Mainland vs free zone licence',
    filename: 'mainland-free-zone.jpg',
    url: 'https://images.unsplash.com/photo-1523270918669-1fd17ac1742d?w=900&q=80&fm=jpg&fit=crop&auto=format',
  },
  {
    alt: 'Legal translation documents',
    filename: 'legal-translation.jpg',
    url: 'https://images.unsplash.com/photo-1664575262619-b28fef7a40a4?w=900&q=80&fm=jpg&fit=crop&auto=format',
  },
]

const galleryImages: SeedMedia[] = [
  'photo-1454165804606-c3d57bc86b40',
  'photo-1450101499163-c8848c66ca85',
  'photo-1521791136064-7986c2920216',
  'photo-1589829545856-d10d557cf95f',
  'photo-1507842217343-583bb7270b66',
  'photo-1423592707957-3b212afa6733',
  'photo-1521737604893-d14cc237f11d',
  'photo-1600880292089-90a7e086ee0c',
].map((id, i) => ({
  alt: `Bizpoint Prime gallery ${i + 1}`,
  filename: `${id}.jpg`,
  url: `https://images.unsplash.com/${id}?w=700&q=80&fm=jpg&fit=crop&auto=format`,
}))

function lexicalParagraphs(...paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      })),
    },
  }
}

async function downloadFile(url: string, filename: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to download ${url}: ${res.status}`)
  const arrayBuffer = await res.arrayBuffer()
  const data = Buffer.from(arrayBuffer)
  return {
    data,
    name: filename,
    mimetype: 'image/jpeg',
    size: data.length,
  }
}

async function upsertMedia(
  payload: Awaited<ReturnType<typeof getPayload>>,
  item: SeedMedia,
): Promise<string> {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: item.filename } },
    limit: 1,
  })

  if (existing.docs[0]) {
    return existing.docs[0].id
  }

  // Also match Payload's auto-suffixed duplicates (foo-1.jpg).
  const prefixed = await payload.find({
    collection: 'media',
    where: { filename: { contains: item.filename.replace(/\.[^.]+$/, '') } },
    limit: 20,
  })
  const match = prefixed.docs.find(
    (doc) => String(doc.filename || '').replace(/-\d+(\.[^.]+)$/, '$1') === item.filename,
  )
  if (match) {
    return match.id
  }

  const file = await downloadFile(item.url, item.filename)
  const created = await payload.create({
    collection: 'media',
    data: { alt: item.alt },
    file,
  })
  return created.id
}

async function seed() {
  const payload = await getPayload({ config })

  console.log('Seeding media…')
  const blogMediaIds = []
  for (const img of blogImages) {
    blogMediaIds.push(await upsertMedia(payload, img))
  }

  const galleryMediaIds = []
  for (const img of galleryImages) {
    galleryMediaIds.push(await upsertMedia(payload, img))
  }

  const posts = [
    {
      title: 'UAE Corporate Tax: What New Businesses Need to Register For',
      slug: 'uae-corporate-tax-registration',
      excerpt:
        'A practical breakdown of registration deadlines, exemptions, and what free zone entities specifically need to file in their first year.',
      category: 'Tax & Compliance' as const,
      readTime: '7 min read',
      publishedDate: '2026-06-15T00:00:00.000Z',
      featuredImage: blogMediaIds[0],
      content: lexicalParagraphs(
        'Corporate tax in the UAE is no longer optional for most operating businesses. New entities need a clear plan for registration, exemptions, and first-year filings before the first revenue lands.',
        'Start with whether your activity falls under the standard 9% rate, a free-zone qualifying income path, or a small-business relief threshold. Deadlines are tied to your financial year end, so getting the tax period right early avoids scramble filings later.',
        'Free zone entities still need to confirm substance, qualifying activities, and de minimis rules with their free zone authority and FTA filings. Bizpoint Prime helps map the checklist to your licence type so nothing is left to interpretation at the counter.',
      ),
    },
    {
      title: 'Mainland or Free Zone: How to Choose the Right Licence',
      slug: 'mainland-or-free-zone-licence',
      excerpt:
        'Ownership rules, visa quotas, and cost differences that actually decide the right structure for your business.',
      category: 'Business Setup' as const,
      readTime: '5 min read',
      publishedDate: '2026-05-12T00:00:00.000Z',
      featuredImage: blogMediaIds[1],
      content: lexicalParagraphs(
        'Mainland and free zone licences both get you operating in the UAE — but they unlock different markets, ownership models, and cost profiles.',
        'If you need to trade directly with the local market without a distributor, mainland is usually the clearer path. If you want 100% foreign ownership in a specialised zone with lighter setup costs, a free zone can be the better first step.',
        'Visa quotas, office requirements, and banking expectations differ by authority. Walk those three factors before you pick a name or reserve a trade name — changing structure after incorporation is expensive.',
      ),
    },
    {
      title: 'Why Court-Ready Translation Is Different From Standard Translation',
      slug: 'court-ready-legal-translation',
      excerpt:
        'What MOJ certification actually checks for, and why an uncertified translation gets rejected at the counter.',
      category: 'Legal Translation' as const,
      readTime: '4 min read',
      publishedDate: '2026-04-08T00:00:00.000Z',
      featuredImage: blogMediaIds[2],
      content: lexicalParagraphs(
        'A fluent bilingual rewrite is not the same thing as a court-ready legal translation. UAE authorities look for Ministry of Justice certification, translator seals, and formatting that matches the source document.',
        'Uncertified translations are routinely rejected at courts, notaries, and immigration counters — even when the language itself is accurate. The certification is what makes the document admissible.',
        'Bizpoint Prime’s legal translation team prepares MOJ-certified Arabic/English documents for contracts, court filings, and government submissions so they clear on the first presentation.',
      ),
    },
  ]

  console.log('Seeding blog posts…')
  for (const post of posts) {
    const existing = await payload.find({
      collection: 'blog-posts',
      where: { slug: { equals: post.slug } },
      limit: 1,
    })

    const data = {
      ...post,
      status: 'published' as const,
      seoTitle: post.title,
      seoDescription: post.excerpt,
    }

    if (existing.docs[0]) {
      await payload.update({
        collection: 'blog-posts',
        id: existing.docs[0].id,
        data,
      })
      console.log(`  updated: ${post.slug}`)
    } else {
      await payload.create({
        collection: 'blog-posts',
        data,
      })
      console.log(`  created: ${post.slug}`)
    }
  }

  console.log('Seeding gallery images…')
  // Replace previous seeded gallery rows (keep admin test rows that use other media if desired).
  // Clear all gallery docs so cutover matches the site’s 8-photo set.
  const existingGallery = await payload.find({
    collection: 'gallery-images',
    limit: 200,
  })
  for (const doc of existingGallery.docs) {
    await payload.delete({ collection: 'gallery-images', id: doc.id })
  }

  for (let i = 0; i < galleryMediaIds.length; i++) {
    await payload.create({
      collection: 'gallery-images',
      data: {
        image: galleryMediaIds[i],
        caption: galleryImages[i].alt,
        category: i < 4 ? 'Office' : 'Team',
        order: i,
        published: true,
      },
    })
    console.log(`  gallery ${i + 1}/${galleryMediaIds.length}`)
  }

  console.log('Seed complete.')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
