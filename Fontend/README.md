# Liquor Shop Frontend

Frontend application สำหรับระบบร้านขายเหล้า (Liquor Shop) ที่ใช้ Expo และ React Native

## การติดตั้ง

1. ติดตั้ง dependencies:
```bash
npm install
# หรือ
yarn install
```

2. ตรวจสอบว่า Backend server ทำงานอยู่ที่ `http://172.29.60.204:4000`

## การรัน

### Web (สำหรับทดสอบ):
```bash
npm run web
# หรือ
yarn web
```

### Android:
```bash
npm run android
```

### iOS:
```bash
npm run ios
```

## โครงสร้างแอปพลิเคชัน

- `/` - หน้าแรก (Home)
- `/login` - หน้าเข้าสู่ระบบ
- `/register` - หน้าสมัครสมาชิก
- `/tabs/tab1` - รายการสินค้า (The Collection)
- `/tabs/tab2` - ออเดอร์ของฉัน (My Orders)
- `/product/[id]` - รายละเอียดสินค้า

## การเชื่อมต่อกับ Backend

API base URL ถูกตั้งค่าไว้ใน `services/api.ts`:
- Web: `http://172.29.60.204:4000/api`
- Mobile: อาจต้องเปลี่ยนเป็น IP address ของเครื่องที่รัน Backend

## ฟีเจอร์

- ✅ ระบบ Authentication (Login/Register)
- ✅ ดูรายการสินค้า
- ✅ ดูรายละเอียดสินค้า
- ✅ สั่งซื้อสินค้า
- ✅ ดูประวัติการสั่งซื้อ
- ✅ Logout

## หมายเหตุ

- สำหรับการทดสอบบน mobile device จริง อาจต้องเปลี่ยน API URL เป็น IP address ของเครื่องที่รัน Backend
- Token จะถูกเก็บใน AsyncStorage
- รูปภาพสินค้าจะถูกโหลดจาก Backend server

