# 📚 StudyGroup Finder & Collaboration Platform

A modern, professional platform for finding study groups, collaborating with peers, and managing collaborative learning environments.

**Live Demo:** [Coming Soon]  
**Documentation:** See `/frontend/README.md` for detailed UI documentation

---

## 🎯 Project Overview

StudyGroup Finder is a **full-stack web application** that connects students studying the same courses, enabling them to:

- 🔍 **Find Study Groups** - Browse and join study groups by course
- 👥 **Collaborate** - Real-time chat and file sharing
- 📚 **Manage Courses** - Track enrolled courses and study progress
- 🎓 **Community Learning** - Build study groups and manage members
- 📊 **Analytics** - View group activity and member statistics
- 🔐 **Admin Dashboard** - Manage users, groups, and system

---

## 🏗️ Project Structure

```
StudyGroupFinderAndCollaborationPlatform/
│
├── 📂 backend/                          # Java Spring Boot Backend
│   ├── src/
│   │   ├── main/java/com/studygroup/backend/
│   │   │   ├── BackendApplication.java
│   │   │   ├── config/                  # Security, WebSocket, DB Config
│   │   │   ├── controller/              # REST API endpoints
│   │   │   ├── service/                 # Business logic
│   │   │   ├── entity/                  # JPA entities
│   │   │   ├── repository/              # Database repositories
│   │   │   ├── dto/                     # Data transfer objects
│   │   │   └── model/                   # Domain models
│   │   └── resources/
│   │       └── application.properties   # DB, JWT, Server config
│   ├── pom.xml                          # Maven dependencies
│   ├── Dockerfile                       # Docker image config
│   └── mvnw / mvnw.cmd                  # Maven wrapper
│
├── 📂 frontend/                         # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── UIComponents.jsx         # Reusable UI components
│   │   │   ├── PrivateRoute.jsx         # Route protection
│   │   │   ├── NotificationBell.jsx
│   │   │   └── GroupFileSharing.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx / LoginEnhanced.jsx
│   │   │   ├── Dashboard.jsx / DashboardEnhanced.jsx
│   │   │   ├── GroupList.jsx
│   │   │   ├── GroupDetail.jsx
│   │   │   ├── CreateGroup.jsx
│   │   │   ├── Courses.jsx
│   │   │   ├── ProfileEdit.jsx
│   │   │   └── Register.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── AuthProvider.jsx
│   │   │   └── useAuth.jsx
│   │   ├── App.jsx                      # Main routing
│   │   ├── main.jsx                     # Entry point
│   │   ├── api.js                       # Axios configuration
│   │   ├── enhanced-theme.css           # Advanced design system
│   │   ├── index.css                    # Bootstrap overrides
│   │   └── assets/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   ├── Dockerfile
│   └── README.md                        # Detailed frontend documentation
│
├── 📂 docker-compose.yml                # Docker orchestration
├── 📂 init.sql                          # Database initialization
├── 📂 DEPLOYMENT_READY.md               # Deployment guide
└── 📄 README.md                         # This file

```

---

## 🛠️ Tech Stack

### **Backend**
| Technology | Purpose | Version |
|------------|---------|---------|
| Java | Language | 17+ |
| Spring Boot | Framework | 3.x |
| Spring Security | Authentication | Latest |
| Spring WebSocket | Real-time | Latest |
| Spring Data JPA | ORM | Latest |
| JWT | Token auth | 0.11.5 |
| MySQL | Database | 8.0+ |
| Maven | Build tool | 3.8+ |

### **Frontend**
| Technology | Purpose | Version |
|------------|---------|---------|
| React | UI library | 19.2.0 |
| Vite | Build tool | 7.3.1 |
| React Router | Routing | 7.13.0 |
| React Bootstrap | UI components | 2.10.10 |
| Axios | HTTP client | 1.13.5 |
| WebSocket | Real-time | SockJS + STOMP |

### **DevOps**
| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Orchestration |
| Nginx | Reverse proxy |
| MySQL | Database |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** 16+ (for frontend)
- **Java 17+** (for backend)
- **Maven 3.8+** (for backend)
- **MySQL 8.0+** (or Docker)

### Option 1: Docker (Recommended) ⭐

```bash
# Start all services
docker-compose up

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
# MySQL: localhost:3306
```

### Option 2: Local Development

**Terminal 1 - Database:**
```bash
mysql -u root -p < init.sql
```

