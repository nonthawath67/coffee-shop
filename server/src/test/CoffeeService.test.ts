import { describe, expect, it } from 'vitest'
import { CoffeeService } from '../services/CoffeeService.ts'

describe('CoffeeService (in-memory)', () => {
  it('(ก) รับข้อมูลเริ่มต้นผ่าน constructor และกำหนด id อัตโนมัติเริ่มที่ 1', async () => {
    const service = new CoffeeService([
      { name: 'Espresso', price: 50, type: 'hot', description: 'เข้มข้น', available: true },
      { name: 'Iced Latte', price: 65, type: 'iced', description: 'นุ่มละมุน', available: true },
    ])
    expect(await service.findAll()).toEqual([
      { id: 1, name: 'Espresso', price: 50, type: 'hot', description: 'เข้มข้น', available: true },
      { id: 2, name: 'Iced Latte', price: 65, type: 'iced', description: 'นุ่มละมุน', available: true },
    ])
  })

  it('(ข) create แล้ว findById เจอเมนูที่สร้าง', async () => {
    const service = new CoffeeService()
    const created = await service.create({
      name: 'Mocha Frappe',
      price: 75,
      type: 'frappe',
      description: 'หอมช็อกโกแลต',
      available: true,
    })
    expect(await service.findById(created.id)).toEqual(created)
  })

  it('(ค) update เปลี่ยนเฉพาะฟิลด์ที่ส่งมา รวมถึงเปลี่ยน available เป็น false และ price เป็น 0 ได้', async () => {
    const service = new CoffeeService([
      { name: 'Latte', price: 60, type: 'hot', description: 'ลาเต้ร้อน', available: true },
    ])
    const updated = await service.update(1, { available: false, price: 0 })
    expect(updated).toEqual({
      id: 1,
      name: 'Latte',
      price: 0,
      type: 'hot',
      description: 'ลาเต้ร้อน',
      available: false,
    })
  })

  it('(ง) update และ findById สำหรับ id ที่ไม่มีอยู่คืน undefined', async () => {
    const service = new CoffeeService([
      { name: 'Americano', price: 55, type: 'hot', description: '', available: true },
    ])
    expect(await service.findById(99)).toBeUndefined()
    expect(await service.update(99, { name: 'Unknown' })).toBeUndefined()
  })

  it('(จ) remove คืน true เมื่อลบได้ และ false เมื่อลบซ้ำหรือไม่มีอยู่', async () => {
    const service = new CoffeeService([
      { name: 'Cappuccino', price: 60, type: 'hot', description: '', available: true },
    ])
    expect(await service.remove(1)).toBe(true)
    expect(await service.remove(1)).toBe(false)
  })
})
