import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import bcrypt from 'bcryptjs';

export async function POST() {
  return await seedDatabase();
}

// Add GET method to allow browser access
export async function GET() {
  return await seedDatabase();
}

async function seedDatabase() {
  try {
    const { db } = await connectToDatabase();
    
    // Check if users already exist
    const existingUsers = await db.collection('users').countDocuments();
    if (existingUsers > 0) {
      return NextResponse.json({ 
        message: 'Database already seeded',
        existingUsers 
      });
    }

    // Hash passwords
    const hashedPassword = await bcrypt.hash('password123', 10);
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);

    // Create demo users
    const users = [
      {
        facultyId: 'CLGG123',
        name: 'Dr. John Doe',
        email: 'john.doe@university.edu',
        department: 'Computer Science',
        password: hashedPassword,
        role: 'faculty',
        createdAt: new Date()
      },
      {
        facultyId: 'ADMIN001',
        name: 'Admin User',
        email: 'admin@university.edu',
        department: 'Administration',
        password: hashedAdminPassword,
        role: 'admin',
        createdAt: new Date()
      }
    ];

    await db.collection('users').insertMany(users);

    return NextResponse.json({ 
      message: 'Database seeded successfully',
      users: users.map(u => ({ facultyId: u.facultyId, role: u.role }))
    });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json(
      { error: 'Failed to seed database', details: error.message },
      { status: 500 }
    );
  }
}
