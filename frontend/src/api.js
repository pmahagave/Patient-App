import axios from 'axios';

const API = axios.create({ baseURL: 'https://patient-app-9tnj.onrender.com/patients' });

export const getPatients = () => API.get('/patients');
export const addPatient = (data) => API.post('/patients', data);
export const updatePatient = (id, data) => API.put(`/patients/${id}`, data);
export const deletePatient = (id) => API.delete(`/patients/${id}`);
export const dischargePatient = (id) => API.patch(`/patients/${id}/discharge`);