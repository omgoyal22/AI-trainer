# 🔧 Fix 503 Error - Gemini API Key Required

## ❌ Current Problem

You're seeing:
```
POST http://localhost:5000/api/gemini/generate-quiz-from-ppt 503 (Service Unavailable)
Gemini API error: API key not valid. Please pass a valid API key.
```

**Reason:** Your `.env` file has an invalid/placeholder API key.

---

## ✅ Solution: Get Valid Gemini API Key (Takes 2 minutes!)

### **Step 1: Go to Google AI Studio**

🔗 **Click this link:** https://aistudio.google.com/app/apikey

(Or copy-paste: `https://aistudio.google.com/app/apikey`)

---

### **Step 2: Sign In**

- Sign in with any Google account
- It's **FREE** - no credit card required!

---

### **Step 3: Create API Key**

You'll see a page like this:

```
┌─────────────────────────────────────┐
│   Google AI Studio                  │
│                                     │
│   API Keys                          │
│   ┌─────────────────────────────┐  │
│   │  Create API Key              │  │ ← Click this button!
│   └─────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

1. Click **"Create API Key"** button
2. Choose a Google Cloud Project (or create new one - it's free)
3. Wait 2-3 seconds
4. You'll see your key appear!

---

### **Step 4: Copy Your API Key**

Your key will look like this:
```
AIzaSyAbc123def456ghi789jklmno...
```

**Copy the entire key!** (Click the copy icon)

---

### **Step 5: Update .env File**

**Option A - Manual (Recommended):**

1. Open `C:\Users\Om Goyal\Desktop\Quiz_APP\v3-Copy\Backend\.env`
2. Find line: `GEMINI_API_KEY=your_gemini_api_key_here`
3. Replace with: `GEMINI_API_KEY=AIzaSy...` (your actual key)
4. **Save** the file (Ctrl+S)

**Option B - Share with Me:**
- Share your API key in the chat
- I'll update the file for you automatically

---

### **Step 6: Restart Backend**

In your backend terminal:
1. Press **Ctrl+C** (stops the server)
2. Type: `npm start` (starts it again)
3. Wait for: `✅ MongoDB Connected Successfully`

---

### **Step 7: Test Quiz Generation**

1. Go to http://localhost:3000
2. Login as student
3. Upload a PowerPoint file (.ppt or .pptx)
4. Click "Generate Quiz"
5. ✅ **It should work now!**

---

## 🎯 Complete .env File Example

Your `.env` file should look like this:

```env
GEMINI_API_KEY=AIzaSyAbc123def456ghi789jkl...YOUR_REAL_KEY
MONGODB_URI=mongodb+srv://goyalom936:omgoyal90@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=quiz-app-secret-key-2024-xyz
PORT=5000
NODE_ENV=development
```

**Important:** Only change the `GEMINI_API_KEY` line!

---

## ✅ What Works NOW (Without API Key)

You can test these features right now:

- ✅ **Login System** - Works perfectly!
  - Student: `student` / `student123`
  - Admin: `admin` / `admin123`

- ✅ **Admin Dashboard** - Fully functional!
  - View statistics
  - Manage users
  - See quiz history

- ✅ **Navigation** - All working!
- ✅ **MongoDB** - Connected and saving data!
- ✅ **Authentication** - JWT tokens working!

---

## ❌ What DOESN'T Work (Until You Add Valid API Key)

- ❌ **Quiz Generation** from PPT
- ❌ **AI Evaluation** of answers
- ❌ **PPT Summary** feature

---

## 🆘 Troubleshooting

### Problem: Can't access Google AI Studio
**Solution:** Use a different browser or clear cache

### Problem: "Create API Key" button disabled
**Solution:** Make sure you're signed in with Google account

### Problem: API key still doesn't work after updating
**Solutions:**
1. Make sure you **saved** the .env file
2. Make sure you **restarted** the backend (Ctrl+C, then npm start)
3. Check there are **no spaces** before or after the API key
4. Make sure you copied the **entire** key

### Problem: Key expires quickly
**Solution:** 
- Free tier keys don't expire
- If you get quota errors, wait 24 hours or create new project

---

## 📞 Need Help?

**Share your API key with me and I'll:**
1. Update your .env file automatically
2. Restart your backend
3. Verify everything works
4. Help you test the quiz generation

**Or do it manually following steps above!**

---

## 🎉 After You Add the Key

Everything will work:
- ✅ Upload PowerPoint files
- ✅ AI generates quiz questions
- ✅ Answer questions
- ✅ AI evaluates your answers
- ✅ Get detailed feedback
- ✅ Download PDF reports
- ✅ Admin can see all results

---

**Ready to fix this? Get your API key from:**
👉 https://aistudio.google.com/app/apikey

**Then either:**
1. Update .env file yourself, OR
2. Share the key with me and I'll do it!

🚀 Let's get your quiz app fully working!

