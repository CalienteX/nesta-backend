import { Router } from 'express'
import { supabase } from '../config/supabase.js'

const router = Router()

// POST /api/visitors - register a visitor
router.post('/', async (req, res) => {
  const { residentId, visitorName, visitDate, visitTime, estateCode } = req.body

  if (!residentId || !visitorName || !visitDate) {
    return res.status(400).json({ error: 'residentId, visitorName and visitDate are required' })
  }

  const prefix = estateCode ? estateCode.split('-')[0] : 'NST'
  const passId = `${prefix}-${Math.floor(10000 + Math.random() * 90000)}`

  const { data: visitor, error } = await supabase
    .from('visitors')
    .insert({
      resident_id: residentId,
      visitor_name: visitorName.trim(),
      visit_date: visitDate.trim(),
      visit_time: visitTime || null,
      pass_id: passId,
    })
    .select()
    .single()

  if (error) return res.status(500).json({ error: error.message })

  res.status(201).json({ visitor })
})

// GET /api/visitors/verify/:passId - security guard verifies a pass
router.get('/verify/:passId', async (req, res) => {
  const { passId } = req.params

  const { data: visitor, error } = await supabase
    .from('visitors')
    .select('*, residents(full_name, estates(name))')
    .ilike('pass_id', passId.trim())
    .single()

  if (error || !visitor) {
    return res.status(404).json({ error: 'Invalid Pass ID. Entry not authorized.' })
  }

  res.json({ visitor, valid: true })
})

export default router
