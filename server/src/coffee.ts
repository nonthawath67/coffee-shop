export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', description: 'กาแฟเอสเปรสโซเข้มข้น', available: true },
  { id: 2, name: 'Iced Latte', price: 65, type: 'iced', description: 'ลาเต้เย็นนุ่มละมุน', available: true },
  { id: 3, name: 'Mocha Frappe', price: 75, type: 'frappe', description: 'มอคค่าปั่นหอมช็อกโกแลต', available: true },
  { id: 4, name: 'Hot Americano', price: 55, type: 'hot', description: 'อเมริกาโน่ร้อนรสกลมกล่อม', available: false },
  { id: 5, name: 'Iced Caramel Macchiato', price: 70, type: 'iced', description: 'คาราเมลมัคคิอาโตเย็นหอมหวาน', available: true },
]
