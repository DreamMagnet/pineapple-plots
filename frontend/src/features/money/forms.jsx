import { useState } from 'react'
import { moneyApi } from '../../api'
import { Field, Sheet } from '../../components/ui'
import { useLang } from '../../i18n/LangContext'
import { EXPENSE_KINDS } from '../../i18n/labels'
import { iso, today } from '../../lib/dates'

// Shared form state + save handling for the three money sheets.
function useForm(initial, save, onSaved, onClose) {
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    const body = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v]))
    try { await save(body); await onSaved?.(); onClose() }
    catch (ex) { setError(ex.message); setBusy(false) }
  }
  const input = (k, props = {}) => <input id={k} value={form[k] ?? ''} onChange={e => set(k, e.target.value)} {...props} />
  return { form, set, submit, busy, error, input }
}

function PlotSelect({ plots, value, onChange }) {
  const { L } = useLang()
  return (
    <select id="plot_id" value={value} onChange={e => onChange(e.target.value)} required>
      <option value="">{L('Choose plot', 'തോട്ടം തിരഞ്ഞെടുക്കുക')}</option>
      {plots.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
    </select>
  )
}

function Footer({ error, busy }) {
  const { L } = useLang()
  return <>{error && <p className="late wide">{error}</p>}<button className="btn gold big wide" disabled={busy}>{L('Save', 'സേവ്')}</button></>
}

export function SaleForm({ plots, plotId = '', price, onSaved, onClose }) {
  const { L } = useLang()
  const f = useForm({ plot_id: plotId, sold_on: iso(today()), kg: '', rate_per_kg: price?.rate_per_kg ?? '', amount: '', buyer: '' },
    moneyApi.addSale, onSaved, onClose)
  const auto = f.form.kg && f.form.rate_per_kg ? Math.round(f.form.kg * f.form.rate_per_kg) : ''
  const num = { type: 'number', inputMode: 'decimal', min: 0, step: 'any' }
  return (
    <Sheet title={L('Add sale', 'വിൽപ്പന ചേർക്കുക')} onClose={onClose}>
      <form className="form" onSubmit={f.submit}>
        <Field label={L('Plot', 'തോട്ടം')} wide><PlotSelect plots={plots} value={f.form.plot_id} onChange={v => f.set('plot_id', v)} /></Field>
        <Field label={L('Date', 'തീയതി')}>{f.input('sold_on', { type: 'date', required: true })}</Field>
        <Field label={L('Weight (kg)', 'തൂക്കം (kg)')}>{f.input('kg', num)}</Field>
        <Field label={L('Rate per kg (₹)', 'കിലോയ്ക്ക് വില (₹)')}>{f.input('rate_per_kg', num)}</Field>
        <Field label={L('Amount (₹)', 'തുക (₹)')}>{f.input('amount', { ...num, placeholder: auto ? String(auto) : '', required: !auto })}</Field>
        <Field label={L('Buyer', 'വാങ്ങിയത്')} wide>{f.input('buyer')}</Field>
        <Footer error={f.error} busy={f.busy} />
      </form>
    </Sheet>
  )
}

export function ExpenseForm({ plots, plotId = '', onSaved, onClose }) {
  const { L } = useLang()
  const f = useForm({ plot_id: plotId, spent_on: iso(today()), kind: 'labour', amount: '', notes: '' }, moneyApi.addExpense, onSaved, onClose)
  return (
    <Sheet title={L('Add expense', 'ചെലവ് ചേർക്കുക')} onClose={onClose}>
      <form className="form" onSubmit={f.submit}>
        <Field label={L('Plot', 'തോട്ടം')} wide><PlotSelect plots={plots} value={f.form.plot_id} onChange={v => f.set('plot_id', v)} /></Field>
        <Field label={L('Type', 'ഇനം')}>
          <select id="kind" value={f.form.kind} onChange={e => f.set('kind', e.target.value)}>
            {Object.entries(EXPENSE_KINDS).map(([k, [en, ml]]) => <option key={k} value={k}>{L(en, ml)}</option>)}
          </select>
        </Field>
        <Field label={L('Amount (₹)', 'തുക (₹)')}>{f.input('amount', { type: 'number', inputMode: 'decimal', min: 1, step: 'any', required: true })}</Field>
        <Field label={L('Date', 'തീയതി')}>{f.input('spent_on', { type: 'date', required: true })}</Field>
        <Field label={L('Note', 'കുറിപ്പ്')}>{f.input('notes')}</Field>
        <Footer error={f.error} busy={f.busy} />
      </form>
    </Sheet>
  )
}

export function PriceForm({ onSaved, onClose }) {
  const { L } = useLang()
  const f = useForm({ priced_on: iso(today()), market: 'Vazhakulam', grade: 'Green', rate_per_kg: '' }, moneyApi.addPrice, onSaved, onClose)
  return (
    <Sheet title={L("Today's price", 'ഇന്നത്തെ വില')} onClose={onClose}>
      <form className="form" onSubmit={f.submit}>
        <Field label={L('Rate per kg (₹)', 'കിലോയ്ക്ക് വില (₹)')}>{f.input('rate_per_kg', { type: 'number', inputMode: 'decimal', min: 1, step: 'any', required: true, autoFocus: true })}</Field>
        <Field label={L('Date', 'തീയതി')}>{f.input('priced_on', { type: 'date', required: true })}</Field>
        <Field label={L('Market', 'മാർക്കറ്റ്')}>{f.input('market')}</Field>
        <Field label={L('Grade', 'ഗ്രേഡ്')}>
          <select id="grade" value={f.form.grade} onChange={e => f.set('grade', e.target.value)}>
            <option value="Green">{L('Green', 'പച്ച')}</option><option value="Ripe">{L('Ripe', 'പഴുത്തത്')}</option><option value="Special">{L('Special / export', 'സ്പെഷ്യൽ')}</option>
          </select>
        </Field>
        <Footer error={f.error} busy={f.busy} />
      </form>
    </Sheet>
  )
}
