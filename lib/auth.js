import { connectToDatabase } from './mongodb';
import bcrypt from 'bcryptjs';

export async function verifyCredentials(facultyId, password) {
  const { db } = await connectToDatabase();
  
  const user = await db.collection('users').findOne({ facultyId });
  
  if (!user) {
    return null;
  }
  
  const isValid = await bcrypt.compare(password, user.password);
  return isValid ? user : null;
}

export async function getUserByFacultyId(facultyId) {
  const { db } = await connectToDatabase();
  return await db.collection('users').findOne({ facultyId });
}

export async function verifyPassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

export async function createUser(userData) {
  const db = await getDatabase();
  const hashedPassword = await bcrypt.hash(userData.password, 10);
  
  const user = {
    facultyId: userData.facultyId,
    email: `${userData.facultyId}@clgg.edu`,
    password: hashedPassword,
    role: userData.role || 'Faculty',
    name: userData.name,
    isVerified: true, // For mock, all users are verified
    createdAt: new Date(),
  };
  
  await db.collection('users').insertOne(user);
  return user;
}
