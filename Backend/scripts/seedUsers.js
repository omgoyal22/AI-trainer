const mongoose = require('mongoose');
const User = require('../models/User');
require('dotenv').config();

const seedUsers = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/quiz_app';
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    const defaultPassword = '123abc';
    
    // Admin users to create
    const admins = [
      { username: 'sidhart', fullName: 'Sidhart Admin', email: 'sidhart@quiz.com' },
      { username: 'ankit', fullName: 'Ankit Admin', email: 'ankit@quiz.com' }
    ];

    // Student users to create
    const students = [
      { username: 'rahul', fullName: 'Rahul Sharma', email: 'rahul@quiz.com' },
      { username: 'priya', fullName: 'Priya Patel', email: 'priya@quiz.com' },
      { username: 'amit', fullName: 'Amit Kumar', email: 'amit@quiz.com' },
      { username: 'sneha', fullName: 'Sneha Singh', email: 'sneha@quiz.com' },
      { username: 'rohit', fullName: 'Rohit Verma', email: 'rohit@quiz.com' },
      { username: 'kavya', fullName: 'Kavya Reddy', email: 'kavya@quiz.com' },
      { username: 'vikram', fullName: 'Vikram Joshi', email: 'vikram@quiz.com' },
      { username: 'divya', fullName: 'Divya Nair', email: 'divya@quiz.com' },
      { username: 'arjun', fullName: 'Arjun Menon', email: 'arjun@quiz.com' },
      { username: 'meera', fullName: 'Meera Iyer', email: 'meera@quiz.com' }
    ];

    // Create admin users
    console.log('\n📝 Creating admin users...');
    for (const adminData of admins) {
      const existingAdmin = await User.findOne({ username: adminData.username });
      if (existingAdmin) {
        console.log(`⚠️  Admin "${adminData.username}" already exists, skipping...`);
        continue;
      }

      const admin = new User({
        username: adminData.username,
        password: defaultPassword,
        role: 'admin',
        fullName: adminData.fullName,
        email: adminData.email
      });
      await admin.save();
      console.log(`✅ Admin created: ${adminData.username} (Password: ${defaultPassword})`);
    }

    // Create student users
    console.log('\n📝 Creating student users...');
    for (const studentData of students) {
      const existingStudent = await User.findOne({ username: studentData.username });
      if (existingStudent) {
        console.log(`⚠️  Student "${studentData.username}" already exists, skipping...`);
        continue;
      }

      const student = new User({
        username: studentData.username,
        password: defaultPassword,
        role: 'student',
        fullName: studentData.fullName,
        email: studentData.email
      });
      await student.save();
      console.log(`✅ Student created: ${studentData.username} (Password: ${defaultPassword})`);
    }

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📋 Summary:');
    console.log(`   - ${admins.length} Admin users`);
    console.log(`   - ${students.length} Student users`);
    console.log(`   - Default password for all: ${defaultPassword}`);
    console.log('\n⚠️ IMPORTANT: Change these passwords in production!');
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedUsers();

