import { useState } from 'react'
import { useLang } from '../lib/lang'
import { TopBar, Icon, Empty } from '../ui'
import { leaseStatus, STATUS_COLOR, leaseLeft, leaseProgress, cropStage, STAGE } from '../lib/crop'

export default function Plots({ data, jobs }) {
  const { L } = useLang()
  const [q, setQ] = useState('')
  const list = data.plots.filter(p => (p.name + ' ' + (p.village || '') + ' ' + (p.owner_name || '')).toLowerCase().includes(q.toLowerCase()))
  const order = { ending: 0, running: 1, ended: 2 }
  list.sort((a, b) => order[leaseStatus(a)] - order[leaseStatus(b)])
  return (
    <>
      <TopBar title={L('Plots', 'തോട്ടങ്ങൾ')} right={<a className="btn gold" href="#new"><Icon n="plus" s={18} />{L('Add', 'ചേർക്കുക')}</a>} />
      <div className="pad">
        {data.plots.length > 3 && <input className="search" id="search" placeholder={L('Search plot, village or owner', 'തോട്ടം, സ്ഥലം, ഉടമ തിരയുക')} value={q} onChange={e => setQ(e.target.value)} />}
        {!data.plots.length && <Empty><p>{L('No plots yet.', 'തോട്ടങ്ങൾ ഇല്ല.')}</p><a className="btn gold big" href="#new">{L('Add plot', 'പുതിയ തോട്ടം')}</a></Empty>}
        <div className="cards">
          {list.map(p => {
            const st = leaseStatus(p), stage = cropStage(jobs.filter(j => j.plot.id === p.id))
            return (
              <a className="pcard" key={p.id} href={'#plot/' + p.id}>
                <div className="pc-top"><b>{p.name}</b><span className="dotlab"><i style={{ background: STATUS_COLOR[st] }} />{leaseLeft(p, L)}</span></div>
                <small className="muted">{[p.village, p.area_acres && `${p.area_acres} ${L('acres', 'ഏക്കർ')}`, p.owner_name].filter(Boolean).join(' · ')}</small>
                <div className="pbar"><div style={{ width: leaseProgress(p) + '%', background: STATUS_COLOR[st] }} /></div>
                <small><i className="sw" style={{ background: STAGE[stage][2] }} />{L(STAGE[stage][0], STAGE[stage][1])}</small>
              </a>
            )
          })}
        </div>
      </div>
    </>
  )
}
