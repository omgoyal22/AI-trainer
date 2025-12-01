# Server Status Guide 🚀

## How to Check if Everything is Working

### ✅ SUCCESS - MongoDB Connected

When the backend starts successfully, you'll see:

```
🔄 Connecting to MongoDB Atlas...
📍 Connection String: mongodb+srv://goyalom936:****@cluster0.t7ddm.mongodb.net/quiz_app

✅ ═══════════════════════════════════════════
✅  MongoDB Connected Successfully!
✅ ═══════════════════════════════════════════
📊 Database Name: quiz_app
🌐 Host: cluster0-shard-00-02.t7ddm.mongodb.net
🔐 Authentication: Successful
☁️  Type: MongoDB Atlas (Cloud Database)

🚀 Server running on http://localhost:5000
🔧 Environment: development
```

**This means:**
- ✅ MongoDB Atlas connection is working
- ✅ Your password is correct
- ✅ Your IP is whitelisted
- ✅ Backend is ready to handle requests
- ✅ You can now login from the frontend!

---

### ❌ FAILURE - MongoDB Connection Error

If you see error messages like:

```
❌ ═══════════════════════════════════════════
❌  MongoDB Connection FAILED!
❌ ═══════════════════════════════════════════
🔴 Error: authentication failed / IP not whitelisted / network error

💡 Common Solutions:
   1. Check your MongoDB password is correct
   2. Whitelist your IP in MongoDB Atlas:
      → https://cloud.mongodb.com
      → Network Access → Add IP Address
      → Use 0.0.0.0/0 for testing
   3. Verify internet connection
   4. Check if cluster is active in MongoDB Atlas
```

**Solutions:**

1. **Wrong Password Error**
   - Go to MongoDB Atlas → Database Access
   - Check or reset your password
   - Update `.env` file with correct password

2. **IP Not Whitelisted Error**
   - Go to https://cloud.mongodb.com
   - Click "Network Access"
   - Click "Add IP Address"
   - Select "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"
   - Wait 1-2 minutes

3. **Network Error**
   - Check your internet connection
   - Try restarting the server
   - Check if MongoDB Atlas is down: https://status.mongodb.com

---

## Testing the Backend

### Test 1: Health Check
Open your browser and go to:
```
http://localhost:5000/health
```

You should see:
```json
{
  "status": "Server is running!",
  "timestamp": "2025-01-27T..."
}
```

### Test 2: Try Login
1. Open frontend: http://localhost:3000
2. Login with:
   - Username: `student`
   - Password: `student123`

If login works: ✅ Everything is perfect!
If login fails: ❌ Check backend terminal for errors

---

## Common Issues

### Issue: "Cannot find module 'mongoose'"
**Solution:**
```bash
cd v3-Copy/Backend
npm install
```

### Issue: "GEMINI_API_KEY is not set"
**Solution:**
1. Open `.env` file
2. Add your Gemini API key:
   ```
   GEMINI_API_KEY=AIzaSyAbc123...
   ```
3. Get key from: https://makersuite.google.com/app/apikey

### Issue: "Port 5000 already in use"
**Solution:**
```bash
# Kill process on port 5000
npx kill-port 5000

# Or change PORT in .env file
PORT=5001
```

### Issue: Login shows "ERR_CONNECTION_REFUSED"
**Solution:**
- Backend is not running
- Start backend: `cd v3-Copy/Backend && npm start`
- Make sure you see "Server running on http://localhost:5000"

---

## Quick Checklist

Before testing, verify:
- [ ] Backend terminal shows "MongoDB Connected Successfully"
- [ ] No errors in backend terminal
- [ ] Can access http://localhost:5000/health
- [ ] Frontend is running on http://localhost:3000
- [ ] `.env` file has Gemini API key

If all ✅, you're ready to use the app!

---

## Manual Start Instructions

If background process doesn't work:

**Terminal 1 - Backend:**
```bash
cd C:\Users\Om Goyal\Desktop\Quiz_APP\v3-Copy\Backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd C:\Users\Om Goyal\Desktop\Quiz_APP\v3-Copy\Frontend\frontend1
npm start
```

Keep both terminals open while using the app!

