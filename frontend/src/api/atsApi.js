import axiosInstance from './axiosInstance.js'

export const analyzeResume = (formData) =>
  axiosInstance.post('/ats/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })

export const getATSById = (id) =>
  axiosInstance.get(`/ats/${id}`)