# Todo Application API Documentation

This document provides comprehensive documentation for the Todo Application REST API, including all endpoints, request/response formats, authentication requirements, and usage examples.

## Table of Contents

1. [API Overview](#api-overview)
2. [Authentication](#authentication)
3. [Response Format](#response-format)
4. [Error Handling](#error-handling)
5. [Rate Limiting](#rate-limiting)
6. [Authentication Endpoints](#authentication-endpoints)
7. [Project Endpoints](#project-endpoints)
8. [Task Endpoints](#task-endpoints)
9. [Usage Examples](#usage-examples)
10. [SDK and Client Libraries](#sdk-and-client-libraries)

## API Overview

### Base URL
```
Development: http://localhost:5001/api
Production: https://your-domain.com/api
```

### API Version
Current Version: `v1` (implicit in all endpoints)

### Content Type
All requests and responses use `application/json` content type.

### HTTP Methods
- `GET` - Retrieve resources
- `POST` - Create new resources
- `PUT` - Update existing resources
- `DELETE` - Remove resources

### Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. After successful login, include the token in the Authorization header for all protected endpoints.

### Authentication Header
```
Authorization: Bearer <your-jwt-token>
```

### Token Properties
- **Expiration**: 1 hour from issue time
- **Algorithm**: HS256
- **Claims**: User ID as identity

### Test Credentials
```
Username: admin    | Password: admin
Username: user1    | Password: password
Username: user2    | Password: password
```

## Response Format

All API responses follow a consistent JSON structure:

### Success Response
```json
{
  "error": false,
  "message": "Success message describing the operation",
  "data": {
    // Response data object or array
  }
}
```

### Error Response
```json
{
  "error": true,
  "message": "Human-readable error description",
  "code": "ERROR_CODE",
  "details": {
    "field_name": "Field-specific error message"
  }
}
```

## Error Handling

### Common Error Codes

| Code | Description | HTTP Status |
|------|-------------|-------------|
| `INVALID_CREDENTIALS` | Username or password incorrect | 401 |
| `TOKEN_EXPIRED` | JWT token has expired | 401 |
| `TOKEN_INVALID` | JWT token is malformed or invalid | 401 |
| `VALIDATION_ERROR` | Request data validation failed | 400 |
| `PROJECT_NOT_FOUND` | Requested project doesn't exist | 404 |
| `TASK_NOT_FOUND` | Requested task doesn't exist | 404 |
| `PERMISSION_DENIED` | User lacks permission for operation | 403 |
| `PROJECT_NAME_EXISTS` | Project name already exists for user | 400 |
| `RATE_LIMIT_EXCEEDED` | Too many requests in time window | 429 |
| `NETWORK_ERROR` | Connection or network issue | 500 |

### Field Validation Errors

Validation errors include specific field information:

```json
{
  "error": true,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "name": "Project name is required",
    "description": "Task description must be between 1 and 500 characters"
  }
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse:

### Rate Limit Headers
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

### Rate Limits by Endpoint Type

| Endpoint Type | Limit | Window | Scope |
|---------------|-------|--------|-------|
| Authentication | 5 requests | 5 minutes | IP address |
| Project Operations | 100 requests | 1 minute | Per user |
| Task Operations | 100 requests | 1 minute | Per user |
| Project Creation | 20 requests | 1 minute | Per user |
| Task Creation | 30 requests | 1 minute | Per user |

## Authentication Endpoints

### POST /auth/login

Authenticate user and receive JWT token.

**Request:**
```json
{
  "username": "admin",
  "password": "admin"
}
```

**Response (200):**
```json
{
  "error": false,
  "message": "Login successful",
  "data": {
    "access_token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@example.com",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

**Error Response (401):**
```json
{
  "error": true,
  "message": "Invalid username or password",
  "code": "INVALID_CREDENTIALS"
}
```

### POST /auth/logout

Logout current user (client-side token removal).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Logout successful"
}
```

### GET /auth/me

Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "User retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "username": "admin",
      "email": "admin@example.com",
      "created_at": "2024-01-15T10:00:00Z",
      "updated_at": "2024-01-15T10:00:00Z"
    }
  }
}
```

## Project Endpoints

### GET /projects

Get all projects for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Projects retrieved successfully",
  "data": {
    "projects": [
      {
        "id": 1,
        "name": "My First Project",
        "user_id": 1,
        "task_count": 5,
        "completed_tasks": 2,
        "completion_percentage": 40.0,
        "created_at": "2024-01-15T10:30:00Z",
        "updated_at": "2024-01-15T10:30:00Z"
      },
      {
        "id": 2,
        "name": "Website Redesign",
        "user_id": 1,
        "task_count": 8,
        "completed_tasks": 8,
        "completion_percentage": 100.0,
        "created_at": "2024-01-14T09:15:00Z",
        "updated_at": "2024-01-15T16:45:00Z"
      }
    ],
    "count": 2
  }
}
```

### POST /projects

Create a new project.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "name": "New Project Name"
}
```

**Response (201):**
```json
{
  "error": false,
  "message": "Project created successfully",
  "data": {
    "project": {
      "id": 3,
      "name": "New Project Name",
      "user_id": 1,
      "task_count": 0,
      "completed_tasks": 0,
      "completion_percentage": 0.0,
      "created_at": "2024-01-15T11:00:00Z",
      "updated_at": "2024-01-15T11:00:00Z"
    }
  }
}
```

**Validation Error (400):**
```json
{
  "error": true,
  "message": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": {
    "name": "Project name is required and must be between 1 and 100 characters"
  }
}
```

### GET /projects/{id}

Get a specific project with its tasks.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Project retrieved successfully",
  "data": {
    "project": {
      "id": 1,
      "name": "My First Project",
      "user_id": 1,
      "task_count": 2,
      "completed_tasks": 1,
      "completion_percentage": 50.0,
      "tasks": [
        {
          "id": 1,
          "description": "Complete the documentation",
          "is_completed": true,
          "project_id": 1,
          "created_at": "2024-01-15T10:35:00Z",
          "updated_at": "2024-01-15T10:45:00Z"
        },
        {
          "id": 2,
          "description": "Write unit tests",
          "is_completed": false,
          "project_id": 1,
          "created_at": "2024-01-15T10:40:00Z",
          "updated_at": "2024-01-15T10:40:00Z"
        }
      ],
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T10:30:00Z"
    }
  }
}
```

### PUT /projects/{id}

Update an existing project.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "name": "Updated Project Name"
}
```

**Response (200):**
```json
{
  "error": false,
  "message": "Project updated successfully",
  "data": {
    "project": {
      "id": 1,
      "name": "Updated Project Name",
      "user_id": 1,
      "task_count": 2,
      "completed_tasks": 1,
      "completion_percentage": 50.0,
      "created_at": "2024-01-15T10:30:00Z",
      "updated_at": "2024-01-15T11:15:00Z"
    }
  }
}
```

### DELETE /projects/{id}

Delete a project and all its tasks.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Project deleted successfully"
}
```

## Task Endpoints

### GET /projects/{project_id}/tasks

Get all tasks for a specific project.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Tasks retrieved successfully",
  "data": {
    "tasks": [
      {
        "id": 1,
        "description": "Complete the documentation",
        "is_completed": false,
        "project_id": 1,
        "created_at": "2024-01-15T10:35:00Z",
        "updated_at": "2024-01-15T10:35:00Z"
      },
      {
        "id": 2,
        "description": "Write unit tests",
        "is_completed": true,
        "project_id": 1,
        "created_at": "2024-01-15T10:40:00Z",
        "updated_at": "2024-01-15T11:20:00Z"
      }
    ],
    "count": 2,
    "project": {
      "id": 1,
      "name": "My First Project"
    }
  }
}
```

### POST /projects/{project_id}/tasks

Create a new task within a project.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "description": "New task description"
}
```

**Response (201):**
```json
{
  "error": false,
  "message": "Task created successfully",
  "data": {
    "task": {
      "id": 3,
      "description": "New task description",
      "is_completed": false,
      "project_id": 1,
      "created_at": "2024-01-15T11:20:00Z",
      "updated_at": "2024-01-15T11:20:00Z"
    }
  }
}
```

### PUT /tasks/{id}

Update a task (status or description).

**Headers:**
```
Authorization: Bearer <token>
```

**Request (Status Update):**
```json
{
  "is_completed": true
}
```

**Request (Description Update):**
```json
{
  "description": "Updated task description"
}
```

**Request (Both):**
```json
{
  "is_completed": true,
  "description": "Updated task description"
}
```

**Response (200):**
```json
{
  "error": false,
  "message": "Task updated successfully",
  "data": {
    "task": {
      "id": 1,
      "description": "Updated task description",
      "is_completed": true,
      "project_id": 1,
      "created_at": "2024-01-15T10:35:00Z",
      "updated_at": "2024-01-15T11:25:00Z"
    }
  }
}
```

### DELETE /tasks/{id}

Delete a task.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Task deleted successfully"
}
```

### GET /tasks/{id}

Get a specific task.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "error": false,
  "message": "Task retrieved successfully",
  "data": {
    "task": {
      "id": 1,
      "description": "Complete the documentation",
      "is_completed": false,
      "project_id": 1,
      "created_at": "2024-01-15T10:35:00Z",
      "updated_at": "2024-01-15T10:35:00Z"
    }
  }
}
```

## Usage Examples

### Complete Workflow Example

#### 1. Authentication
```bash
# Login and get token
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin"}'

# Response includes access_token
# Use this token in subsequent requests
```

#### 2. Create Project
```bash
curl -X POST http://localhost:5001/api/projects \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"name": "My API Test Project"}'
```

#### 3. Add Tasks to Project
```bash
# Add first task
curl -X POST http://localhost:5001/api/projects/1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"description": "Set up project structure"}'

# Add second task
curl -X POST http://localhost:5001/api/projects/1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"description": "Implement core features"}'
```

#### 4. Update Task Status
```bash
# Mark first task as completed
curl -X PUT http://localhost:5001/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"is_completed": true}'
```

#### 5. Get Project with Tasks
```bash
curl -X GET http://localhost:5001/api/projects/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### JavaScript/TypeScript Example

```typescript
// Login and get token
const loginResponse = await fetch('http://localhost:5001/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    username: 'admin',
    password: 'admin'
  })
});

const loginData = await loginResponse.json();
const token = loginData.data.access_token;

// Create project
const projectResponse = await fetch('http://localhost:5001/api/projects', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'My New Project'
  })
});

const projectData = await projectResponse.json();
const projectId = projectData.data.project.id;

// Add task to project
const taskResponse = await fetch(`http://localhost:5001/api/projects/${projectId}/tasks`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    description: 'Complete the implementation'
  })
});
```

### Python Example

```python
import requests
import json

# Base URL
BASE_URL = 'http://localhost:5001/api'

# Login
login_response = requests.post(f'{BASE_URL}/auth/login', json={
    'username': 'admin',
    'password': 'admin'
})

token = login_response.json()['data']['access_token']
headers = {'Authorization': f'Bearer {token}'}

# Create project
project_response = requests.post(f'{BASE_URL}/projects', 
    json={'name': 'Python API Test'}, 
    headers=headers
)

project_id = project_response.json()['data']['project']['id']

# Add task
task_response = requests.post(f'{BASE_URL}/projects/{project_id}/tasks',
    json={'description': 'Test task from Python'},
    headers=headers
)

# Get all projects
projects_response = requests.get(f'{BASE_URL}/projects', headers=headers)
print(json.dumps(projects_response.json(), indent=2))
```

## SDK and Client Libraries

### Official TypeScript SDK

The frontend includes a comprehensive TypeScript API client in `frontend/src/services/api.ts` that provides:

- Type-safe API methods
- Automatic error handling
- Loading state management
- User feedback integration
- JWT token management

```typescript
import { authApi, projectApi, taskApi } from './services/api';

// Login
const loginResult = await authApi.login('admin', 'admin');

// Create project
const projectResult = await projectApi.createProject({ name: 'New Project' });

// Add task
const taskResult = await taskApi.createTask(projectId, { 
  description: 'New task' 
});
```

### Custom Client Implementation

For other languages, implement these key features:

1. **Base HTTP client** with timeout and retry logic
2. **Authentication handling** with automatic token inclusion
3. **Error parsing** for consistent error handling
4. **Rate limit handling** with exponential backoff
5. **Response validation** against expected schemas

### Postman Collection

A Postman collection is available for API testing:

```json
{
  "info": {
    "name": "Todo App API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "auth": {
    "type": "bearer",
    "bearer": [
      {
        "key": "token",
        "value": "{{auth_token}}",
        "type": "string"
      }
    ]
  },
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:5001/api"
    }
  ]
}
```

## API Versioning

### Current Version
The API is currently at version 1 (implicit). All endpoints are stable and backward compatible.

### Future Versioning
When breaking changes are needed, versioning will be implemented via:
- URL path: `/api/v2/projects`
- Header: `API-Version: v2`

### Deprecation Policy
- Deprecated endpoints will be marked in documentation
- 6-month notice before removal
- Migration guides provided for breaking changes

## Security Considerations

### Authentication Security
- JWT tokens expire after 1 hour
- Tokens should be stored securely (httpOnly cookies recommended for web)
- Implement token refresh mechanism for long-lived sessions

### API Security
- All endpoints validate input data
- Rate limiting prevents abuse
- CORS configured for allowed origins only
- SQL injection prevention through ORM usage

### Best Practices
- Always use HTTPS in production
- Validate all user input on client and server
- Implement proper error handling without information leakage
- Use environment variables for sensitive configuration
- Regular security updates and monitoring

## Support and Feedback

For API support, bug reports, or feature requests:

1. Check the troubleshooting section in the main README
2. Review the test files for usage examples
3. Submit issues through the project's issue tracker
4. Contact the development team for urgent issues

## Changelog

### Version 1.0.0 (Current)
- Initial API release
- Authentication with JWT
- Project CRUD operations
- Task management within projects
- Comprehensive error handling
- Rate limiting implementation
- Full test coverage