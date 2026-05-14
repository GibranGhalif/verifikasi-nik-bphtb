# 🔥 Setup Firebase untuk Database Online & Autentikasi

Aplikasi ini mendukung:
- **Penyimpanan Cloud** real-time menggunakan Firebase Firestore
- **Autentikasi** menggunakan Firebase Authentication
- **Mode Offline** dengan localStorage sebagai fallback

---

## 📋 Langkah-langkah Setup

### 1. Buat Project Firebase

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Klik **"Add project"** atau **"Tambah project"**
3. Masukkan nama project (contoh: `cek-nik-app`)
4. (Opsional) Nonaktifkan Google Analytics jika tidak diperlukan
5. Klik **"Create project"**

### 2. Tambahkan Web App

1. Di dashboard project, klik ikon **Web** (</>) 
2. Masukkan nickname aplikasi (contoh: `cek-nik-web`)
3. **Jangan** centang "Firebase Hosting"
4. Klik **"Register app"**
5. **Salin konfigurasi** yang muncul:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

### 3. Aktifkan Firestore Database

1. Di sidebar Firebase Console, klik **"Build"** → **"Firestore Database"**
2. Klik **"Create database"**
3. Pilih **"Start in test mode"** (untuk development)
4. Pilih lokasi server (contoh: `asia-southeast2` untuk Indonesia)
5. Klik **"Done"**

### 4. Aktifkan Authentication

1. Di sidebar, klik **"Build"** → **"Authentication"**
2. Klik **"Get started"**
3. Di tab **"Sign-in method"**, aktifkan **"Email/Password"**
4. Klik **"Enable"** lalu **"Save"**

### 5. Konfigurasi di Aplikasi

Ada **2 cara** untuk mengkonfigurasi Firebase:

#### Cara 1: Melalui UI (Direkomendasikan)
1. Buka aplikasi
2. Klik tombol **⚙️ (Settings)** di header
3. Pilih tab **"🔥 Firebase"**
4. Masukkan konfigurasi Firebase
5. Klik **"Test Koneksi"** untuk verifikasi
6. Klik **"Simpan & Reload"**

#### Cara 2: Edit File Langsung
Buka `src/lib/firebase.ts` dan ganti konfigurasi:

```typescript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456"
};
```

---

## 🎮 Fitur Aplikasi

### Mode Penyimpanan

| Mode | Deskripsi | Kebutuhan |
|------|-----------|-----------|
| 💾 **Local** | Data disimpan di browser (localStorage) | Tidak perlu internet |
| ☁️ **Cloud** | Data disimpan di Firebase Firestore | Firebase + Internet |

### Autentikasi

- **Daftar**: Buat akun baru dengan email & password
- **Login**: Masuk dengan akun yang sudah ada
- **Reset Password**: Kirim link reset ke email
- **Logout**: Keluar dari akun

### Sinkronisasi Real-time

Saat mode Cloud aktif:
- ✅ Perubahan langsung tersinkronisasi
- ✅ Multiple device support
- ✅ Multiple tabs support
- ✅ Indikator status online/offline

---

## ⚙️ Menu Pengaturan

Akses pengaturan dengan klik tombol **⚙️** di header:

### Tab Penyimpanan
- Pilih mode penyimpanan (Local/Cloud)
- Lihat status koneksi
- Tips penggunaan

### Tab Firebase
- Input konfigurasi Firebase
- Test koneksi
- Simpan/hapus konfigurasi

---

## 🔒 Security Rules (Production)

Untuk production, ubah Firestore Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /penduduk/{document=**} {
      // Hanya user yang login bisa read/write
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 🔧 Troubleshooting

### "Firebase belum dikonfigurasi"
→ Buka Settings dan masukkan konfigurasi Firebase

### "Gagal login"
→ Pastikan Authentication sudah diaktifkan di Firebase Console

### "Gagal terhubung ke database"
→ Pastikan Firestore sudah diaktifkan dan rules mengizinkan akses

### Data tidak sinkron
→ Periksa koneksi internet dan status di header aplikasi

---

## 📱 Cara Penggunaan

### Pertama Kali
1. Buka aplikasi
2. Klik **⚙️ Settings**
3. Masukkan konfigurasi Firebase
4. Simpan dan reload
5. Klik **Login** untuk masuk/daftar
6. Pilih mode penyimpanan yang diinginkan

### Penggunaan Harian
1. Login (jika menggunakan cloud)
2. Kelola data NIK seperti biasa
3. Data otomatis tersinkronisasi

### Tanpa Firebase
- Aplikasi tetap bisa digunakan
- Data disimpan di localStorage
- Tidak bisa sinkronisasi antar device

---

## 💡 Tips

1. **Development**: Gunakan test mode rules
2. **Production**: Selalu gunakan security rules
3. **Backup**: Export data ke Excel secara berkala
4. **Multi-device**: Gunakan akun yang sama untuk sinkronisasi
