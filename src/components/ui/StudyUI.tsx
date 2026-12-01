import { BadgeCheck, BookOpen, ChartNoAxesCombined, CodeXml, Database, Fingerprint, GitFork, Layers3, ScanSearch, ShieldCheck, Siren, TriangleAlert } from 'lucide-react'
import type { BadgeKind } from '../../data/types'

export const unitIcons = {
  forensic: ScanSearch, shield: ShieldCheck, robot: Fingerprint, database: Database,
  layers: Layers3, chart: ChartNoAxesCombined, code: CodeXml, workflow: GitFork,
}

const badges = {
  rule: { title: 'Core rule / Mandate', icon: BookOpen },
  alert: { title: 'Critical indicator / Alert', icon: Siren },
  workflow: { title: 'Solved proof / Workflow', icon: BadgeCheck },
  trap: { title: 'ICAI exam trap / Discrepancy', icon: TriangleAlert },
}

export function Badge({ kind }: { kind: BadgeKind }) {
  const { title, icon: Icon } = badges[kind]
  return <span className={`badge badge-${kind}`}><Icon size={13} aria-hidden="true" />{title}</span>
}
