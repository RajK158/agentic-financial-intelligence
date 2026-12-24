export default function Mark({ inverse = false }: { inverse?: boolean }) {
  return <a href="#top" className={`v3-brand${inverse ? ' inverse' : ''}`} aria-label="AFIP home"><span className="v3-mark" aria-hidden="true"><i /><i /><i /></span><b>AFIP</b></a>
}
