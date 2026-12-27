import { Hono } from 'hono'
import {
  CoffeeService,
  type CoffeeRepository,
  type CoffeeType,
  type NewCoffee,
} from '../services/CoffeeService.ts'

const VALID_TYPES: readonly CoffeeType[] = ['hot', 'iced', 'frappe']

const initialCoffees: NewCoffee[] = [
  { name: 'Espresso', price: 50, type: 'hot', description: 'กาแฟเอสเปรสโซเข้มข้น', available: true },
  { name: 'Iced Latte', price: 65, type: 'iced', description: 'ลาเต้เย็นนุ่มละมุน', available: true },
  { name: 'Mocha Frappe', price: 75, type: 'frappe', description: 'มอคค่าปั่นหอมช็อกโกแลต', available: true },
  { name: 'Hot Americano', price: 55, type: 'hot', description: 'อเมริกาโน่ร้อนรสกลมกล่อม', available: false },
  { name: 'Iced Caramel Macchiato', price: 70, type: 'iced', description: 'คาราเมลมัคคิอาโตเย็นหอมหวาน', available: true },
]

// Model: service ที่ดูแลข้อมูลเมนูกาแฟ (สร้างระดับโมดูล ใช้ร่วมกันทุก request)
let coffeeService: CoffeeRepository = new CoffeeService(initialCoffees)

export function resetCoffees(): void {
  coffeeService = new CoffeeService(initialCoffees)
}

function isCoffeeType(value: unknown): value is CoffeeType {
  return typeof value === 'string' && (VALID_TYPES as readonly string[]).includes(value)
}

function parseId(raw: string): number | null {
  const id = Number(raw)
  if (!Number.isInteger(id) || id <= 0) return null
  return id
}

// Controller: รับ request ตรวจ input เรียก service แล้วตอบ JSON
// path ในไฟล์นี้เป็น path ย่อย เพราะ app.ts mount ไว้ที่ /api/coffees
export const coffeesRoute = new Hono()
  .get('/', async (c) => {
    const typeParam = c.req.query('type')
    const availableParam = c.req.query('available')

    let result = await coffeeService.findAll()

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

  .get('/:id', async (c) => {
    const id = parseId(c.req.param('id'))
    if (id === null) {
      return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
    }

    const coffee = await coffeeService.findById(id)
    return coffee ? c.json(coffee) : c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
  })

  .post('/', async (c) => {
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

    const coffee = await coffeeService.create({
      name: name.trim(),
      price,
      type,
      description: description ?? '',
      available: available ?? true,
    })

    return c.json(coffee, 201)
  })

  .patch('/:id', async (c) => {
    const id = parseId(c.req.param('id'))
    if (id === null) {
      return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
    }

    const existing = await coffeeService.findById(id)
    if (!existing) {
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

    const updates: Partial<NewCoffee> = {}

    if ('name' in body) {
      if (typeof body.name !== 'string' || body.name.trim() === '') {
        return c.json({ error: 'ชื่อเมนู (name) ต้องไม่เป็นค่าว่าง' }, 400)
      }
      updates.name = body.name.trim()
    }

    if ('price' in body) {
      if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price <= 0) {
        return c.json({ error: 'ราคา (price) ต้องเป็นตัวเลขมากกว่า 0' }, 400)
      }
      updates.price = body.price
    }

    if ('type' in body) {
      if (!isCoffeeType(body.type)) {
        return c.json({ error: 'ประเภท (type) ต้องเป็น hot, iced หรือ frappe' }, 400)
      }
      updates.type = body.type
    }

    if ('description' in body && body.description !== undefined) {
      if (typeof body.description !== 'string') {
        return c.json({ error: 'description ต้องเป็นข้อความ (string)' }, 400)
      }
      updates.description = body.description
    }

    if ('available' in body) {
      if (typeof body.available !== 'boolean') {
        return c.json({ error: 'available ต้องเป็น boolean (true/false)' }, 400)
      }
      updates.available = body.available
    }

    const updated = await coffeeService.update(id, updates)
    if (!updated) {
      return c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
    }
    return c.json(updated)
  })

  .delete('/:id', async (c) => {
    const id = parseId(c.req.param('id'))
    if (id === null) {
      return c.json({ error: 'id ต้องเป็นจำนวนเต็มบวก' }, 400)
    }

    const deleted = await coffeeService.remove(id)
    if (!deleted) {
      return c.json({ error: 'ไม่พบเมนูที่ต้องการ' }, 404)
    }

    return c.body(null, 204)
  })
