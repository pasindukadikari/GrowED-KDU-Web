# GrowED KDU Application Setup Guide

This document provides instructions for setting up and running the GrowED KDU application, which consists of a React frontend and Express backend with MySQL database integration.

## Prerequisites

- Node.js v16+ and npm installed
- MySQL server installed and running (optional - the app has fallback mechanisms)

## Installation Steps

### 1. Install Frontend Dependencies

```bash
# From the project root directory
npm install
```

### 2. Install Backend Dependencies

```bash
# Navigate to the server directory
cd server
npm install
cd ..
```

### 3. Configure Environment Variables

Update the `.env` file in the project root with your MySQL database credentials and SMTP settings:

```
VITE_API_BASE=http://localhost:4000

# Server Configuration
APP_PORT=4000
FRONTEND_ORIGIN=http://localhost:5173

# Database Configuration
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root        # Replace with your MySQL username
DB_PASS=            # Replace with your MySQL password
DB_NAME=figma_app

# Email Configuration 
# For testing, you can use Ethereal Email (https://ethereal.email/)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-password
```

### 4. Database Setup

The application will automatically create the necessary database and tables if they don't exist when the server starts.

## Running the Application

### Development Mode (Frontend & Backend Together)

To run both the frontend and backend concurrently:

```bash
# Install concurrently package first if you haven't
npm install -D concurrently

# Run both servers
npm run dev:all
```

### Running Separately

To run the frontend and backend separately:

```bash
# Run frontend only
npm run dev

# In another terminal, run backend only
npm run backend
```

## Testing the Application

### Test User Accounts

The application includes fallback mode with these test accounts when MySQL is unavailable:

- **Admin User**: admin@kdu.ac.lk / password
- **Student User**: student@kdu.ac.lk / password

### Registration Flow

1. Sign up with a valid KDU email (name@kdu.ac.lk)
2. The system will send a verification code (or display it in the console in development mode)
3. Enter the verification code to complete registration
4. Log in with your credentials

## Troubleshooting

### MySQL Connection Issues

If you encounter MySQL connection issues, check:

1. Make sure MySQL server is running
2. Verify the credentials in your `.env` file
3. Ensure the user has appropriate permissions

The application includes a fallback mechanism that allows it to run even when the database is unavailable, using localStorage for authentication.

### Email Verification Issues

If verification emails aren't being sent:

1. Check SMTP settings in the `.env` file
2. For development, use [Ethereal Email](https://ethereal.email/) for testing
3. Check the server console for verification codes in development mode