# Faculty Submission Portal

A comprehensive, production-ready full-stack web application for managing faculty research paper submissions with role-based access control.

## 🚀 Features

### Authentication
- **Custom Faculty ID Login**: Login using Faculty ID instead of email (e.g., CLGG123)
- **NextAuth Integration**: Secure JWT-based authentication with NextAuth.js
- **Role-Based Access**: Separate interfaces and permissions for Faculty and Admin users
- **Email Verification**: Mock email verification system (all users pre-verified in this version)

### Faculty Features
- **Dashboard**: View all your submissions with status tracking
- **Multi-Step Submission Form**: 
  - Step 1: Enter paper details (title, type, abstract, UPI/bank details)
  - Step 2: Upload required documents (5 file upload slots)
- **File Upload**: Secure PDF-only file upload with validation
- **Submission Tracking**: Monitor submission status (Under Review, Approved, Rejected)

### Admin Features
- **Admin Dashboard**: View and manage all submissions across all faculty
- **Advanced Filtering**: Filter by status and search by faculty ID/name/title
- **Submission Review**: Detailed view of each submission with all documents
- **Status Management**: Update submission status with admin notes
- **Secure File Access**: View and download submitted PDF documents

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript/JavaScript
- **Styling**: Tailwind CSS + shadcn/ui components
- **Authentication**: NextAuth.js (Auth.js) with custom Credentials Provider
- **Database**: MongoDB (via native driver)
- **File Storage**: Local file system (mock for GCS)
- **State Management**: React hooks
- **UI Components**: Radix UI primitives via shadcn/ui

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB (running locally)
- Yarn package manager

## 🔧 Installation

1. **Clone and install dependencies**:
```bash
cd /app
yarn install
```

2. **Environment Variables**:
The application uses `.env` and `.env.local` files:

`.env`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=faculty_portal
NEXT_PUBLIC_BASE_URL=https://your-domain.com
CORS_ORIGINS=*
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
```

`.env.local`:
```
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-super-secret-key-change-in-production
```

3. **Seed Demo Users**:
```bash
curl -X POST http://localhost:3000/api/seed
```

4. **Start Development Server**:
```bash
yarn dev
```

## 👥 Demo Credentials

### Faculty Access
- **Faculty ID**: CLGG123
- **Password**: password123
- **Access**: Submit papers, view own submissions

### Admin Access
- **Faculty ID**: ADMIN001
- **Password**: admin123
- **Access**: Review all submissions, update status

## 📁 Project Structure

```
/app/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.js   # NextAuth configuration
│   │   ├── seed/route.js                  # Demo user seeding
│   │   ├── submissions/route.js           # Submissions CRUD
│   │   ├── submissions/[id]/route.js      # Single submission ops
│   │   └── upload/route.js                # File upload handler
│   ├── admin/
│   │   ├── dashboard/page.js              # Admin dashboard
│   │   └── submission/[id]/page.js        # Admin review page
│   ├── dashboard/page.js                  # Faculty dashboard
│   ├── submission/new/page.js             # New submission form
│   ├── login/page.js                      # Login page
│   ├── layout.js                          # Root layout
│   └── page.js                            # Home page
├── components/
│   ├── ui/                                # shadcn/ui components
│   └── SessionProvider.js                 # NextAuth session wrapper
├── lib/
│   ├── mongodb.js                         # Database connection
│   ├── auth.js                            # Auth helper functions
│   └── utils.js                           # Utility functions
├── middleware.js                          # Route protection middleware
└── public/uploads/                        # Uploaded files directory
```

## 🔐 Authentication Flow

1. User enters Faculty ID and password on `/login`
2. NextAuth validates credentials against MongoDB users collection
3. On success, creates JWT session token with user role
4. Middleware protects routes based on user role:
   - `/dashboard/*` and `/submission/*` → Faculty only
   - `/admin/*` → Admin only
5. Session includes: facultyId, email, role, name

## 📊 Database Schema

### Users Collection
```javascript
{
  facultyId: String,           // e.g., "CLGG123"
  email: String,              // e.g., "CLGG123@clgg.edu"
  password: String,           // bcrypt hashed
  role: String,               // "Faculty" or "Admin"
  name: String,
  isVerified: Boolean,
  createdAt: Date
}
```

### Submissions Collection
```javascript
{
  id: String (UUID),
  facultyId: String,
  facultyName: String,
  title: String,
  paperType: String,          // "Conference", "Journal", etc.
  abstract: String,
  upiBankDetail: String,
  files: {
    paperFrontPage: String,   // File URL
    acceptanceEmail: String,
    plagiarismReport: String,
    conferencePayment: String,
    additionalDoc: String
  },
  status: String,             // "Under Review", "Approved", "Rejected"
  adminNotes: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/callback/credentials` - Login
- `GET /api/auth/session` - Get current session
- `POST /api/auth/signout` - Logout

### Submissions
- `GET /api/submissions` - List submissions (filtered by role)
- `POST /api/submissions` - Create new submission (Faculty only)
- `GET /api/submissions/[id]` - Get single submission
- `PATCH /api/submissions/[id]` - Update submission (Admin only)

### File Upload
- `POST /api/upload` - Upload PDF file (Faculty only)

### Utilities
- `POST /api/seed` - Seed demo users

## 🎨 UI Components

Built with shadcn/ui components:
- Button, Card, Input, Label, Textarea
- Table, Badge, Select, Progress
- Alert, Separator, Toast (Sonner)

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Tokens**: Secure session management
- **Role-Based Access Control**: Middleware-enforced
- **File Type Validation**: PDF-only uploads
- **API Authorization**: Session checks on all protected routes

## 🚀 Deployment

This application is designed for serverless deployment:

### Vercel (Recommended)
```bash
vercel deploy
```

### Environment Variables to Set:
- `MONGO_URL` - MongoDB connection string
- `DB_NAME` - Database name
- `NEXTAUTH_URL` - Your production URL
- `NEXTAUTH_SECRET` - Strong random secret
- `NEXT_PUBLIC_BASE_URL` - Your production URL

## 📝 Future Enhancements

To convert this mock version to production:

1. **Firebase Authentication**:
   - Replace custom credentials with Firebase Auth
   - Add Firebase Admin SDK for server-side verification

2. **Google Cloud Storage**:
   - Replace local file storage with GCS
   - Implement signed URLs for secure downloads
   - Add proper bucket configuration

3. **Email Verification**:
   - Integrate email service (SendGrid, etc.)
   - Implement real email verification flow

4. **Additional Features**:
   - Email notifications on status changes
   - Submission history tracking
   - Advanced analytics dashboard
   - Export submissions to PDF/Excel
   - Multi-file download as ZIP

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
sudo systemctl status mongodb

# Restart MongoDB
sudo systemctl restart mongodb
```

### NextAuth Session Issues
- Ensure `NEXTAUTH_SECRET` is set in `.env`
- Clear browser cookies and try again
- Check server logs for auth errors

### File Upload Issues
- Verify `/public/uploads` directory exists
- Check file permissions
- Ensure PDF validation is working

## 📄 License

MIT License - feel free to use this project for educational or commercial purposes.

## 🤝 Contributing

This is a demo/template project. Feel free to fork and customize for your needs!

---

**Built with ❤️ using Next.js, MongoDB, and NextAuth**
