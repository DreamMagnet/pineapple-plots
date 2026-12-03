import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { useLang } from '../lib/lang'
import { Sheet, Field } from '../ui'
import { iso, today } from '../lib/dates'

export const EXPENSE_KINDS = {
  rent: ['Rent', 'പാട്ടം'], suckers: ['Suckers / planting', 'കന്ന് / നടീൽ'], manure: ['Manure', 'ചാണകം / ജൈവവളം'],
  fertilizer: ['Fertilizer', 'രാസവളം'], chemicals: ['Sprays / chemicals', 'മരുന്ന് / സ്പ്രേ'], labour: ['Labour', 'പണിക്കൂലി'],
  transport: ['Transport', 'വണ്ടിക്കൂലി'], shade: ['Shade net / cover', 'തണൽ വല / മൂടൽ'], other: ['Other', 'മറ്റുള്ളവ'],
}

function PlotSelect({ plots, value, onChange }) {
  const { L } = useLang()
  return (
    <select id="plot" value={value} onChange={e => onChange(e.target.value)} required>
      <option value="">{L('Choose plot', 'തോട്ടം തിരഞ്ഞെടുക്കുക')}</option>
      {plots.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  )
}

function useSave(table, onDone) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const save = async row => {
    setBusy(true); setErr('')
    const { error } = await supabase.from(table).insert(row)
    setBusy(false)
    if (error) setErr(error.message); else onDone()
  }
  return { busy, err, save }
}

export function SaleForm({ plots, plotId = '', price, onClose, reload }) {
  const { L } = useLang()
  const [f, setF] = useState({ plot_id: plotId, sold_on: iso(today()), kg: '', rate_per_kg: price?.rate_per_kg ?? '', amount: '', buyer: '' })
  const set = (k, v) => setF(o => ({ ...o, [k]: v }))
  const auto = f.kg && f.rate_per_kg ? Math.round(f.kg * f.rate_per_kg) : ''
  const { busy, err, save } = useSave('sales', async () => { await reload(); onClose() })
  return (
    <Sheet title={L('Add sale', 'വിൽപ്പന ചേർക്കുക')} onClose={onClose}>
      <form className="form" onSubmit={e => { e.preventDefault(); save({ ...f, kg: f.kg || null, rate_per_kg: f.rate_per_kg || null, amount: f.amount || auto }) }}>
        <Field label={L('Plot', 'തോട്ടം')} wide><PlotSelect plots={plots} value={f.plot_id} onChange={v => set('plot_id', v)} /></Field>
        <Field label={L('Date', 'തീയതി')}><input id="sold_on" type="date" value={f.sold_on} onChange={e => set('sold_on', e.target.value)} /></Field>
        <Field label={L('Weight (kg)', 'തൂക്കം (kg)')}><input id="kg" type="number" inputMode="decimal" value={f.kg} onChange={e => set('kg', e.target.value)} /></Field>
        <Field label={L('Rate per kg (₹)', 'കിലോയ്ക്ക് വില (₹)')}><input id="rate" type="number" inputMode="decimal" value={f.rate_per_kg} onChange={e => set('rate_per_kg', e.target.value)} /></Field>
        <Field label={L('Amount (₹)', 'തുക (₹)')}><input id="amount" type="number" inputMode="decimal" placeholder={auto ? String(auto) : ''} required={!auto} value={f.amount} onChange={e => set('amount', e.target.value)} /></Field>
        <Field label={L('Buyer', 'വാങ്ങിയത്')} wide><input id="buyer" value={f.buyer} onChange={e => set('buyer', e.target.value)} /></Field>
        {err && <p className="late wide">{err}</p>}
        <button className="btn gold big wide" disabled={busy}>{L('Save', 'സേവ്')}</button>
      </form>
    </Sheet>
  )
}

export function ExpenseForm({ plots, plotId = '', onClose, reload }) {
  const { L } = useLang()
  const [f, setF] = useState({ plot_id: plotId, spent_on: iso(today()), kind: 'labour', amount: '', notes: '' })
  const set = (k, v) => setF(o => ({ ...o, [k]: v }))
  const { busy, err, save } = useSave('expenses', async () => { await reload(); onClose() })
  return (
    <Sheet title={L('Add expense', 'ചെലവ് ചേർക്കുക')} onClose={onClose}>
      <form className="form" onSubmit={e => { e.preventDefault(); save(f) }}>
        <Field label={L('Plot', 'തോട്ടം')} wide><PlotSelect plots={plots} value={f.plot_id} onChange={v => set('plot_id', v)} /></Field>
        <Field label={L('Type', 'ഇനം')}><select id="kind" value={f.kind} onChange={e => set('kind', e.target.value)}>{Object.entries(EXPENSE_KINDS).map(([k, [en, ml]]) => <option key={k} value={k}>{L(en, ml)}</option>)}</select></Field>
        <Field label={L('Amount (₹)', 'തുക (₹)')}><input id="amount" type="number" inputMode="decimal" required value={f.amount} onChange={e => set('amount', e.target.value)} /></Field>
        <Field label={L('Date', 'തീയതി')}><input id="spent_on" type="date" value={f.spent_on} onChange={e => set('spent_on', e.target.value)} /></Field>
        <Field label={L('Note', 'കുറിപ്പ്')}><input id="notes" value={f.notes} onChange={e => set('notes', e.target.value)} /></Field>
        {err && <p className="late wide">{err}</p>}
        <button className="btn gold big wide" disabled={busy}>{L('Save', 'സേവ്')}</button>
      </form>
    </Sheet>
  )
}

export function PriceForm({ onClose, reload }) {
  const { L } = useLang()
  const [f, setF] = useState({ priced_on: iso(today()), market: 'Vazhakulam', grade: 'Green', rate_per_kg: '' })
  const set = (k, v) => setF(o => ({ ...o, [k]: v }))
  const { busy, err, save } = useSave('prices', async () => { await reload(); onClose() })
  return (
    <Sheet title={L('Today\'s price', 'ഇന്നത്തെ വില')} onClose={onClose}>
      <form className="form" onSubmit={e => { e.preventDefault(); save(f) }}>
        <Field label={L('Rate per kg (₹)', 'കിലോയ്ക്ക് വില (₹)')}><input id="rate" type="number" inputMode="decimal" required autoFocus value={f.rate_per_kg} onChange={e => set('rate_per_kg', e.target.value)} /></Field>
        <Field label={L('Date', 'തീയതി')}><input id="priced_on" type="date" value={f.priced_on} onChange={e => set('priced_on', e.target.value)} /></Field>
        <Field label={L('Market', 'മാർക്കറ്റ്')}><input id="market" value={f.market} onChange={e => set('market', e.target.value)} /></Field>
        <Field label={L('Grade', 'ഗ്രേഡ്')}><select id="grade" value={f.grade} onChange={e => set('grade', e.target.value)}><option value="Green">{L('Green', 'പച്ച')}</option><option value="Ripe">{L('Ripe', 'പഴുത്തത്')}</option><option value="Special">{L('Special / export', 'സ്പെഷ്യൽ')}</option></select></Field>
        {err && <p className="late wide">{err}</p>}
        <button className="btn gold big wide" disabled={busy}>{L('Save', 'സേവ്')}</button>
      </form>
    </Sheet>
  )
}
