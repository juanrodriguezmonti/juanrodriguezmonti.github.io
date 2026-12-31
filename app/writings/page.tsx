import type { Metadata } from "next"
import { PageHeader } from "@/components/page-header"
import { PostList } from "@/components/post-list"
import { getAllPosts } from "@/lib/posts"

export const metadata: Metadata = {
  title: "Writing | Juan Rodriguez Monti",
  description: "Insights on engineering leadership, cloud architecture, and building scalable systems",
}

export default function WritingsPage() {
  return (
    <div className="wrap pb-24">
      <PageHeader
        title="Writing"
        intro="Insights on engineering leadership, cloud architecture, team management, and building scalable systems."
      />
      <PostList posts={getAllPosts()} />
    </div>
  )
}
