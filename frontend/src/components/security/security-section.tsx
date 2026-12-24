'use client'

import { useState } from 'react'
import { BadgeCheck, Bot, CircleHelp, Database, KeyRound, LockKeyhole, ShieldCheck, Unplug } from 'lucide-react'
import VaultStage from './vault-stage'

const principles = [
  { icon: LockKeyhole, layer: 'Access frame', title: 'Authorized, read-only account access', text: 'Account connectivity is planned to require explicit consent and grant read-only access, with no authority to move money.' },
  { icon: KeyRound, layer: 'Sealed shell', title: 'Encrypted provider token storage', text: 'Provider tokens are intended to be encrypted at rest and kept out of browser-visible code. This is not yet implemented.' },
  { icon: Database, layer: 'Isolation chamber', title: 'Personal financial data isolation', text: 'Financial records are intended to stay separated by user identity and enforced access policy.' },
  { icon: Bot, layer: 'Permission lattice', title: 'Restricted AI agent permissions', text: 'MCP tools and agent workflows are planned around least-privilege, resource-scoped permissions.' },
  { icon: BadgeCheck, layer: 'Verification grid', title: 'Independent financial verification', text: 'Deterministic rules are intended to verify financial calculations separately from AI-generated context.' },
  { icon: Unplug, layer: 'Control core', title: 'Disconnect and revoke consent', text: 'A planned control surface will let people review connected accounts, disconnect them, and revoke access.' },
]

export default function SecuritySection() {
  const [selectedLayer, setSelectedLayer] = useState<number | null>(null)
  const [hoveredLayer, setHoveredLayer] = useState<number | null>(null)
  const activeLayer = hoveredLayer ?? selectedLayer

  return (
    <section className="v3-security" id="security" aria-labelledby="v3-security-title">
      <div className="v3-wrap">
        <div className="v3-security-head">
          <div>
            <div className="v3-label light"><span>06</span>SECURITY &amp; CONTROL</div>
            <h2 id="v3-security-title">Your finances.<br /><em>Your control.</em></h2>
          </div>
          <div className="v3-security-lede">
            <p>Security is a condition of trust, not a banner claim. AFIP&apos;s planned architecture puts identity, permission, and verification around every layer of your financial context.</p>
            <div className="v3-security-posture">
              <span><ShieldCheck size={14} /> PLANNED SECURITY MODEL</span>
              <span>READ-ONLY · ISOLATED · VERIFIABLE</span>
            </div>
          </div>
        </div>
        <div className="v3-security-body">
          <VaultStage activeLayer={activeLayer} layerLabel={activeLayer !== null ? principles[activeLayer].layer : null} />
          <div className="v3-security-principles">
            <div className="v3-protection-head">
              <span>PROTECTION LAYERS</span>
              <span className={activeLayer !== null ? 'is-active' : undefined}>
                {activeLayer !== null ? `LAYER 0${activeLayer + 1} · ${principles[activeLayer].layer.toUpperCase()}` : 'SELECT TO ISOLATE'}
              </span>
            </div>
            {principles.map(({ icon: Icon, title, text, layer }, index) => (
              <button
                type="button"
                className="v3-principle"
                key={title}
                aria-pressed={selectedLayer === index}
                aria-labelledby={`security-layer-title-${index}`}
                aria-describedby={`security-layer-text-${index}`}
                onClick={() => setSelectedLayer((current) => current === index ? null : index)}
                onMouseEnter={() => setHoveredLayer(index)}
                onMouseLeave={() => setHoveredLayer((current) => current === index ? null : current)}
                onFocus={() => setHoveredLayer(index)}
                onBlur={() => setHoveredLayer((current) => current === index ? null : current)}
              >
                <span className="v3-principle-icon" aria-hidden="true"><Icon size={17} /></span>
                <span className="v3-principle-copy">
                  <span className="v3-principle-title" id={`security-layer-title-${index}`}>{title}</span>
                  <span className="v3-principle-text" id={`security-layer-text-${index}`}>{text}</span>
                </span>
                <span className="v3-principle-num" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="sr-only">{layer}</span>
              </button>
            ))}
          </div>
        </div>
        <p className="v3-security-disclosure"><CircleHelp size={15} aria-hidden="true" /><span><b>Planned architecture.</b> AFIP is in development. Banking connectivity, authentication, encryption, and the controls described here have not been implemented or independently verified. No audit or certification is claimed.</span></p>
      </div>
    </section>
  )
}
