const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || "mongodb+srv://goyalom936:omgoyal90@cluster0.t7ddm.mongodb.net/quiz_app";
    
    console.log('🔄 Connecting to MongoDB Atlas...');
    console.log('📍 Connection String: mongodb+srv://goyalom936:****@cluster0.t7ddm.mongodb.net/quiz_app');
    
    await mongoose.connect(mongoURI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('');
    console.log('✅ ═══════════════════════════════════════════');
    console.log('✅  MongoDB Connected Successfully!');
    console.log('✅ ═══════════════════════════════════════════');
    console.log('📊 Database Name:', mongoose.connection.name || 'quiz_app');
    console.log('🌐 Host:', mongoose.connection.host);
    console.log('🔐 Authentication: Successful');
    console.log('☁️  Type: MongoDB Atlas (Cloud Database)');
    console.log('');
  } catch (error) {
    console.error('');
    console.error('❌ ═══════════════════════════════════════════');
    console.error('❌  MongoDB Connection FAILED!');
    console.error('❌ ═══════════════════════════════════════════');
    console.error('🔴 Error:', error.message);
    console.error('');
    console.error('💡 Common Solutions:');
    console.error('   1. Check your MongoDB password is correct');
    console.error('   2. Whitelist your IP in MongoDB Atlas:');
    console.error('      → https://cloud.mongodb.com');
    console.error('      → Network Access → Add IP Address');
    console.error('      → Use 0.0.0.0/0 for testing');
    console.error('   3. Verify internet connection');
    console.error('   4. Check if cluster is active in MongoDB Atlas');
    console.error('');
    process.exit(1);
  }
};

module.exports = connectDB;