**Terminal 2 - Backend:**
```bash
cd backend
mvn clean install
mvn spring-boot:run
# Runs on http://localhost:8080
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

### Option 3: Manual Build & Run

```bash
# Backend
cd backend
mvn clean package
java -jar target/backend-0.0.1-SNAPSHOT.jar

# Frontend
cd frontend
npm run build
npm run preview
```

---

## 🔐 Default Admin Credentials

```
Email:    admin@studygroup.com
Password: Admin@123
```

### How to Create Admin User

1. **Run initialization endpoint** (one-time only):
   ```
   http://localhost:8080/init/admin
   ```
   
   You'll see:
   ```json
   {
     "success": true,
     "message": "Admin user created successfully!",
     "email": "admin@studygroup.com",
     "password": "Admin@123",
     "userId": 1
   }
   ```

2. **Verify admin was created** (optional):
   ```
   http://localhost:8080/init/verify
   ```
   
   Response:
   ```json
   {
     "exists": true,
     "email": "admin@studygroup.com",
     "name": "Admin",
     "role": "ROLE_ADMIN",
     "id": 1
   }
   ```

3. **Login** at http://localhost:5173 with the credentials above

---

## 📋 API Endpoints

### Authentication
```
POST   /auth/register     - Register new user
POST   /auth/login        - Login user
```

### User Management
```
GET    /user/profile      - Get user profile
PUT    /user/profile      - Update user profile
GET    /user/courses      - Get enrolled courses
POST   /user/search       - Search users
```

### Groups
```
GET    /api/groups                 - Browse all groups
POST   /api/groups                 - Create new group
GET    /api/groups/{id}            - Get group details
PUT    /api/groups/{id}            - Update group
DELETE /api/groups/{id}            - Delete group
GET    /api/groups/my              - Get user's groups
POST   /api/groups/{id}/join       - Join group
POST   /api/groups/{id}/request    - Request to join
```

### Courses
```
GET    /api/courses                - Get all courses
GET    /api/courses/{id}           - Get course details
POST   /user/courses/{id}/enroll   - Enroll in course
```

### Admin
```
GET    /api/admin/users            - Get all users
POST   /api/admin/users/{id}/promote  - Make admin
DELETE /api/admin/users/{id}       - Delete user
```

### WebSocket (Real-time)
```
/ws                          - WebSocket connection
/app/chat.sendMessage        - Send message
/app/chat.addUser            - Add user to chat
/topic/public                - Public messages
/user/{id}/queue/messages    - Private messages
```

---

## 🎨 UI Components Library

The frontend includes a **professional component library** with 12+ reusable components:

| Component | Purpose |
|-----------|---------|
| `CardModern` | Professional card containers |
| `Avatar` | User profile pictures (5 sizes) |
| `BadgeModern` | Status indicators (4 variants) |
| `StatCard` | Metrics display cards |
| `ButtonModern` | Interactive buttons with icons |
| `GroupCard` | Group display cards |
| `IconBox` | Colored icon containers |
| `SectionHeader` | Page section titles |
| `EmptyState` | Empty content displays |
| `LoadingState` | Loading indicators |
| `AlertInfo` | Notifications & alerts |

**Detailed documentation:** See `/frontend/README.md`

---

## 📱 Features

### User Features
- ✅ User authentication (login/register)
- ✅ Profile management with educational details
- ✅ Course enrollment
- ✅ Find and join study groups
- ✅ Create and manage study groups
- ✅ Real-time chat with group members
- ✅ File sharing within groups
- ✅ Member role management (Admin/Member)
- ✅ Group analytics and statistics
- ✅ Search for users and groups

### Admin Features
- ✅ User management (view, promote, demote, delete)
- ✅ Group moderation (delete inappropriate groups)
- ✅ System statistics and analytics
- ✅ Course management
- ✅ Rate limiting and security controls

### Technical Features
- ✅ JWT-based authentication
- ✅ Real-time WebSocket communication
- ✅ Responsive design (mobile/tablet/desktop)
- ✅ Professional UI/UX
- ✅ Error handling and validation
- ✅ Rate limiting
- ✅ CORS security
- ✅ File upload support

---

## 📊 Database Schema

### Main Tables
- **users** - User accounts and profiles
- **courses** - Available courses
- **study_groups** - Study group information
- **group_members** - Group membership records
- **chat_messages** - Group chat history
- **notifications** - User notifications
- **uploaded_files** - File storage metadata
- **user_courses** - Course enrollment

---

## 🔄 Development Workflow

### Backend Development
```bash
cd backend

# Development with hot reload
mvn clean install
mvn spring-boot:run

