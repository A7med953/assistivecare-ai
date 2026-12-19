import { useNavigate } from 'react-router-dom'
import { Chip, Table } from '@/components/ui'
import { useLang, useT, fmtDate } from '@/lib/i18n'
import { paths } from '@/config/paths'
import type { Patient, Risk } from '@/types/api'

const RISK: Record<Risk, ['red' | 'amb' | 'grn', string]> = { High: ['red', '#c95a5a'], Medium: ['amb', '#c79a3b'], Low: ['grn', '#3f9a6a'] }

export function RiskChip({ r }: { r: Risk }) {
  const t = useT()
  return <Chip tone={RISK[r][0]}><span className="risk" style={{ background: RISK[r][1] }} />{t.doctor.risk[r]}</Chip>
}

// جدول المرضى — الضغط على صف بيفتح ملف المريض
export function PatientsTable({ list }: { list: Patient[] }) {
  const t = useT(), lang = useLang((s) => s.lang), nav = useNavigate()
  return (
    <Table head={t.doctor.cols}>
      {list.map((p) => (
        <tr key={p.childId} className="click" onClick={() => nav(paths.doctor.patient(p.childId))}>
          <td><div className="row"><div className="av" style={{ width: 34, height: 34 }}>{p.fullName[0]}</div><div><b>{p.fullName}</b><div className="mut">{t.common.years(p.age)}</div></div></div></td>
          <td>{p.diagnosis}</td><td>{p.heartRateBpm}</td><td><RiskChip r={p.risk} /></td><td className="mut">{p.flag}</td><td className="mut">{fmtDate(p.nextVisitAt, lang)}</td>
        </tr>))}
    </Table>
  )
}
