const pool = require('../database/connection')
const { v4: uuidv4 } = require('uuid')

const getAllContacts = (userId, filters = {}) =>
    new Promise((resolve, reject) => {
        let sql = `
            SELECT contact_id, fullname, email, phone, company, job_title, notes, created_at
            FROM contacts 
            WHERE user_id = $1`
        
        const params = [userId]
        let paramCount = 1

        // Search by name, email, or phone
        if (filters.search) {
            paramCount++
            sql += ` AND (fullname ILIKE $${paramCount} OR email ILIKE $${paramCount} OR phone ILIKE $${paramCount})`
            params.push(`%${filters.search}%`)
        }

        // Sort by fullname
        const sortOrder = filters.sortOrder === 'desc' ? 'DESC' : 'ASC'
        sql += ` ORDER BY fullname ${sortOrder}`

        pool.query(sql, params)
            .then(res => resolve(res.rows))
            .catch(err => reject(err))
    })

const createContact = (userId, fullname, email, phone, company, job_title, notes) =>
    new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO contacts (contact_id, user_id, fullname, email, phone, company, job_title, notes)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            RETURNING *`
        const values = [uuidv4(), userId, fullname, email, phone, company, job_title, notes]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const updateContact = (contactId, fullname, email, phone, company, job_title, notes) =>
    new Promise((resolve, reject) => {
        const sql = `
            UPDATE contacts
            SET fullname = $1, email = $2, phone = $3, company = $4, job_title = $5, notes = $6
            WHERE contact_id = $7 RETURNING fullname, email, phone, company, job_title, notes
        `
        const values = [fullname, email, phone, company, job_title, notes, contactId]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const deleteContact = (contactId) =>
    new Promise((resolve, reject) => {
        const sql = `DELETE FROM contacts WHERE contact_id = $1`
        pool.query(sql, [contactId])
            .then(res => resolve(res.rows))
            .catch(err => reject(err))
    })

const getContactById = (contactId) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT contact_id, fullname, email, phone, company, job_title, notes FROM contacts WHERE contact_id = $1`
        pool.query(sql, [contactId])
            .then(res => resolve(res.rows[0]))
            .catch(err => reject(err))
    })

module.exports = {
    getAllContacts,
    createContact,
    updateContact,
    deleteContact,
    getContactById,
}