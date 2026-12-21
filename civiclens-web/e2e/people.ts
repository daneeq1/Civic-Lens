/** Invented accounts that exist only in the end-to-end database. */
export const ADMIN = { email: 'admin@example.com', name: 'Akua Admin', password: 'e2e-admin-password' }
export const PASSWORD = 'e2e-password-1'
let counter = 0
export const newEmail = (name: string) => `${name}-${process.pid}-${Date.now()}-${counter++}@example.com`
