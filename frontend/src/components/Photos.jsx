import { useEffect, useState } from 'react'
import { photosApi } from '../api'
import { useLang } from '../i18n/LangContext'
import Icon from './Icon'

export default function Photos({ plotId }) {
  const { L } = useLang()
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const load = async () => {
    const list = await photosApi.list(plotId)
    setItems(await Promise.all(list.map(async p => ({ id: p.id, url: await photosApi.url(p.id) }))))
  }
  useEffect(() => { load().catch(() => {}) }, [plotId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => items.forEach(i => URL.revokeObjectURL(i.url)), [items])

  const upload = async e => {
    const files = [...e.target.files]
    if (!files.length) return
    setBusy(true); setErr('')
    try { for (const f of files) await photosApi.upload(plotId, f); await load() }
    catch (ex) { setErr(ex.message) }
    e.target.value = ''
    setBusy(false)
  }

  return (
    <>
      <h2 className="sec">{L('Photos (land, lease paper)', 'ഫോട്ടോകൾ (സ്ഥലം, പാട്ടക്കരാർ)')}</h2>
      <div className="photos">
        {items.map(i => <a key={i.id} href={i.url} target="_blank" rel="noreferrer"><img src={i.url} alt="" loading="lazy" /></a>)}
        <label className="addphoto">
          <Icon n="camera" s={26} /><span>{busy ? '…' : L('Add', 'ചേർക്കുക')}</span>
          <input id="photo" type="file" accept="image/*" multiple onChange={upload} hidden />
        </label>
      </div>
      {err && <p className="late">{err}</p>}
    </>
  )
}
