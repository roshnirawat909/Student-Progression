# GradeTrack - MERN Stack

A full-stack grade tracking application built with MongoDB, Express, React, and Node.js.

## Features
- User authentication (signup/login)
- Semester management
- Subject/course management
- Grade tracking with GPA calculation
- Grading scale: O, A+, A, B+, B, C+, C, F
- Responsive UI with dark theme
- MongoDB Atlas integration

## Project Structure
```
gradetrack-mern/
├── server/                 # Express backend
│   ├── models/            # MongoDB schemas
│   ├── routes/            # API routes
│   ├── controllers/        # Route handlers
│   ├── middleware/        # Authentication & validation
│   ├── utils/             # Helper functions
│   ├── server.js          # Entry point
│   ├── .env               # Environment variables
│   └── package.json
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   ├── utils/         # Helper functions
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── README.md
```

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm run install-all
   ```

3. Create `.env` file in server folder:
   ```
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/gradetrack
   JWT_SECRET=your_jwt_secret_key
   PORT=5000
   CLIENT_URL=http://localhost:3000
   ```

4. Run development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Auth
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Semesters
- `GET /api/semesters` - Get all semesters
- `POST /api/semesters` - Create semester
- `PUT /api/semesters/:id` - Update semester
- `DELETE /api/semesters/:id` - Delete semester

### Subjects
- `GET /api/subjects/:semesterId` - Get subjects for semester
- `POST /api/subjects` - Create subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

## Database Models

### User
- email
- password
- name
- createdAt

### Semester
- userId
- name
- year
- subjects
- createdAt

### Subject
- semesterId
- name
- grade (O, A+, A, B+, B, C+, C, F)
- credits
- createdAt
