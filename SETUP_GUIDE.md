# MERN Stack Grade Tracking Application - Setup Guide

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB Atlas account (free tier available)
- Git (optional)

---

## Step 1: MongoDB Atlas Setup

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or log in
3. Create a new project
4. Create a cluster (free tier available)
5. Create a database user with password
6. Add your IP to IP Whitelist
7. Get your connection string:
   - Click "Connect" → "Drivers" → Node.js
   - Copy the connection string
   - Replace `<username>`, `<password>`, and `<database>` with your values

---

## Step 2: Server Setup

```bash
cd server

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your MongoDB connection string
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gradetrack?retryWrites=true&w=majority
# JWT_SECRET=your_secret_key

# Start the server
npm run dev
```

The server will run on `http://localhost:5000`

---

## Step 3: Client Setup

```bash
cd client

# Install dependencies
npm install

# Start the React development server
npm start
```

The client will open on `http://localhost:3000`

---

## Step 4: Test the Application

1. **Sign Up**: Create a new account with:
   - Email: test@example.com
   - Password: password123
   - Name: Test User

2. **Add Semester**: Click "New Semester"
   - Name: Spring 2024
   - Year: 2024

3. **Add Subjects**: Click "Add Subject"
   - Subject Name: Mathematics
   - Grade: O (10 points)
   - Credits: 3

4. **View GPA**: Check your GPA calculation in the dashboard

---

## Project Structure

```
Student-MERN/
├── server/
│   ├── models/           # MongoDB schemas
│   ├── routes/           # API endpoints
│   ├── controllers/       # Business logic
│   ├── middleware/        # Auth middleware
│   ├── utils/             # Helper functions
│   ├── server.js          # Entry point
│   ├── .env.example       # Environment template
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── services/      # API client
│   │   ├── utils/         # Constants & helpers
│   │   ├── App.js         # Main component
│   │   ├── App.css        # Styles
│   │   └── index.js       # Entry point
│   ├── public/
│   │   └── index.html
│   └── package.json
│
└── README.md
```

---

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Semesters
- `GET /api/semesters` - Get all semesters
- `POST /api/semesters` - Create semester
- `PUT /api/semesters/:id` - Update semester
- `DELETE /api/semesters/:id` - Delete semester

### Subjects
- `GET /api/subjects/:semesterId` - Get subjects
- `POST /api/subjects` - Create subject
- `PUT /api/subjects/:id` - Update subject
- `DELETE /api/subjects/:id` - Delete subject

---

## Features

✅ User Authentication (JWT)
✅ Semester Management
✅ Subject Tracking with Grades
✅ Automatic GPA Calculation
✅ Dark Theme UI
✅ Responsive Design
✅ MongoDB Persistence

---

## Grading Scale

| Grade | Points |
|-------|--------|
| O     | 10     |
| A+    | 9      |
| A     | 8      |
| B+    | 7      |
| B     | 6      |
| C+    | 5      |
| C     | 4      |
| F     | 0      |

---

## Troubleshooting

### "Cannot connect to MongoDB"
- Check your connection string in `.env`
- Verify your IP is whitelisted in MongoDB Atlas
- Ensure username and password are correct

### "Port 5000 already in use"
- Kill the process: `lsof -ti:5000 | xargs kill -9` (Mac/Linux)
- Or change PORT in `.env`

### "CORS error"
- Verify CLIENT_URL in server `.env`
- Check that React is running on port 3000

### "Token expired"
- Clear localStorage and login again
- Or adjust JWT_SECRET expiration in `authController.js`

---

## Development Commands

```bash
# Terminal 1: Start Backend
cd server && npm run dev

# Terminal 2: Start Frontend
cd client && npm start

# Or run both simultaneously from root:
npm run dev
```

---

## Deployment

### Deploy Server (Heroku)
1. Create Heroku account
2. `heroku create your-app-name`
3. Set environment variables: `heroku config:set JWT_SECRET=your_key`
4. `git push heroku main`

### Deploy Client (Vercel/Netlify)
1. Build: `npm run build`
2. Deploy the `build` folder

---

## License

MIT
