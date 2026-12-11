import { initialMenu } from './coffee.ts'
import type { Coffee } from './coffee.ts'
import { CoffeeMenu } from './coffee-menu.ts'
import { loadMenu } from './load-menu.ts'
import {
  addCoffee,
  averagePrice,
  countByType,
  findCoffee,
  listAvailable,
  listByPriceRange,
  orderTotal,
  removeCoffee,
} from './menu-functions.ts'

console.log('=== ส่วนที่ 1: ทดสอบฟังก์ชันจัดการเมนู ===')
const workingMenu: Coffee[] = [...initialMenu]

console.log('เมนูที่พร้อมขาย:')
for (const item of listAvailable(workingMenu)) {
  console.log(`- #${item.id} ${item.name} (${item.type}) ราคา ${item.price} บาท`)
}

const found1 = findCoffee(workingMenu, 2)
const notFound1 = findCoffee(workingMenu, 99)
console.log('ค้นหา id=2:', found1?.name ?? 'ไม่พบ')
console.log('ค้นหา id=99:', notFound1?.name ?? 'ไม่พบ')

console.log('ยอดรวมออร์เดอร์ [1, 2, 2]:', orderTotal(workingMenu, [1, 2, 2]), 'บาท')
try {
  orderTotal(workingMenu, [1, 4])
} catch (error) {
  console.log('สั่งออร์เดอร์ไม่สำเร็จ:', error instanceof Error ? error.message : String(error))
}

addCoffee(workingMenu, { id: 6, name: 'Matcha Frappe', price: 80, type: 'frappe', available: true })
console.log('เพิ่มเมนูใหม่สำเร็จ จำนวนปัจจุบัน:', workingMenu.length)
console.log('ลบเมนู id=1:', removeCoffee(workingMenu, 1))
console.log('ราคาเฉลี่ย:', averagePrice(workingMenu).toFixed(2), 'บาท')

console.log('\n=== ส่วนที่ 2: ทดสอบคลาส CoffeeMenu ===')
const shopMenu = new CoffeeMenu(initialMenu)

console.log('เมนูที่พร้อมขาย (จากคลาส):')
for (const item of shopMenu.listAvailable()) {
  console.log(`- #${item.id} ${item.name} (${item.type}) ราคา ${item.price} บาท`)
}

console.log('ค้นหา id=3:', shopMenu.findById(3)?.name ?? 'ไม่พบ')
console.log('ค้นหา id=99:', shopMenu.findById(99)?.name ?? 'ไม่พบ')

console.log('ยอดรวมออร์เดอร์ [2, 5]:', shopMenu.orderTotal([2, 5]), 'บาท')
try {
  shopMenu.orderTotal([1, 99])
} catch (error) {
  console.log('สั่งออร์เดอร์ไม่สำเร็จ:', error instanceof Error ? error.message : String(error))
}

shopMenu.add({ id: 7, name: 'Hot Cocoa', price: 60, type: 'hot', available: true })
console.log('เพิ่มเมนูใหม่สำเร็จ จำนวนในคลาส:', shopMenu.count)
console.log('ลบเมนู id=2:', shopMenu.remove(2))
console.log('ราคาเฉลี่ย:', shopMenu.averagePrice().toFixed(2), 'บาท')

console.log('\n=== ส่วนที่ 3: โหลดข้อมูลจาก JSON และฟังก์ชันเพิ่มเติม ===')
const jsonMenu = await loadMenu('./data/menu.json')
console.log(`โหลดเมนูที่ถูกต้องได้ทั้งหมด ${jsonMenu.length} รายการ`)

const affordable = listByPriceRange(jsonMenu, 60, 80)
console.log('เมนูราคา 60-80 บาท (เรียงจากถูกไปแพง):')
for (const item of affordable) {
  console.log(`- ${item.name}: ${item.price} บาท`)
}

const typeSummary = countByType(jsonMenu)
console.log('สรุปจำนวนเมนูแยกตามประเภท:', typeSummary)

console.log('\n=== ยืนยันข้อมูลต้นฉบับ ===')
console.log('จำนวนเมนูใน initialMenu ท้ายโปรแกรม:', initialMenu.length)
