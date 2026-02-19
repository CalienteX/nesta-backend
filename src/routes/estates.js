import { Router } from 'express'
import { supabase } from '../config/supabase.js'

const router = Router()

// GET /api/estates - list all estates
router.get('/', async (req, res) => {
  const { data, error } = await supabase.from('estates').select('id, name, code')
  if (error) return res.status(500).json({ error: error.message })
  res.json({ estates: data })
})

// POST /api/estates/lookup - find by name or code
router.post('/lookup', async (req, res) => {
  const { query } = req.body
  if (!query) return res.status(400).json({ error: 'Missing query' })

  const { data, error } = await supabase
    .from('estates')
    .select('*')
    .or(`name.ilike.${query.trim()},code.ilike.${query.trim()}`)

  if (error || !data || data.length === 0) {
    return res.status(404).json({ error: `No estate found for "${query}"` })
  }

  res.json({ estate: data[0] })
})

// POST /api/estates - create a new estate (Admin only, future use)
router.post('/', async (req, res) => {
  const { name, bank, accountNumber, accountName } = req.body

  if (!name) return res.status(400).json({ error: 'Estate name is required' })

  // Auto-generate code from name: "Omole Phase 1" → "OMO-4823"
  const prefix = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 3)
  const code = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`

  const { data, error } = await supabase
    .from('estates')
    .insert({ name, code, bank, account_number: accountNumber, account_name: accountName })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  res.status(201).json({ estate: data })
})

export default router
