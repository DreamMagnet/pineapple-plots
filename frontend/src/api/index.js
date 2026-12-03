import { request } from './client'

export const authApi = {
  login: (email, password) => {
    const form = new URLSearchParams({ username: email, password })
    return request('/auth/login', { method: 'POST', form })
  },
  me: () => request('/auth/me'),
}

export const plotsApi = {
  list: () => request('/plots'),
  get: id => request(`/plots/${id}`),
  create: body => request('/plots', { method: 'POST', body }),
  update: (id, body) => request(`/plots/${id}`, { method: 'PUT', body }),
  remove: id => request(`/plots/${id}`, { method: 'DELETE' }),
}

export const jobsApi = {
  list: (ahead, behind = 60) => request('/jobs', { params: { ahead, behind } }),
  markDone: (plot_id, job_key) => request('/jobs/done', { method: 'POST', body: { plot_id, job_key } }),
  markNotDone: (plot_id, job_key) => request('/jobs/done', { method: 'DELETE', params: { plot_id, job_key } }),
}

export const moneyApi = {
  summary: year => request('/money/summary', { params: { year } }),
  sales: plot_id => request('/sales', { params: { plot_id } }),
  addSale: body => request('/sales', { method: 'POST', body }),
  expenses: plot_id => request('/expenses', { params: { plot_id } }),
  addExpense: body => request('/expenses', { method: 'POST', body }),
  prices: () => request('/prices'),
  addPrice: body => request('/prices', { method: 'POST', body }),
}

export const photosApi = {
  list: plotId => request(`/plots/${plotId}/photos`),
  upload: (plotId, file) => { const form = new FormData(); form.append('file', file); return request(`/plots/${plotId}/photos`, { method: 'POST', form }) },
  // <img> cannot send the login header, so fetch the image and hand back a blob URL
  url: async id => URL.createObjectURL(await (await request(`/photos/${id}`, { raw: true })).blob()),
}

export const dashboardApi = {
  get: () => request('/dashboard'),
  weather: (lat, lng) => request('/weather', { params: { lat, lng } }),
}

export const newsApi = {
  list: (topic, lang) => request('/news', { params: { topic, lang } }),
  market: () => request('/market'),
}
