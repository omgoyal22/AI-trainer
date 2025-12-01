# Quiz App with Authentication & MongoDB

A complete quiz application with user authentication, quiz generation from PPT files, AI-powered evaluation, and admin dashboard. Built with React, Node.js, Express, MongoDB, and Google Gemini AI.

## 🌟 Features

### Authentication System
- **Student Login**: Students can take quizzes and view their results
- **Admin Login**: Admins can view all student results and statistics
- **JWT-based Authentication**: Secure token-based authentication
- **Protected Routes**: Only authenticated users can access the app

### Quiz Features
- **PPT Upload**: Generate quizzes from PowerPoint presentations
- **AI Quiz Generation**: Uses Google Gemini AI to create questions
- **Mixed Question Types**: Descriptive and MCQ questions
- **AI Evaluation**: Intelligent evaluation with detailed feedback
- **PDF Report Download**: Download detailed analysis as PDF

### Admin Dashboard
- **Student Statistics**: View total quizzes, students, and average scores
- **All Results**: See all quiz results from all students
- **Detailed Analysis**: View complete quiz analysis for any student
- **Manage Results**: Delete quiz results

### Database Storage
- **MongoDB Integration**: All quiz results saved to database
- **User Management**: Separate student and admin accounts
- **Result History**: Complete history of all quiz attempts

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB Atlas Account** (Cloud Database - Already configured)
- **MongoDB Atlas Password** - You'll need this for the connection string
- **Google Gemini API Key** - Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

## 🚀 Installation & Setup

### 1. Clone or Navigate to v3-Copy folder

```bash
cd v3-Copy
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

### 3. Configure Environment Variables

The backend needs a `.env` file. Create it in the `Backend` directory:

```bash
# Backend/.env
GEMINI_API_KEY=your_actual_gemini_api_key_here
MONGODB_URI=mongodb+srv://goyalom936:YOUR_PASSWORD_HERE@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=your-super-secret-jwt-key-change-in-production
PORT=5000
NODE_ENV=development
```

**⚠️ IMPORTANT - Replace These Values:**
1. Replace `your_actual_gemini_api_key_here` with your real Gemini API key
2. Replace `YOUR_PASSWORD_HERE` with your MongoDB Atlas password
3. (Optional) Change the JWT_SECRET to a random secure string

**Example with actual values:**
```env
GEMINI_API_KEY=AIzaSyD1234567890abcdefghijk
MONGODB_URI=mongodb+srv://goyalom936:MySecurePass123@cluster0.t7ddm.mongodb.net/quiz_app
JWT_SECRET=my-random-secret-xyz-789
PORT=5000
NODE_ENV=development
```

### 4. Seed the Database (Create Default Users)

```bash
# In Backend directory
npm run seed
```

This creates two default accounts:
- **Student Account**: username: `student` / password: `student123`
- **Admin Account**: username: `admin` / password: `admin123`

### 5. Start Backend Server

```bash
# In Backend directory
npm start
# or for development with auto-reload
npm run dev
```

Server will run on `http://localhost:5000`

### 6. Frontend Setup

Open a new terminal:

```bash
cd Frontend/frontend1
npm install
```

### 7. Start Frontend

```bash
npm start
```

Frontend will run on `http://localhost:3000`

## 🎯 Usage

### 1. Login

- Navigate to `http://localhost:3000`
- You'll be redirected to the login page
- Use one of the default accounts:
  - **Student**: student / student123
  - **Admin**: admin / admin123

### 2. Student Features

**Take a Quiz:**
1. Click on "📝 Quiz" in the navigation
2. Upload a PowerPoint file (.ppt or .pptx)
3. Wait for AI to generate questions
4. Answer all questions (descriptive and MCQ)
5. Submit to get instant evaluation
6. Download PDF report of your results

**View PPT Summary:**
1. Click on "📄 PPT Summary"
2. Upload a PPT file
3. Get summarized slides with audio

### 3. Admin Features

**Admin Dashboard:**
1. Login as admin
2. Click on "👨‍💼 Admin Dashboard"
3. View statistics:
   - Total quizzes taken
   - Number of students
   - Average scores
   - Total correct answers
4. See all student results in table
5. Click "👁️ View" to see detailed analysis
6. Click "🗑️ Delete" to remove results

## 🔐 Default Login Credentials

