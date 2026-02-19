import { Router } from 'express'
import { supabase } from '../config/supabase.js'

const router = Router()

// POST /api/residents/register
router.post('/register', async (req, res) => {
  const { fullName, estateId } = req.body

  if (!fullName || !estateId) {
    return res.status(400).json({ error: 'fullName and estateId are required' })
  }

  // Verify estate exists
  const { data: estate, error: estateError } = await supabase
    .from('estates')
    .select('*')
    .eq('id', estateId)
    .single()

  if (estateError || !estate) {
    return res.status(404).json({ error: 'Estate not found' })
  }

  const uniqueId = `AUT-${Math.floor(10000 + Math.random() * 90000)}`
  const firstName = fullName.trim().split(' ')[0]

  const { data: resident, error } = await supabase
    .from('residents')
    .insert({
      full_name: fullName.trim(),
      first_name: firstName,
      unique_id: uniqueId,
      estate_id: estateId,
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  res.status(201).json({ resident: { ...resident, estate } })
})

// POST /api/residents/login
router.post('/login', async (req, res) => {
  const { uniqueId } = req.body

  if (!uniqueId) return res.status(400).json({ error: 'uniqueId is required' })

  const { data: resident, error } = await supabase
    .from('residents')
    .select('*, estates(*)')
    .ilike('unique_id', uniqueId.trim())
    .single()

  if (error || !resident) {
    return res.status(404).json({ error: 'Resident not found. Check your Unique ID and try again.' })
  }

  res.json({ resident })
})

// GET /api/residents/:id/visitors - get all visitors for a resident
router.get('/:id/visitors', async (req, res) => {
  const { id } = req.params

  const { data, error } = await supabase
    .from('visitors')
    .select('*')
    .eq('resident_id', id)
    .order('created_at', { ascending: false })

  if (error) return res.status(500).json({ error: error.message })

  res.json({ visitors: data })
})

export default router
