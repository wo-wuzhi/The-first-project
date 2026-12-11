import request from '@/utils/request'

export const getClazzList = (params) => request.get('/clazzs', { params })

export const getClazzAll = () => request.get('/clazzs/list')

export const getClazzById = (id) => request.get(`/clazzs/${id}`)

export const addClazz = (data) => request.post('/clazzs', data)

export const updateClazz = (data) => request.put('/clazzs', data)

export const deleteClazz = (id) => request.delete(`/clazzs/${id}`)
