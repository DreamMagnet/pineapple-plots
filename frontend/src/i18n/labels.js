// Shared wording and colours, as [English, Malayalam, colour?].
export const JOB = {
  fert: ['Fertilizer', 'വളം ഇടണം', '#2f7d4f'],
  pest: ['Check for mealy bug', 'മീലിമൂട്ട പരിശോധന', '#6b7d2f'],
  spray: ['Flowering spray', 'ഹോർമോൺ സ്പ്രേ', '#f2b705'],
  harvest: ['Harvest', 'വിളവെടുപ്പ്', '#e07a1f'],
  rent: ['Pay rent', 'പാട്ടം കൊടുക്കണം', '#c2410c'],
  lease: ['Lease ending soon', 'പാട്ടം തീരാറായി', '#c2410c'],
  leaseEnd: ['Lease ends, hand land back', 'പാട്ടം തീരുന്നു, സ്ഥലം തിരികെ നൽകുക', '#c2410c'],
}

export const STAGE = {
  growing: ['Growing', 'വളരുന്നു', '#7fbf8f'],
  spray: ['Spray due', 'സ്പ്രേ സമയം', '#f2b705'],
  fruit: ['Fruit forming', 'കായ് വളരുന്നു', '#e07a1f'],
  harvest: ['Harvesting', 'വിളവെടുപ്പ്', '#2f7d4f'],
  finished: ['Crop finished', 'വിള തീർന്നു', '#9aa5a0'],
  none: ['No planting date', 'നടീൽ തീയതി ഇല്ല', '#cfd8d2'],
}

export const LEASE_STATUS = {
  running: ['Running', 'നടക്കുന്നു', '#2f7d4f'],
  ending: ['Ends within 6 months', '6 മാസത്തിനകം തീരും', '#f2b705'],
  ended: ['Ended', 'തീർന്നു', '#c2410c'],
}

export const EXPENSE_KINDS = {
  rent: ['Rent', 'പാട്ടം'],
  suckers: ['Suckers / planting', 'കന്ന് / നടീൽ'],
  manure: ['Manure', 'ചാണകം / ജൈവവളം'],
  fertilizer: ['Fertilizer', 'രാസവളം'],
  chemicals: ['Sprays / chemicals', 'മരുന്ന് / സ്പ്രേ'],
  labour: ['Labour', 'പണിക്കൂലി'],
  transport: ['Transport', 'വണ്ടിക്കൂലി'],
  shade: ['Shade net / cover', 'തണൽ വല / മൂടൽ'],
  other: ['Other', 'മറ്റുള്ളവ'],
}

export const pick = (L, pair) => L(pair[0], pair[1])
