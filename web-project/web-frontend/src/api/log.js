import request from '@/utils/request'

export const getLogPage = (params) => request.get('/log/page', { params })
