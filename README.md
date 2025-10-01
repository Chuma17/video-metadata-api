# Video Metadata Management API

A scalable RESTful API for managing video metadata built with Node.js, TypeScript, Express, PostgreSQL, and Redis.

## Features

- **CRUD Operations** for video metadata (title, description, duration, genre, tags)
- **JWT Authentication** for secure API access
- **Advanced Filtering** by genre and tags
- **Pagination** support for large datasets
- **Redis Caching** for improved performance
- **Comprehensive Test Suite** with Jest and Supertest
- **API Documentation** with Swagger UI
- **TypeScript** for type safety
- **Database Indexing** for optimized queries

## Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- Redis (v6 or higher)
- npm or yarn

## Installation

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd video-metadata-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development

# PostgreSQL Database
DATABASE_URL="postgresql://user:password@localhost:5432/video_metadata?schema=public"

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
```

### 4. Start PostgreSQL and Redis

**Option A: Using Docker (Recommended)**

```bash
docker-compose up -d
```

**Option B: Local Installation**

Make sure PostgreSQL and Redis are running on your machine.

### 5. Run database migrations

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 6. Start the development server

```bash
npm run dev
```

The API will be available at `http://localhost:3000`

## API Documentation

Access Swagger documentation at: `http://localhost:3000/api-docs`

## Authentication

### Register a new user

```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe"
}
```

### Login

```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

## Video Endpoints

All video endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-token>
```

### Create a video

```bash
POST /api/videos
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Amazing Documentary",
  "description": "An incredible journey through nature",
  "duration": 3600,
  "genre": "Documentary",
  "tags": ["nature", "wildlife", "education"],
  "url": "https://example.com/video.mp4",
  "thumbnailUrl": "https://example.com/thumb.jpg"
}
```

### Get all videos (with filtering and pagination)

```bash
GET /api/videos?genre=Documentary&tags=nature,wildlife&page=1&limit=10
Authorization: Bearer <token>
```

Query Parameters:
- `genre` (optional): Filter by genre
- `tags` (optional): Filter by tags (comma-separated)
- `page` (optional, default: 1): Page number
- `limit` (optional, default: 10): Items per page

Response:
```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Amazing Documentary",
      "description": "An incredible journey through nature",
      "duration": 3600,
      "genre": "Documentary",
      "tags": ["nature", "wildlife", "education"],
      "url": "https://example.com/video.mp4",
      "thumbnailUrl": "https://example.com/thumb.jpg",
      "createdAt": "2025-09-29T10:00:00.000Z",
      "updatedAt": "2025-09-29T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

### Get video by ID

```bash
GET /api/videos/:id
Authorization: Bearer <token>
```

### Update a video

```bash
PUT /api/videos/:id
Content-Type: application/json
Authorization: Bearer <token>

{
  "title": "Updated Title",
  "duration": 4200,
  "tags": ["updated", "documentary"]
}
```

### Delete a video

```bash
DELETE /api/videos/:id
Authorization: Bearer <token>
```

## Testing

Run the test suite:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

### Test Coverage

The project includes comprehensive tests for:
- ✅ User registration (2 tests)
- ✅ User login (2 tests)
- ✅ Video creation (2 tests)
- ✅ Video retrieval with filtering (3 tests)
- ✅ Video retrieval by ID (2 tests)
- ✅ Video update (2 tests)
- ✅ Video deletion (2 tests)

**Total: 15+ tests covering all endpoints**

## Project Structure

```
video-metadata-api/
├── src/
│   ├── config/
│   │   ├── database.ts          # Prisma client configuration
│   │   └── redis.ts             # Redis client configuration
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication middleware
│   │   └── errorHandler.ts     # Global error handler
│   ├── controllers/
│   │   ├── video.controller.ts # Video CRUD logic
│   │   └── auth.controller.ts  # Authentication logic
│   ├── services/
│   │   ├── video.service.ts    # Video business logic
│   │   └── cache.service.ts    # Redis caching layer
│   ├── routes/
│   │   ├── video.routes.ts     # Video route definitions
│   │   └── auth.routes.ts      # Auth route definitions
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── utils/
│   │   └── swagger.ts          # Swagger documentation config
│   └── app.ts                  # Express app configuration
├── tests/
│   ├── video.test.ts           # Video endpoint tests
│   └── auth.test.ts            # Auth endpoint tests
├── prisma/
│   └── schema.prisma           # Database schema
├── .env                        # Environment variables
├── docker-compose.yml          # Docker services configuration
├── package.json
├── tsconfig.json
└── README.md
```

## Deployment

### Build for production

```bash
npm run build
```

### Start production server

```bash
npm start
```

## Database Management

### View database in Prisma Studio

```bash
npm run prisma:studio
```

### Create a new migration

```bash
npx prisma migrate dev --name your_migration_name
```

### Reset database

```bash
npx prisma migrate reset
```

## Performance Optimizations

1. **Database Indexing**: Indexes on `genre` and `tags` columns for fast filtering
2. **Redis Caching**: Cached responses with 1-hour TTL
3. **Pagination**: Limit data transfer with configurable page sizes
4. **Connection Pooling**: Prisma's built-in connection pooling

## Security Features

- JWT-based authentication
- Password hashing with bcrypt (10 rounds)
- Helmet.js for security headers
- CORS configuration
- Input validation
- SQL injection protection (Prisma)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | Secret for JWT signing | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | 24h |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `REDIS_PASSWORD` | Redis password | Optional |

## Troubleshooting

### Database connection errors

```bash
# Check if PostgreSQL is running
docker-compose ps

# View logs
docker-compose logs postgres
```

### Redis connection errors

```bash
# Check if Redis is running
docker-compose ps

# Test Redis connection
redis-cli ping
```

### Prisma migration issues

```bash
# Reset database and migrations
npx prisma migrate reset

# Regenerate Prisma client
npx prisma generate
```

## License

This project is licensed under the MIT License.

## Author

Chukwuma Nwaigbo - nwaigbochukwuma6@gmail.com

## Acknowledgments

- Express.js for the web framework
- Prisma for the ORM
- Redis for caching capabilities
- Jest for testing framework