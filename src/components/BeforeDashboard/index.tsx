import { getPayload } from 'payload'
import config from '@payload-config'

import './index.css'

export default async function BeforeDashboard() {
  const payload = await getPayload({ config })

  const [publishedPosts, draftPosts, galleryImages] = await Promise.all([
    payload.count({ collection: 'blog-posts', where: { status: { equals: 'published' } } }),
    payload.count({ collection: 'blog-posts', where: { status: { equals: 'draft' } } }),
    payload.count({ collection: 'gallery-images', where: { published: { equals: true } } }),
  ])

  return (
    <div className="bp-dashboard-welcome">
      <h2>Welcome back</h2>
      <p>Manage the content shown on the Bizpoint Prime website.</p>

      <div className="bp-dashboard-stats">
        <div className="bp-dashboard-stat">
          <span className="bp-dashboard-stat-value">{publishedPosts.totalDocs}</span>
          <span className="bp-dashboard-stat-label">Published posts</span>
        </div>
        <div className="bp-dashboard-stat">
          <span className="bp-dashboard-stat-value">{draftPosts.totalDocs}</span>
          <span className="bp-dashboard-stat-label">Draft posts</span>
        </div>
        <div className="bp-dashboard-stat">
          <span className="bp-dashboard-stat-value">{galleryImages.totalDocs}</span>
          <span className="bp-dashboard-stat-label">Live gallery photos</span>
        </div>
      </div>

      <div className="bp-dashboard-actions">
        <a className="bp-dashboard-action bp-dashboard-action--primary" href="/admin/collections/blog-posts/create">
          + New blog post
        </a>
        <a className="bp-dashboard-action" href="/admin/collections/gallery-images/create">
          + Add gallery photo
        </a>
      </div>
    </div>
  )
}
