# Liquor Shop Backend API

Backend server สำหรับระบบร้านขายเหล้า (Liquor Shop) ที่ใช้ Express.js และ MongoDB

## การติดตั้ง

1. ติดตั้ง dependencies:
```bash
npm install
```

2. สร้างไฟล์ `.env` ในโฟลเดอร์ Backend:
```env
MONGODB_URI=mongodb://localhost:27017/liquor_shop
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=4000
```

3. ตรวจสอบว่า MongoDB ทำงานอยู่:
   - สำหรับ local MongoDB: ตรวจสอบว่า MongoDB service ทำงานอยู่
   - สำหรับ MongoDB Atlas: ใช้ connection string จาก MongoDB Atlas

## การรัน

### Development mode (with auto-reload):
```bash
npm run dev
```

### Production mode:
```bash
npm start
```

Server จะรันที่ `http://172.29.60.204:4000`

## API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - สมัครสมาชิก
- `POST /api/auth/login` - เข้าสู่ระบบ
- `GET /api/auth/me` - ดูข้อมูลผู้ใช้ (ต้องมี token)
- `PUT /api/auth/me` - อัปเดตข้อมูลผู้ใช้ (ต้องมี token)

### Products (`/api/products`)
- `GET /api/products` - ดูรายการสินค้าทั้งหมด
- `GET /api/products/:id` - ดูรายละเอียดสินค้า
- `POST /api/products` - สร้างสินค้าใหม่ (Admin only)
- `PUT /api/products/:id` - อัปเดตสินค้า (Admin only)
- `DELETE /api/products/:id` - ลบสินค้า (Admin only)

### Orders (`/api/orders`)
- `POST /api/orders` - สร้างออเดอร์ใหม่ (ต้องมี token)
- `GET /api/orders/me` - ดูออเดอร์ของตัวเอง (ต้องมี token)

## การตั้งค่า Admin

รันคำสั่งเพื่อตั้งค่า user เป็น admin:
```bash
npm run set-admin
```

## หมายเหตุ

- ต้องมี MongoDB database ที่ทำงานอยู่
- JWT_SECRET ควรเป็น string ที่สุ่มและปลอดภัยใน production
- ไฟล์รูปภาพจะถูกเก็บในโฟลเดอร์ `uploads/`

