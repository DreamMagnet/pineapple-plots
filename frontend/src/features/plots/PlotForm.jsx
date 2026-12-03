import { useEffect, useState } from 'react'
import { plotsApi } from '../../api'
import Icon from '../../components/Icon'
import TopBar from '../../components/TopBar'
import { ErrorBox, Field, Loading } from '../../components/ui'
import { navigate } from '../../hooks/useRoute'
import { useLang } from '../../i18n/LangContext'
import { addMonths, iso, parse } from '../../lib/dates'
import LocationPicker from './LocationPicker'

const BLANK = {
  name: '', village: '', landmark: '', lat: null, lng: null, owner_name: '', owner_phone: '', area_acres: '',
  lease_start: '', lease_end: '', rent_per_year: '', advance: '', planting_date: '', plant_count: '',
  kg_per_plant: '1.3', variety: 'Mauritius', notes: '',
}
const FIELDS = Object.keys(BLANK)

const toForm = plot => Object.fromEntries(FIELDS.map(k => [k, plot[k] ?? (k === 'lat' || k === 'lng' ? null : '')]))
const toBody = form => Object.fromEntries(FIELDS.map(k => [k, form[k] === '' ? null : form[k]]))

export default function PlotForm({ id }) {
  const { L } = useLang()
  const [form, setForm] = useState(id ? null : BLANK)
  const [loadError, setLoadError] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => { if (id) plotsApi.get(id).then(p => setForm(toForm(p))).catch(setLoadError) }, [id])

  const back = id ? '#plot/' + id : '#plots'
  const title = id ? L('Edit plot', 'തോട്ടം തിരുത്തുക') : L('New plot', 'പുതിയ തോട്ടം')
  if (loadError) return <><TopBar title={title} back={back} /><ErrorBox error={loadError} /></>
  if (!form) return <><TopBar title={title} back={back} /><Loading /></>

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const input = (k, props = {}) => <input id={k} value={form[k] ?? ''} onChange={e => set(k, e.target.value)} {...props} />
  const onLeaseStart = v => setForm(f => ({ ...f, lease_start: v, lease_end: f.lease_end || (v ? iso(addMonths(parse(v), 36)) : '') }))

  const save = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const saved = id ? await plotsApi.update(id, toBody(form)) : await plotsApi.create(toBody(form))
      navigate('plot/' + saved.id)
    } catch (ex) { setError(ex.message); setBusy(false) }
  }
  const remove = async () => {
    if (!confirmDelete) return setConfirmDelete(true)
    await plotsApi.remove(id)
    navigate('plots')
  }

  return (
    <>
      <TopBar title={title} back={back} />
      <form className="pad form plotform" onSubmit={save}>
        <h2 className="sec wide">{L('Where', 'സ്ഥലം')}</h2>
        <Field label={L('Plot name *', 'തോട്ടത്തിന്റെ പേര് *')} wide>{input('name', { required: true, placeholder: L('e.g. Kalloorkad near temple', 'ഉദാ: കല്ലൂർക്കാട് അമ്പലത്തിനടുത്ത്') })}</Field>
        <Field label={L('Village / panchayat', 'സ്ഥലം / പഞ്ചായത്ത്')}>{input('village')}</Field>
        <Field label={L('Landmark', 'അടയാളം')}>{input('landmark')}</Field>
        <LocationPicker pos={form.lat != null && form.lng != null ? [Number(form.lat), Number(form.lng)] : null}
          onChange={([lat, lng]) => setForm(f => ({ ...f, lat, lng }))} />

        <h2 className="sec wide">{L('Owner and lease', 'ഉടമയും പാട്ടവും')}</h2>
        <Field label={L('Owner name', 'ഉടമയുടെ പേര്')}>{input('owner_name')}</Field>
        <Field label={L('Owner phone', 'ഉടമയുടെ ഫോൺ')}>{input('owner_phone', { type: 'tel', inputMode: 'tel' })}</Field>
        <Field label={L('Lease start', 'പാട്ടം തുടങ്ങിയത്')}><input id="lease_start" type="date" value={form.lease_start} onChange={e => onLeaseStart(e.target.value)} /></Field>
        <Field label={L('Lease end', 'പാട്ടം തീരുന്നത്')}>{input('lease_end', { type: 'date' })}</Field>
        <Field label={L('Yearly rent (₹)', 'വാർഷിക പാട്ടം (₹)')}>{input('rent_per_year', { type: 'number', inputMode: 'decimal', min: 0 })}</Field>
        <Field label={L('Advance paid (₹)', 'അഡ്വാൻസ് (₹)')}>{input('advance', { type: 'number', inputMode: 'decimal', min: 0 })}</Field>
        <Field label={L('Area (acres)', 'വിസ്തീർണം (ഏക്കർ)')}>{input('area_acres', { type: 'number', step: '0.01', inputMode: 'decimal', min: 0 })}</Field>
        <small className="muted wide">{L('100 cents = 1 acre.', '100 സെന്റ് = 1 ഏക്കർ.')}</small>

        <h2 className="sec wide">{L('Crop', 'വിള')}</h2>
        <Field label={L('Planting date', 'നടീൽ തീയതി')}>{input('planting_date', { type: 'date' })}</Field>
        <Field label={L('Number of plants', 'ചെടികളുടെ എണ്ണം')}>{input('plant_count', { type: 'number', inputMode: 'numeric', min: 0 })}</Field>
        <Field label={L('Expected kg per plant', 'ഒരു ചെടിയിൽ നിന്ന് (kg)')}>{input('kg_per_plant', { type: 'number', step: '0.1', inputMode: 'decimal', min: 0.1 })}</Field>
        <Field label={L('Variety', 'ഇനം')}>{input('variety')}</Field>
        <Field label={L('Notes', 'കുറിപ്പ്')} wide><textarea id="notes" rows="3" value={form.notes ?? ''} onChange={e => set('notes', e.target.value)} /></Field>

        {error && <p className="late wide">{error}</p>}
        <button className="btn gold big wide" disabled={busy}>{busy ? '…' : L('Save plot', 'സേവ് ചെയ്യുക')}</button>
        {id && <button type="button" className="btn danger wide" onClick={remove}><Icon n="trash" s={18} />
          {confirmDelete ? L('Tap again to delete this plot and all its records', 'എല്ലാ വിവരങ്ങളും മായ്ക്കാൻ വീണ്ടും തൊടുക') : L('Delete plot', 'തോട്ടം മായ്ക്കുക')}</button>}
      </form>
    </>
  )
}
