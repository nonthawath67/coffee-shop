export type CoffeeType = 'hot' | 'iced' | 'frappe'

export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  available: boolean
}

export const initialMenu: Coffee[] = [
  { id: 1, name: 'Espresso', price: 50, type: 'hot', available: true },
  { id: 2, name: 'Iced Latte', price: 65, type: 'iced', available: true },
  { id: 3, name: 'Mocha Frappe', price: 75, type: 'frappe', available: true },
  { id: 4, name: 'Hot Americano', price: 55, type: 'hot', available: false },
  { id: 5, name: 'Iced Caramel Macchiato', price: 70, type: 'iced', available: true },
]