# Build production JAR
mvn clean package

# Run tests
mvn test
```

### Frontend Development
```bash
cd frontend

# Install & development
npm install
npm run dev

# Production build
npm run build

# ESLint check
npm run lint
```

### Database
```bash
# Initialize/Reset database
mysql -u root -p < init.sql

# Run migrations
# (Handled by Spring Boot JPA)
```

---

## 🧪 Testing

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Tests
```bash
cd frontend
npm test
```

---

## 📦 Deployment

### Docker Deployment
```bash
# Build images
docker-compose build

# Deploy
docker-compose up -d

# View logs
docker-compose logs -f
```

### Production Checklist
- [ ] Set environment variables
- [ ] Configure SSL/TLS
- [ ] Set up database backups
- [ ] Configure email service
- [ ] Set rate limiting policies
- [ ] Configure CORS for production domain
- [ ] Enable HTTPS only
- [ ] Set up monitoring/logging
- [ ] Configure CDN for static assets
- [ ] Set up automated deployments

See `/DEPLOYMENT_READY.md` for detailed instructions.

---

## 🔒 Security Features

1. **Authentication**
   - JWT token-based authentication
   - Secure password hashing (BCrypt)
   - Token expiration and refresh

2. **Authorization**
   - Role-based access control (RBAC)
   - Method-level security
   - Route-level protection

3. **Data Security**
   - CORS configuration
   - CSRF protection
   - SQL injection prevention (JPA)
   - XSS protection

4. **Rate Limiting**
   - API rate limiting
   - Login attempt limiting
   - DDoS protection

---

## 🐛 Troubleshooting

### Backend Issues

**Port 8080 already in use:**
```bash
lsof -i :8080
kill -9 <PID>
```

**Database connection error:**
- Check MySQL is running
- Verify credentials in `application.properties`
- Run `init.sql` to create database

**Maven issues:**
```bash
mvn clean
mvn install -U
```

### Frontend Issues

**Port 5173 already in use:**
```bash
npm run dev -- --port 5174
```

**Module not found:**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Cache issues:**
```bash
npm cache clean --force
rm -rf .vite
npm run dev
```

---

## 📚 Documentation

- **Frontend Details** → `/frontend/README.md`
- **Deployment Guide** → `/DEPLOYMENT_READY.md`
- **API Documentation** → Available at `http://localhost:8080/swagger-ui.html`
- **Database Schema** → See `init.sql`

---

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/your-feature`
2. Commit changes: `git commit -am 'Add feature'`
3. Push to branch: `git push origin feature/your-feature`
4. Submit pull request

---

## 📝 License

This project is part of the StudyGroup Finder platform.

---

## 👥 Team

- **Development**: Full-stack team
- **Design**: UI/UX team
- **DevOps**: Infrastructure team

---

## 📞 Support

For issues and questions:
1. Check documentation in `/frontend/README.md`
2. Review API docs at `http://localhost:8080/swagger-ui.html`
3. Check logs for error details
4. Review troubleshooting section above

---

## 🎯 Project Status

- ✅ **Core Features**: Completed
- ✅ **UI/UX**: Professional design system
- ✅ **Authentication**: Secured
- ✅ **Real-time Chat**: WebSocket enabled
- ✅ **File Sharing**: Implemented
- ✅ **Admin Panel**: Functional
- 🔄 **Mobile App**: In planning
- 🔄 **Advanced Analytics**: In development

---

## 📅 Recent Updates

### Version 2.0.0 (April 22, 2026)
- Enhanced UI system with 12+ professional components
- Advanced design token system
- Improved responsive design
- Better accessibility
- Comprehensive documentation
- Admin user initialization
- Performance optimizations

### Version 1.0.0 (Initial Release)
- Core authentication system
- Study group management
- Course enrollment
- Real-time chat
- File sharing
- User profiles

---

## 🚀 Next Steps

1. **Run the project**
   ```bash
   docker-compose up
   # or follow Option 2/3 in Quick Start
   ```

2. **Login with admin credentials**
   ```
   Email: gvgr@gmail.com
   Password: Gvgr@123
   ```

3. **Explore the application**
   - Create/join study groups
   - Chat with group members
   - Manage profiles and courses
   - View group analytics

4. **Read detailed documentation**
   - Frontend: `/frontend/README.md`
   - Deployment: `/DEPLOYMENT_READY.md`

---

**Last Updated**: April 22, 2026  
**Version**: 2.0.0 - Enhanced UI & Professional Features  
**Status**: Production Ready ✅
