const bcrypt = require('bcryptjs');
const User = require('../models/User');

async function seedAdminIfEmpty() {
  try {
    const adminCount = await User.countDocuments({ role: 'admin' });
    
    if (adminCount === 0) {
      const passwordHash = await bcrypt.hash('admin123', 10);
      
      await User.create({
        fullName: 'Platform Admin',
        email: 'admin@mitaoe.edu',
        passwordHash,
        department: 'Administration',
        role: 'admin',
      });

      console.log('✅ Admin user created:');
      console.log('   Email: admin@mitaoe.edu');
      console.log('   Password: admin123');
      console.log('   ⚠️  Please change the password after first login!');
    } else {
      console.log('✅ Admin user already exists');
    }
  } catch (error) {
    console.error('❌ Error seeding admin:', error.message);
  }
}

module.exports = { seedAdminIfEmpty };
