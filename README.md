# coffee-shop

โปรเจกต์ระบบร้านกาแฟ (Coffee Shop) สำหรับจัดการเมนูเครื่องดื่มและฝึกพัฒนาเว็บแอปพลิเคชันด้วย TypeScript และ Node.js ต่อเนื่องตลอดภาคเรียน

## ผู้จัดทำ

- **ชื่อ-นามสกุล:** นนธวัช หวลอารมย์
- **รหัสนักศึกษา:** 67313066

## คำสั่งสำหรับใช้งาน

ติดตั้ง package ที่จำเป็น:

```bash
npm install
```

รันโปรแกรม:

```bash
node src/app.ts
# หรือ
npm start
```

ตรวจสอบชนิดข้อมูล (TypeScript):

```bash
npm run typecheck
```

## Lab 4: Coffee Shop API ในหน่วยความจำ (`server/`)

```bash
cd server
npm install
npm start       # รัน API ที่ http://localhost:3000
npm test        # รัน Vitest
npm run typecheck
```

ไฟล์ทดสอบ REST Client อยู่ที่ `docs/coffees.http`
