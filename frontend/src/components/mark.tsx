import Link from "next/link";

export default function Mark({ inverse = false, href = "#top" }: { inverse?: boolean; href?: string }) {
  return <Link href={href} className={`v3-brand${inverse ? ' inverse' : ''}`} aria-label="AFIP home"><span className="v3-mark" aria-hidden="true"><i /><i /><i /></span><b>AFIP</b></Link>
}
