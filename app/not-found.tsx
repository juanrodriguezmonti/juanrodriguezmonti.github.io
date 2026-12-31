import Link from "next/link"
import { PageHeader } from "@/components/page-header"

export default function NotFound() {
  return (
    <div className="wrap min-h-[60vh] pb-24">
      <PageHeader title="Page Not Found" intro="The page you're looking for doesn't exist or has been moved." />
      <Link href="/" className="link">
        Return to Home
      </Link>
    </div>
  )
}
