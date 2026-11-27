import api from './api.js'

export const signup = async body => (await api.post('/auth/signup', body)).data
export const signin = async body => (await api.post('/auth/signin', body)).data
export const verifyToken = async () => (await api.get('/auth/verifyToken')).data
export const forgotPassword = async email => (await api.post('/auth/forgotPasswords', { email })).data
export const verifyResetCode = async resetCode => (await api.post('/auth/verifyResetCode', { resetCode })).data
export const resetPassword = async (email, newPassword) => (await api.put('/auth/resetPassword', { email, newPassword })).data
export const changePassword = async ({ currentPassword, password, rePassword }) => (await api.put('/users/changeMyPassword', { currentPassword, password, rePassword })).data
export const updateMe = async body => (await api.put('/users/updateMe/', body)).data
