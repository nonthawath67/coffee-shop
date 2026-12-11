import { readFile } from 'node:fs/promises'
import type { Coffee } from './coffee.ts'

export function isCoffee(value: unknown): value is Coffee {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value && typeof value.id === 'number' &&
    'name' in value && typeof value.name === 'string' &&
    'price' in value && typeof value.price === 'number' &&
    'type' in value && (value.type === 'hot' || value.type === 'iced' || value.type === 'frappe') &&
    'available' in value && typeof value.available === 'boolean'
  )
}

export async function loadMenu(path: string): Promise<Coffee[]> {
  const text = await readFile(path, 'utf8')
  const raw: unknown = JSON.parse(text)
  if (!Array.isArray(raw)) {
    throw new Error('ข้อมูลในไฟล์ JSON ต้องเป็นรูปแบบ Array')
  }

  const validItems: Coffee[] = []
  for (const item of raw) {
    if (isCoffee(item)) {
      validItems.push(item)
    } else {
      console.warn('คำเตือน: พบรายการเมนูผิดรูปแบบและถูกข้ามไป ->', item)
    }
  }
  return validItems
}
