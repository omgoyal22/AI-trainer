# 🚀 Quick Start Guide

## Fastest Way to Get Started

### Step 1: Install Dependencies

```bash
# Backend
cd v3-Copy/Backend
npm install

# Frontend (in a new terminal)
cd v3-Copy/Frontend/frontend1
npm install
```

### Step 2: Create .env File

Create `v3-Copy/Backend/.env` file:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=mongodb+srv://goyalom936:YOUR_PASSWORD@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=my-secret-jwt-key-12345
PORT=5000
NODE_ENV=development
```

**⚠️ IMPORTANT:** 
- Replace `YOUR_PASSWORD` with your actual MongoDB Atlas password
- Replace `your_gemini_api_key_here` with your Gemini API key

### Step 3: Seed Database (Create Users)

```bash
cd v3-Copy/Backend
npm run seed
```

### Step 4: Start Backend

```bash
cd v3-Copy/Backend
npm start
```

### Step 5: Start Frontend (New Terminal)

```bash
cd v3-Copy/Frontend/frontend1
npm start
```

### Step 6: Login

Open `http://localhost:3000`

**Student Account:**
- Username: `student`
- Password: `student123`

**Admin Account:**
- Username: `admin`
- Password: `admin123`

## 🎉 That's It!

You're ready to:
- ✅ Take quizzes as a student
- ✅ View results and download PDFs
- ✅ Manage all results as admin
- ✅ View statistics and analytics

## Common Issues

**MongoDB Connection Error?**
- Make sure you replaced `<db_password>` in the connection string
- Check your MongoDB Atlas password is correct
- Ensure your IP is whitelisted in MongoDB Atlas (Network Access)

**Gemini API Key?**
- Get from: https://makersuite.google.com/app/apikey

**Port 5000 or 3000 in use?**
- Change PORT in .env (backend) or package.json (frontend)

---

📖 For detailed documentation, see README.md

