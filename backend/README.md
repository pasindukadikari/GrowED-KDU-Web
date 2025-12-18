# GrowED KDU Backend

Node.js backend API for the GrowED KDU Student Counselling & Academic Management System.

## 🚀 Development

```bash
# Install dependencies
npm install

# Start development server
npm start

# Start with auto-reload
npm run dev

# Run database migrations
npm run migrate
```

## 📁 Structure

```
backend/
├── models/         # Database models
├── controllers/    # Request handlers
├── routes/         # API routes
├── migrations/     # Database migrations
├── app.js          # Express app configuration
├── server.js       # Server entry point
└── package.json    # Backend dependencies
```

## ⚙️ Environment Variables

Create a `.env` file in the backend directory:

```
# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=root
DB_NAME=growed_kdu

# Server Configuration
PORT=4001
FRONTEND_ORIGIN=http://localhost:5173
```

## 🛠️ Technologies

- Node.js
- Express
- MySQL2
- Bcrypt.js
- Nodemailer