### Student Account
- **Username**: `student`
- **Password**: `student123`
- **Access**: Can take quizzes and view own results

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`
- **Access**: Can view all student results and statistics

⚠️ **Important**: Change these passwords in production!

## 📁 Project Structure

```
v3-Copy/
├── Backend/
│   ├── config/
│   │   └── database.js          # MongoDB connection
│   ├── models/
│   │   ├── User.js              # User model (Student/Admin)
│   │   └── QuizResult.js        # Quiz result model
│   ├── middleware/
│   │   └── auth.js              # Authentication middleware
│   ├── routes/
│   │   ├── auth.js              # Login/Register routes
│   │   ├── gemini.js            # Quiz generation & evaluation
│   │   ├── ppt.js               # PPT processing
│   │   └── results.js           # Results management
│   ├── services/
│   │   ├── geminiService.js     # AI services
│   │   ├── pptService.js        # PPT extraction
│   │   └── ttsService.js        # Text-to-speech
│   ├── scripts/
│   │   └── seedUsers.js         # Create default users
│   ├── server.js                # Main server file
│   └── .env                     # Environment variables
│
└── Frontend/
    └── frontend1/
        └── src/
            ├── components/
            │   ├── Login.js            # Login page
            │   ├── AdminDashboard.js   # Admin dashboard
            │   ├── QuizGenerator.js    # Quiz interface
            │   ├── EvaluationPage.js   # Results page
            │   └── ProtectedRoute.js   # Route protection
            ├── context/
            │   └── AuthContext.js      # Authentication state
            ├── App.js                  # Main app with routes
            └── Layout.js               # Navigation bar
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - Register new user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Quiz (Protected)
- `POST /api/gemini/generate-quiz-from-ppt` - Generate quiz from PPT
- `POST /api/gemini/evaluate-quiz` - Evaluate quiz answers (saves to DB)

### Results (Protected)
- `GET /api/results/my-results` - Get user's quiz results
- `GET /api/results/all` - Get all results (Admin only)
- `GET /api/results/stats/overview` - Get statistics (Admin only)
- `GET /api/results/:id` - Get single result
- `DELETE /api/results/:id` - Delete result

## 🎨 User Interface

### Navigation Bar
- Logo and app name
- Quick links to Quiz, PPT Summary
- Admin Dashboard link (admin only)
- User info display
- Logout button

### Login Page
- Username and password fields
- Quick login buttons for demo accounts
- Beautiful gradient design

### Quiz Interface
- PPT upload
- AI-generated questions
- Smooth animations
- Real-time feedback

### Admin Dashboard
- Statistics cards
- Results table
- Detailed result viewer
- Modern, responsive design

## 🛠️ Technologies Used

### Backend
- Node.js & Express
- MongoDB & Mongoose
- JWT for authentication
- bcryptjs for password hashing
- Google Gemini AI
- Multer for file uploads

### Frontend
- React
- React Router
- Axios
- html2pdf.js
- Context API for state management

## 🔒 Security Features

- Password hashing with bcryptjs
- JWT token authentication
- Protected routes
- Role-based access control
- Secure HTTP headers
- Input validation

## 📝 Adding New Users

### Via API (Programmatic)
```javascript
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "username": "newstudent",
  "password": "password123",
  "role": "student",
  "fullName": "New Student",
  "email": "student@example.com"
}
```

### Via MongoDB (Manual)
```javascript
use quiz_app
db.users.insertOne({
  username: "newstudent",
  password: "$2a$10$hashedpasswordhere",  // Hash the password first!
  role: "student",
  fullName: "New Student",
  email: "student@example.com",
  createdAt: new Date()
})
```

## 🐛 Troubleshooting

### MongoDB Connection Error
- **Most Common:** Make sure you replaced `YOUR_PASSWORD_HERE` in the .env file
- Check your MongoDB Atlas password is correct (no typos)
- Ensure your IP address is whitelisted in MongoDB Atlas:
  - Go to MongoDB Atlas → Network Access
  - Add your IP or use 0.0.0.0/0 (allow from anywhere)
- Verify the connection string format is correct

### Gemini API Error
- Verify GEMINI_API_KEY is correct
- Check API quota and limits
- Ensure you have internet connection

### JWT Token Errors
- Clear browser localStorage
- Re-login
- Check JWT_SECRET is set

### Port Already in Use
```bash
# Backend (port 5000)
lsof -ti:5000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5000   # Windows

# Frontend (port 3000)
lsof -ti:3000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3000   # Windows
```

## 📊 Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  username: String (unique),
  password: String (hashed),
  role: "student" | "admin",
  fullName: String,
  email: String,
  createdAt: Date
}
```

### QuizResult Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  username: String,
  quizData: Object,
  userAnswers: Object,
  evaluation: Object,
  summary: {
    totalQuestions: Number,
    correct: Number,
    incorrect: Number,
    scorePercentage: Number,
    weakTopics: [String],
    overallFeedback: String
  },
  pptFileName: String,
  createdAt: Date
}
```

## 🚀 Deployment

### Backend Deployment
1. Set environment variables on hosting platform
2. Use MongoDB Atlas for production database
3. Change JWT_SECRET to a secure value
4. Enable HTTPS
5. Set NODE_ENV=production

### Frontend Deployment
1. Update API URLs to production backend
2. Build: `npm run build`
3. Deploy build folder to hosting service
4. Configure routing for SPA

## 📄 License

This project is for educational purposes.

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review MongoDB and API configurations
3. Ensure all dependencies are installed
4. Check console for error messages

---

Made with ❤️ using React, Node.js, MongoDB, and Google Gemini AI

