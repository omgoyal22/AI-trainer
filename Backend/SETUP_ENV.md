# Environment Configuration Setup

## Create .env File

Create a file named `.env` in the `Backend` folder with the following content:

```env
# Gemini API Key (Get from: https://makersuite.google.com/app/apikey)
GEMINI_API_KEY=your_actual_gemini_api_key_here

# MongoDB Atlas Connection (Cloud Database - Already Configured)
# Replace <db_password> with your actual MongoDB password
MONGODB_URI=mongodb+srv://goyalom936:<db_password>@cluster0.t7ddm.mongodb.net/quiz_app

# JWT Secret (Change this to a random secure string)
JWT_SECRET=my-super-secret-jwt-key-12345-change-this

# Server Port
PORT=5000

# Node Environment
NODE_ENV=development
```

## Important: Replace These Values

### 1. Gemini API Key
- Go to: https://makersuite.google.com/app/apikey
- Create/copy your API key
- Replace `your_actual_gemini_api_key_here` with your key

### 2. MongoDB Password
- **Replace `<db_password>`** with your actual MongoDB Atlas password
- Keep the rest of the connection string as is
- Example: If your password is "MyPass123", the URI becomes:
  ```
  mongodb+srv://goyalom936:MyPass123@cluster0.t7ddm.mongodb.net/quiz_app
  ```

### 3. JWT Secret (Optional but Recommended)
- Change `my-super-secret-jwt-key-12345-change-this` to any random string
- Example: `my-quiz-app-secret-2024-xyz-789`

## Final .env Example

```env
GEMINI_API_KEY=AIzaSyD_actual_key_here_1234567890
MONGODB_URI=mongodb+srv://goyalom936:YourActualPassword@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=random-secret-key-xyz-123-abc
PORT=5000
NODE_ENV=development
```

## Verification

After creating the .env file, verify it's working:

```bash
cd Backend
npm run seed
```

If successful, you'll see:
```
✅ Connected to MongoDB
✅ Admin user created
✅ Student user created
```

## Troubleshooting

### "MongoNetworkError" or "connection refused"
- Check your MongoDB Atlas password is correct
- Make sure you've replaced `<db_password>` with actual password
- Ensure your IP address is whitelisted in MongoDB Atlas

### "GEMINI_API_KEY is not set"
- Make sure you've replaced the placeholder with your actual API key
- Check for typos in the .env file

### "Cannot find .env file"
- Make sure the .env file is in the `Backend` folder
- File should be named exactly `.env` (with the dot at the start)
- On Windows, avoid `.env.txt` - just `.env`

