import { useState } from 'react'
import { plotsApi } from '../../api'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import { Empty, ErrorBox, Loading } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useLang } from '../../i18n/LangContext'
import { LEASE_STATUS, STAGE } from '../../i18n/labels'
import { leaseLeftText } from '../../lib/format'

const ORDER = { ending: 0, running: 1, ended: 2 }

export default function PlotsPage() {
  const { L } = useLang()
  const { data: plots, error, reload } = useApi(plotsApi.list)
  const [q, setQ] = useState('')
  const top = <TopBar title={L('Plots', 'തോട്ടങ്ങൾ')} right={<a className="btn gold" href="#new"><Icon n="plus" s={18} />{L('Add', 'ചേർക്കുക')}</a>} />
  if (error) return <>{top}<ErrorBox error={error} retry={reload} /></>
  if (!plots) return <>{top}<Loading /></>

  const shown = plots
    .filter(p => [p.name, p.village, p.owner_name].join(' ').toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => ORDER[a.lease_status] - ORDER[b.lease_status])

  return (
    <>
      {top}
      <div className="pad">
        {plots.length > 3 && <input className="search" id="search" placeholder={L('Search plot, village or owner', 'തോട്ടം, സ്ഥലം, ഉടമ തിരയുക')} value={q} onChange={e => setQ(e.target.value)} />}
        {!plots.length && <Empty><p>{L('No plots yet.', 'തോട്ടങ്ങൾ ഇല്ല.')}</p><a className="btn gold big" href="#new">{L('Add plot', 'പുതിയ തോട്ടം')}</a></Empty>}
        <div className="cards">
          {shown.map(p => {
            const color = LEASE_STATUS[p.lease_status][2]
            return (
              <a className="pcard" key={p.id} href={'#plot/' + p.id}>
                <div className="pc-top"><b>{p.name}</b><span className="dotlab"><i style={{ background: color }} />{leaseLeftText(p.lease_left, L)}</span></div>
                <small className="muted">{[p.village, p.area_acres && `${Number(p.area_acres)} ${L('acres', 'ഏക്കർ')}`, p.owner_name].filter(Boolean).join(' · ')}</small>
                <div className="pbar"><div style={{ width: p.lease_progress + '%', background: color }} /></div>
                <small><i className="sw" style={{ background: STAGE[p.stage][2] }} />{L(STAGE[p.stage][0], STAGE[p.stage][1])}</small>
              </a>
            )
          })}
        </div>
      </div>
    </>
  )
}
