# MongoDB Atlas Setup Guide

## Your MongoDB Configuration

You're using **MongoDB Atlas** (cloud database), so you don't need to install MongoDB locally!

### Your Connection String
```
mongodb+srv://goyalom936:<db_password>@cluster0.t7ddm.mongodb.net/quiz_app
```

## Step-by-Step Setup

### 1. Create the .env File

In `v3-Copy/Backend/` folder, create a file named `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=mongodb+srv://goyalom936:YOUR_ACTUAL_PASSWORD@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=my-secret-key-123
PORT=5000
NODE_ENV=development
```

### 2. Replace the Password

**⚠️ CRITICAL STEP:**

Replace `YOUR_ACTUAL_PASSWORD` with your MongoDB Atlas password.

For example, if your password is `MyPass123`, the line becomes:
```env
MONGODB_URI=mongodb+srv://goyalom936:MyPass123@cluster0.t7ddm.mongodb.net/quiz_app
```

### 3. Whitelist Your IP Address

MongoDB Atlas requires you to whitelist your IP address:

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Login to your account
3. Click on your cluster (Cluster0)
4. Click "Network Access" in the left sidebar
5. Click "Add IP Address"
6. **Option A:** Click "Add Current IP Address" (recommended for development)
7. **Option B:** Enter `0.0.0.0/0` to allow from anywhere (less secure, but works everywhere)
8. Click "Confirm"

### 4. Test the Connection

```bash
cd v3-Copy/Backend
npm install
npm run seed
```

✅ **Success** if you see:
```
✅ Connected to MongoDB
✅ Admin user created
✅ Student user created
```

❌ **Error** if you see:
```
MongoNetworkError: failed to connect
```

**Solution:** 
- Double-check your password in the .env file
- Make sure your IP is whitelisted in MongoDB Atlas

## Viewing Your Database

### Method 1: Web Browser (Easiest)

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Login
3. Click on "Cluster0"
4. Click "Browse Collections"
5. You should see "quiz_app" database with:
   - `users` collection (student & admin accounts)
   - `quizresults` collection (all quiz attempts)

### Method 2: MongoDB Compass (Desktop App)

1. Download: [https://www.mongodb.com/products/compass](https://www.mongodb.com/products/compass)
2. Open Compass
3. Connect using your connection string:
   ```
   mongodb+srv://goyalom936:YOUR_PASSWORD@cluster0.t7ddm.mongodb.net/
   ```
4. Navigate to "quiz_app" database

### Method 3: Command Line

```bash
mongosh "mongodb+srv://goyalom936:YOUR_PASSWORD@cluster0.t7ddm.mongodb.net/quiz_app"

# Then run:
show collections
db.users.find()
db.quizresults.find()
```

## Common Issues & Solutions

### Issue 1: "MongoNetworkError" or "connection timeout"

**Solutions:**
1. ✅ Check password is correct in .env file (no spaces, exact match)
2. ✅ Whitelist your IP in MongoDB Atlas Network Access
3. ✅ Check internet connection
4. ✅ Make sure firewall isn't blocking MongoDB (port 27017)

### Issue 2: "Authentication failed"

**Solution:**
- Your password is incorrect
- Go to MongoDB Atlas → Database Access
- Check your user's password
- Reset if needed, then update .env file

### Issue 3: "IP not whitelisted"

**Solution:**
- Go to MongoDB Atlas → Network Access
- Add IP Address: `0.0.0.0/0` (allow all)
- Wait 1-2 minutes for changes to apply

### Issue 4: "Database not found"

**Solution:**
- The database will be created automatically on first connection
- Just run `npm run seed` and it will create everything

## Database Management

### View All Users
```javascript
// In MongoDB Atlas web interface or Compass
db.users.find()
```

### View All Quiz Results
```javascript
db.quizresults.find()
```

### Count Documents
```javascript
db.users.countDocuments()
db.quizresults.countDocuments()
```

### Find Specific User
```javascript
db.users.findOne({ username: "student" })
```

### Delete All Quiz Results (Reset)
```javascript
db.quizresults.deleteMany({})
```

### Drop Entire Database (Complete Reset)
```javascript
db.dropDatabase()
// Then run: npm run seed
```

## Security Notes

### ⚠️ Important Security Tips

1. **Never commit .env file to git**
   - Already in .gitignore
   - Contains sensitive credentials

2. **Change default passwords**
   - Student: student123 → your_secure_password
   - Admin: admin123 → your_secure_password

3. **Use strong passwords**
   - For MongoDB Atlas account
   - For JWT_SECRET in .env

4. **IP Whitelisting**
   - In production, only whitelist specific IPs
   - Don't use 0.0.0.0/0 in production

## Backup Your Data

### Manual Backup (MongoDB Atlas)

1. Go to MongoDB Atlas dashboard
2. Click your cluster → "..." → "Backup"
3. Download backup

### Automated Backups

MongoDB Atlas automatically backs up your data:
- Go to Cluster → Backup tab
- Configure backup frequency
- Restore from any point in time

## Connection String Breakdown

```
mongodb+srv://goyalom936:<db_password>@cluster0.t7ddm.mongodb.net/quiz_app
           ↓           ↓                  ↓                           ↓
        username    password         cluster address            database name
```

- **Username:** goyalom936
- **Password:** YOUR_PASSWORD (replace <db_password>)
- **Cluster:** cluster0.t7ddm.mongodb.net
- **Database:** quiz_app

## Need Help?

1. **MongoDB Atlas Issues:**
   - Visit: [https://www.mongodb.com/docs/atlas/](https://www.mongodb.com/docs/atlas/)
   - Support: [https://support.mongodb.com](https://support.mongodb.com)

2. **Application Issues:**
   - Check README.md
   - Check IMPLEMENTATION_SUMMARY.md
   - Verify .env configuration

## Quick Checklist ✅

Before starting the app:
- [ ] Created .env file in Backend folder
- [ ] Replaced <db_password> with actual password
- [ ] Added Gemini API key
- [ ] IP address is whitelisted in MongoDB Atlas
- [ ] Ran `npm install` in Backend
- [ ] Ran `npm run seed` successfully
- [ ] Backend starts without errors
- [ ] Can see users in MongoDB Atlas web interface

If all checkboxes are ✅, you're ready to go! 🚀

