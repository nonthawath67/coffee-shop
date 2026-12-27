import { Hono } from 'hono'
import { initialMenu } from './coffee.ts'
import type { Coffee, CoffeeType } from './coffee.ts'

const VALID_TYPES: readonly CoffeeType[] = ['hot', 'iced', 'frappe']

let coffees: Coffee[] = initialMenu.map((item) => ({ ...item }))
let nextId = coffees.reduce((max, item) => Math.max(max, item.id), 0) + 1

export function resetCoffees(): void {
  coffees = initialMenu.map((item) => ({ ...item }))
  nextId = coffees.reduce((max, item) => Math.max(max, item.id), 0) + 1
}

function isCoffeeType(value: unknown): value is CoffeeType {
  return typeof value === 'string' && (VALID_TYPES as readonly string[]).includes(value)
}

function parseId(raw: string): number | null {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) return null
  return id
}

export const app = new Hono()

app.get('/api/hello', (c) => c.json({ message: 'Hello Coffee Shop API' }))

app.get('/api/coffees', (c) => {
  const typeParam = c.req.query('type')
  const availableParam = c.req.query('available')

  let result = coffees

  if (typeParam !== undefined) {
    if (!isCoffeeType(typeParam)) {
      return c.json({ error: 'type ต้องเป็น hot, iced หรือ frappe เท่านั้น' }, 400)
    }
    result = result.filter((item) => item.type === typeParam)
  }

  if (availableParam !== undefined) {
    if (availableParam !== 'true' && availableParam !== 'false') {
      return c.json({ error: 'available ต้องเป็น true หรือ false เท่านั้น' }, 400)
    }
    const wantAvailable = availableParam === 'true'
    result = result.filter((item) => item.available === wantAvailable)
  }

  return c.json(result)
})

app.get('/api/coffees/:id', (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) {
    return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
  }

  const coffee = coffees.find((item) => item.id === id)
  return coffee ? c.json(coffee) : c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
})

app.post('/api/coffees', async (c) => {
  let body: Record<string, unknown>
  try {
    const parsed: unknown = await c.req.json()
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return c.json({ error: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' }, 400)
    }
    body = parsed as Record<string, unknown>
  } catch {
    return c.json({ error: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' }, 400)
  }

  const { name, price, type, description, available } = body

  if (typeof name !== 'string' || name.trim() === '') {
    return c.json({ error: 'กรุณาระบุชื่อเมนู (name)' }, 400)
  }
  if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
    return c.json({ error: 'ราคา (price) ต้องเป็นตัวเลขมากกว่า 0' }, 400)
  }
  if (!isCoffeeType(type)) {
    return c.json({ error: 'ประเภท (type) ต้องเป็น hot, iced หรือ frappe' }, 400)
  }
  if (description !== undefined && typeof description !== 'string') {
    return c.json({ error: 'description ต้องเป็นข้อความ (string)' }, 400)
  }
  if (available !== undefined && typeof available !== 'boolean') {
    return c.json({ error: 'available ต้องเป็น boolean (true/false)' }, 400)
  }

  const coffee: Coffee = {
    id: nextId++,
    name: name.trim(),
    price,
    type,
    description: description ?? '',
    available: available ?? true,
  }

  coffees.push(coffee)
  return c.json(coffee, 201)
})

app.patch('/api/coffees/:id', async (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) {
    return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
  }

  const index = coffees.findIndex((item) => item.id === id)
  if (index === -1) {
    return c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
  }

  let body: Record<string, unknown>
  try {
    const parsed: unknown = await c.req.json()
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return c.json({ error: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' }, 400)
    }
    body = parsed as Record<string, unknown>
  } catch {
    return c.json({ error: 'รูปแบบข้อมูล JSON ไม่ถูกต้อง' }, 400)
  }

  const current = coffees[index]!
  let updatedName = current.name
  let updatedPrice = current.price
  let updatedType = current.type
  let updatedDescription = current.description
  let updatedAvailable = current.available

  if ('name' in body) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      return c.json({ error: 'ชื่อเมนู (name) ต้องไม่เป็นค่าว่าง' }, 400)
    }
    updatedName = body.name.trim()
  }

  if ('price' in body) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price <= 0) {
      return c.json({ error: 'ราคา (price) ต้องเป็นตัวเลขมากกว่า 0' }, 400)
    }
    updatedPrice = body.price
  }

  if ('type' in body) {
    if (!isCoffeeType(body.type)) {
      return c.json({ error: 'ประเภท (type) ต้องเป็น hot, iced หรือ frappe' }, 400)
    }
    updatedType = body.type
  }

  if ('description' in body && body.description !== undefined) {
    if (typeof body.description !== 'string') {
      return c.json({ error: 'description ต้องเป็นข้อความ (string)' }, 400)
    }
    updatedDescription = body.description
  }

  if ('available' in body) {
    if (typeof body.available !== 'boolean') {
      return c.json({ error: 'available ต้องเป็น boolean (true/false)' }, 400)
    }
    updatedAvailable = body.available
  }

  const updated: Coffee = {
    id: current.id,
    name: updatedName,
    price: updatedPrice,
    type: updatedType,
    description: updatedDescription,
    available: updatedAvailable,
  }

  coffees[index] = updated
  return c.json(updated)
})

app.delete('/api/coffees/:id', (c) => {
  const id = parseId(c.req.param('id'))
  if (id === null) {
    return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
  }

  const index = coffees.findIndex((item) => item.id === id)
  if (index === -1) {
    return c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
  }

  coffees.splice(index, 1)
  return c.body(null, 204)
})
