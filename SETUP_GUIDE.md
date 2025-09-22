# 🚀 **Setup Guide - Advanced Todo Management System**

This comprehensive guide will help you set up and run the Advanced Todo Management System on your local machine or production environment.

## 📋 **Table of Contents**

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Production Deployment](#production-deployment)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## 🔧 **Prerequisites**

### **Required Software**
- **Python 3.8+** (recommended: Python 3.9 or 3.10)
- **Node.js 16+** (recommended: Node.js 18 LTS)
- **npm 8+** or **yarn 1.22+**
- **Git** (for version control)

### **Optional Tools**
- **Postman** (for API testing)
- **VS Code** (recommended IDE)
- **Docker** (for containerized deployment)

### **System Requirements**
- **RAM**: Minimum 4GB, Recommended 8GB+
- **Storage**: 2GB free space
- **OS**: Windows 10+, macOS 10.15+, Ubuntu 18.04+

---

## 💻 **Local Development Setup**

### **Step 1: Clone the Repository**
```bash
git clone <repository-url>
cd to-do-apollo2
```

### **Step 2: Backend Setup**

#### **2.1 Navigate to Backend Directory**
```bash
cd backend
```

#### **2.2 Create Virtual Environment**
```bash
# On Windows
python -m venv venv
venv\Scripts\activate

# On macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

#### **2.3 Install Dependencies**
```bash
pip install -r requirements.txt
```

#### **2.4 Initialize Database**
```bash
python setup_db.py
```

#### **2.5 Start Backend Server**
```bash
python app.py
```

**Backend will be running on:** `http://localhost:5003`

### **Step 3: Frontend Setup**

#### **3.1 Open New Terminal and Navigate to Frontend**
```bash
cd frontend
```

#### **3.2 Install Dependencies**
```bash
npm install
# or
yarn install
```

#### **3.3 Start Frontend Development Server**
```bash
npm start
# or
yarn start
```

**Frontend will be running on:** `http://localhost:3000`

### **Step 4: Verify Setup**

1. **Open browser** and navigate to `http://localhost:3000`
2. **Login with test credentials:**
   - Username: `admin`
   - Password: `admin`
3. **Test basic functionality:**
   - Create a project
   - Add some tasks
   - Try different features

---

## 🌐 **Production Deployment**

### **Backend Deployment**

#### **1. Environment Setup**
```bash
# Create production environment file
cp .env.example .env.production

# Edit environment variables
nano .env.production
```

#### **2. Install Production Dependencies**
```bash
pip install -r requirements.txt
pip install gunicorn  # WSGI server
```

#### **3. Database Configuration**
```bash
# For PostgreSQL (recommended for production)
pip install psycopg2-binary

# Update DATABASE_URL in environment
export DATABASE_URL="postgresql://user:password@localhost/todoapp"
```

#### **4. Run with Gunicorn**
```bash
gunicorn -w 4 -b 0.0.0.0:5003 app:app
```

### **Frontend Deployment**

#### **1. Build for Production**
```bash
cd frontend
npm run build
```

#### **2. Serve with Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/frontend/build;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5003;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### **Docker Deployment**

#### **1. Create Dockerfile for Backend**
```dockerfile
FROM python:3.10-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt

COPY . .
EXPOSE 5003

CMD ["gunicorn", "-w", "4", "-b", "0.0.0.0:5003", "app:app"]
```

#### **2. Create Dockerfile for Frontend**
```dockerfile
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
```

#### **3. Docker Compose**
```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5003:5003"
    environment:
      - FLASK_ENV=production
    
  frontend:
    build: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend
```

---

## ⚙️ **Environment Configuration**

### **Backend Environment Variables**

Create `.env` file in backend directory:

```bash
# Flask Configuration
FLASK_ENV=development  # or production
FLASK_DEBUG=True       # False for production

# Database
DATABASE_URL=sqlite:///instance/todo_app.db
# For PostgreSQL: postgresql://user:password@localhost/todoapp

# JWT Configuration
JWT_SECRET_KEY=your-super-secret-jwt-key-change-this-in-production
JWT_ACCESS_TOKEN_EXPIRES=3600  # 1 hour in seconds

# Security
SECRET_KEY=your-flask-secret-key-change-this-in-production

# Rate Limiting
RATE_LIMIT_STORAGE_URL=memory://  # or redis://localhost:6379

# CORS
CORS_ORIGINS=http://localhost:3000,https://your-domain.com
```

### **Frontend Environment Variables**

Create `.env` file in frontend directory:

```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5003/api
# For production: https://your-api-domain.com/api

# Application Settings
REACT_APP_NAME=Advanced Todo Management
REACT_APP_VERSION=1.0.0

# Debug Settings
REACT_APP_DEBUG=true  # false for production
```

---

## 🗄️ **Database Setup**

### **Development Database (SQLite)**
```bash
# Automatic setup
python setup_db.py

# Manual setup
python -c "from app import app, db; app.app_context().push(); db.create_all()"
```

### **Production Database (PostgreSQL)**

#### **1. Install PostgreSQL**
```bash
# Ubuntu
sudo apt-get install postgresql postgresql-contrib

# macOS
brew install postgresql
```

#### **2. Create Database**
```sql
CREATE DATABASE todoapp;
CREATE USER todouser WITH PASSWORD 'your-password';
GRANT ALL PRIVILEGES ON DATABASE todoapp TO todouser;
```

#### **3. Update Environment**
```bash
export DATABASE_URL="postgresql://todouser:your-password@localhost/todoapp"
```

#### **4. Run Migrations**
```bash
python setup_db.py
```

### **Database Backup & Restore**

#### **Backup**
```bash
# SQLite
cp instance/todo_app.db backup_$(date +%Y%m%d).db

# PostgreSQL
pg_dump todoapp > backup_$(date +%Y%m%d).sql
```

#### **Restore**
```bash
# SQLite
cp backup_20250922.db instance/todo_app.db

# PostgreSQL
psql todoapp < backup_20250922.sql
```

---

## 🧪 **Testing**

### **Backend Testing**

#### **1. Install Test Dependencies**
```bash
pip install pytest pytest-cov
```

#### **2. Run Tests**
```bash
# Run all tests
python -m pytest

# Run with coverage
python -m pytest --cov=. --cov-report=html

# Run specific test file
python -m pytest tests/test_auth.py -v
```

### **Frontend Testing**

#### **1. Run Unit Tests**
```bash
npm test
# or
yarn test
```

#### **2. Run E2E Tests**
```bash
npm run test:e2e
# or
yarn test:e2e
```

#### **3. Generate Coverage Report**
```bash
npm test -- --coverage --watchAll=false
```

### **API Testing**

#### **1. Using cURL**
```bash
# Login
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin"}'

# Get projects
curl -X GET http://localhost:5003/api/projects \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### **2. Using Postman**
1. Import the provided Postman collection
2. Set environment variables
3. Run the test suite

---

## 🔧 **Troubleshooting**

### **Common Issues**

#### **Backend Issues**

**Issue:** `ModuleNotFoundError: No module named 'flask'`
```bash
# Solution: Activate virtual environment
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

**Issue:** `Port 5003 is already in use`
```bash
# Solution: Kill process using the port
lsof -ti:5003 | xargs kill -9
# Or use different port in app.py
```

**Issue:** `Database connection error`
```bash
# Solution: Check database URL and permissions
python setup_db.py
```

#### **Frontend Issues**

**Issue:** `npm ERR! peer dep missing`
```bash
# Solution: Install peer dependencies
npm install --legacy-peer-deps
```

**Issue:** `Port 3000 is already in use`
```bash
# Solution: Use different port
PORT=3001 npm start
```

**Issue:** `CORS error`
```bash
# Solution: Check backend CORS configuration
# Ensure frontend URL is in CORS_ORIGINS
```

### **Performance Issues**

#### **Slow API Responses**
1. Check database indexes
2. Optimize queries
3. Enable caching
4. Use database connection pooling

#### **Frontend Performance**
1. Check bundle size: `npm run build --analyze`
2. Optimize images and assets
3. Enable code splitting
4. Use React.memo for expensive components

### **Security Checklist**

- [ ] Change default JWT secret key
- [ ] Use HTTPS in production
- [ ] Enable rate limiting
- [ ] Validate all inputs
- [ ] Use parameterized queries
- [ ] Enable CORS properly
- [ ] Keep dependencies updated
- [ ] Use environment variables for secrets

### **Monitoring & Logging**

#### **Backend Logging**
```python
import logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
```

#### **Frontend Error Tracking**
```javascript
// Add error boundary
// Implement logging service
// Monitor performance metrics
```

---

## 📞 **Support**

### **Getting Help**
1. Check this setup guide
2. Review API documentation
3. Check troubleshooting section
4. Search existing issues
5. Contact development team

### **Development Resources**
- **Flask Documentation**: https://flask.palletsprojects.com/
- **React Documentation**: https://reactjs.org/docs/
- **TypeScript Documentation**: https://www.typescriptlang.org/docs/

---

## ✅ **Setup Verification Checklist**

- [ ] Backend server running on port 5003
- [ ] Frontend server running on port 3000
- [ ] Database initialized with test data
- [ ] Test users can login successfully
- [ ] API endpoints responding correctly
- [ ] Frontend components loading properly
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] CORS working between frontend and backend

**Congratulations! Your Advanced Todo Management System is ready to use! 🎉**