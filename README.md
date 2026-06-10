# 🎓 GradeTrack University – Student Progression System

A modern full-stack web application built using the **MERN Stack (MongoDB, Express.js, React.js, Node.js)** that enables students to monitor academic performance, manage semesters, track grades, and calculate GPA efficiently.

## 📸 Preview



### Login Page

![Login Page](./image.png)

### Dashboard
![Dashboard](./detailsPage.png)

### Grade Management
![Grades](./marksheetPage.png)

> Dark-themed responsive interface with enrollment-based authentication and academic progress tracking.

---

## 🚀 Features

### 🔐 Authentication

* Secure student login
* Enrollment number-based authentication
* JWT Authentication
* Password visibility toggle
* Remember Me functionality

### 📚 Academic Management

* Semester management
* Subject/Course management
* Credit allocation
* Grade recording

### 📊 Performance Tracking

* GPA calculation
* Semester-wise performance analysis
* Academic progression monitoring
* Grade statistics

### 🎨 User Interface

* Modern dark/light mode
* Responsive design
* Clean dashboard layout
* Mobile-friendly experience

---

## 🛠️ Tech Stack

### Frontend

* React.js
* React Router
* Axios
* CSS / Tailwind CSS

### Backend

* Node.js
* Express.js
* JWT Authentication
* bcrypt.js

### Database

* MongoDB Atlas
* Mongoose ODM

---

## 🧮 RGPV Marksheets & OCR/Predictor (Optional Feature)

This project also includes an RGPV marksheet parsing + prediction workflow:

* OCR text extraction for uploaded marksheet images (see `server/utils/ocr/*`)
* Deterministic parser for structured fields like SGPA/CGPA/subject grades (see `server/utils/rgpvMarksheetParser.js`)
* Fallback/correction using an Ollama-based parser when confidence is low (see `server/utils/rgpvOllamaParser.js`)
* Routes & controllers for extraction/prediction (see `server/routes/marksheets.js` and `server/controllers/*`)

If you don’t use this feature, you can still run the core Grade Tracking (auth + semester/subject + GPA) normally.

---


## 📂 Project Structure

```text
gradetrack-mern/
│
├── server/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── screenshots/
├── README.md
└── package.json
```

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/your-username/gradetrack-university.git
cd gradetrack-university
```

### 2. Install Dependencies

```bash
npm install
npm run install-all
```

### 3. Configure Environment Variables

Create a `.env` file inside the `server` folder.

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/gradetrack

JWT_SECRET=your_secret_key

PORT=5000

CLIENT_URL=http://localhost:3000
```

### 4. Run Application

```bash
npm run dev
```

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:5000
```

---

## 🔗 API Endpoints

### Authentication

| Method | Endpoint         | Description      |
| ------ | ---------------- | ---------------- |
| POST   | /api/auth/signup | Register student |
| POST   | /api/auth/login  | Login student    |
| POST   | /api/auth/logout | Logout student   |

---

### Semesters

| Method | Endpoint           |
| ------ | ------------------ |
| GET    | /api/semesters     |
| POST   | /api/semesters     |
| PUT    | /api/semesters/:id |
| DELETE | /api/semesters/:id |

---

### Subjects

| Method | Endpoint                  |
| ------ | ------------------------- |
| GET    | /api/subjects/:semesterId |
| POST   | /api/subjects             |
| PUT    | /api/subjects/:id         |
| DELETE | /api/subjects/:id         |

---

## 🗄️ Database Models

### User

```javascript
{
  name: String,
  email: String,
  enrollmentNumber: String,
  password: String,
  createdAt: Date
}
```

### Semester

```javascript
{
  userId: ObjectId,
  name: String,
  year: Number,
  subjects: [],
  createdAt: Date
}
```

### Subject

```javascript
{
  semesterId: ObjectId,
  name: String,
  grade: String,
  credits: Number,
  createdAt: Date
}
```

---

## 🎯 Supported Grades

| Grade | Points |
| ----- | ------ |
| O     | 10     |
| A+    | 9      |
| A     | 8      |
| B+    | 7      |
| B     | 6      |
| C+    | 5      |
| C     | 4      |
| F     | 0      |

---

## 📈 Future Enhancements

* Student Profile Pictures
* Academic Performance Charts
* PDF Report Generation
* Attendance Tracking
* Assignment Management
* Faculty Dashboard
* Email Notifications
* Multi-University Support

---

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature-name
```

3. Commit changes

```bash
git commit -m "Added new feature"
```

4. Push to branch

```bash
git push origin feature-name
```

5. Create a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Roshni Rawat**

B.Tech Student | MERN Stack Developer

Built with ❤️ using MongoDB, Express.js, React.js, and Node.js.
