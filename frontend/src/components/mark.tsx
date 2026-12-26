import Link from "next/link";
import type { MouseEventHandler } from "react";

export default function Mark({ inverse = false, compact = false, href = "#top", onClick }: { inverse?: boolean; compact?: boolean; href?: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return <Link href={href} onClick={onClick} className={`v3-brand${inverse ? ' inverse' : ''}`} aria-label="AFIP home"><span className="v3-mark" aria-hidden="true"><i /><i /><i /></span><b className={compact ? 'sr-only' : undefined}>AFIP</b></Link>
}
