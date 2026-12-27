import { beforeEach, describe, expect, it } from 'vitest'
import { app, resetCoffees } from '../app.ts'
import type { Coffee } from '../coffee.ts'

function sendJson(method: string, path: string, body: unknown) {
  return app.request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

beforeEach(() => {
  resetCoffees()
})

describe('GET /api/hello', () => {
  it('ตอบข้อความทักทายจาก Coffee Shop API', async () => {
    const res = await app.request('/api/hello')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ message: 'Hello Coffee Shop API' })
  })
})

describe('/api/coffees', () => {
  it('GET /api/coffees คืนรายการเมนูเริ่มต้นเป็น array', async () => {
    const res = await app.request('/api/coffees')
    expect(res.status).toBe(200)
    const data = (await res.json()) as Coffee[]
    expect(Array.isArray(data)).toBe(true)
    expect(data.length).toBeGreaterThan(0)
  })

  it('GET /api/coffees รองรับการกรองด้วย query type และ available', async () => {
    const byType = await app.request('/api/coffees?type=iced')
    expect(byType.status).toBe(200)
    const icedItems = (await byType.json()) as Coffee[]
    expect(icedItems.every((item) => item.type === 'iced')).toBe(true)

    const byAvailable = await app.request('/api/coffees?available=false')
    expect(byAvailable.status).toBe(200)
    const unavailableItems = (await byAvailable.json()) as Coffee[]
    expect(unavailableItems.every((item) => item.available === false)).toBe(true)
  })

  it('สร้าง อ่าน แก้ไข และลบเมนูกาแฟได้ครบวงจร', async () => {
    const created = await sendJson('POST', '/api/coffees', {
      name: 'Matcha Latte',
      price: 80,
      type: 'iced',
      available: true,
    })
    expect(created.status).toBe(201)
    const coffee = (await created.json()) as Coffee
    expect(coffee).toMatchObject({
      name: 'Matcha Latte',
      price: 80,
      type: 'iced',
      available: true,
    })

    const found = await app.request(`/api/coffees/${coffee.id}`)
    expect(found.status).toBe(200)
    expect(await found.json()).toEqual(coffee)

    const updated = await sendJson('PATCH', `/api/coffees/${coffee.id}`, {
      price: 85,
      available: false,
    })
    expect(updated.status).toBe(200)
    expect(await updated.json()).toMatchObject({
      id: coffee.id,
      name: 'Matcha Latte',
      price: 85,
      available: false,
    })

    const deleted = await app.request(`/api/coffees/${coffee.id}`, { method: 'DELETE' })
    expect(deleted.status).toBe(204)

    const missing = await app.request(`/api/coffees/${coffee.id}`)
    expect(missing.status).toBe(404)
  })

  it('GET เมนูที่ไม่มีอยู่ได้ 404', async () => {
    const res = await app.request('/api/coffees/999')
    expect(res.status).toBe(404)
    expect(await res.json()).toHaveProperty('error')
  })

  it('POST ข้อมูลไม่ครบหรือไม่ถูกต้องได้ 400', async () => {
    const missingFields = await sendJson('POST', '/api/coffees', { name: 'Incomplete' })
    expect(missingFields.status).toBe(400)
    expect(await missingFields.json()).toHaveProperty('error')

    const badPrice = await sendJson('POST', '/api/coffees', {
      name: 'Free Coffee',
      price: 0,
      type: 'hot',
    })
    expect(badPrice.status).toBe(400)

    const badType = await sendJson('POST', '/api/coffees', {
      name: 'Mystery Drink',
      price: 60,
      type: 'cold',
    })
    expect(badType.status).toBe(400)
  })

  it('POST ไม่ส่ง description และ available จะใช้ค่าเริ่มต้น', async () => {
    const res = await sendJson('POST', '/api/coffees', {
      name: 'Flat White',
      price: 65,
      type: 'hot',
    })
    expect(res.status).toBe(201)
    expect(await res.json()).toMatchObject({
      name: 'Flat White',
      price: 65,
      type: 'hot',
      description: '',
      available: true,
    })
  })

  it('PATCH และ DELETE เมนูที่ไม่มีอยู่ได้ 404', async () => {
    expect((await sendJson('PATCH', '/api/coffees/999', { price: 90 })).status).toBe(404)
    expect((await app.request('/api/coffees/999', { method: 'DELETE' })).status).toBe(404)
  })

  it('id ที่ไม่ใช่จำนวนเต็มบวกได้ 400', async () => {
    expect((await app.request('/api/coffees/abc')).status).toBe(400)
    expect((await sendJson('PATCH', '/api/coffees/0', { price: 50 })).status).toBe(400)
    expect((await app.request('/api/coffees/-1', { method: 'DELETE' })).status).toBe(400)
  })
})
