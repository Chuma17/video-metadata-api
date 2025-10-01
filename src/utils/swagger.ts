import swaggerUi from 'swagger-ui-express';

export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Video Metadata API',
    version: '1.0.0',
    description: 'API for managing video metadata',
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Development server' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      VideoCreate: {
        type: 'object',
        required: ['title', 'duration', 'genre', 'tags'],
        properties: {
          title: { type: 'string', example: 'Introduction to Node.js' },
          description: { type: 'string', example: 'Learn Node.js from scratch' },
          duration: { type: 'integer', example: 3600, description: 'Duration in seconds' },
          genre: { type: 'string', example: 'Education' },
          tags: { type: 'array', items: { type: 'string' }, example: ['programming', 'nodejs', 'tutorial'] },
          url: { type: 'string', example: 'https://example.com/video.mp4' },
          thumbnailUrl: { type: 'string', example: 'https://example.com/thumb.jpg' },
        },
      },
      VideoUpdate: {
        type: 'object',
        properties: {
          title: { type: 'string', example: 'Updated Video Title' },
          description: { type: 'string', example: 'Updated description' },
          duration: { type: 'integer', example: 5400, description: 'Duration in seconds' },
          genre: { type: 'string', example: 'Documentary' },
          tags: { type: 'array', items: { type: 'string' }, example: ['updated', 'modified'] },
          url: { type: 'string', example: 'https://example.com/updated-video.mp4' },
          thumbnailUrl: { type: 'string', example: 'https://example.com/updated-thumb.jpg' },
        },
        description: 'All fields are optional. Only send the fields you want to update.',
      },
      Video: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid', example: '123e4567-e89b-12d3-a456-426614174000' },
          title: { type: 'string', example: 'Introduction to Node.js' },
          description: { type: 'string', example: 'Learn Node.js from scratch' },
          duration: { type: 'integer', example: 3600 },
          genre: { type: 'string', example: 'Education' },
          tags: { type: 'array', items: { type: 'string' }, example: ['programming', 'nodejs'] },
          url: { type: 'string', example: 'https://example.com/video.mp4' },
          thumbnailUrl: { type: 'string', example: 'https://example.com/thumb.jpg' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      UserRegister: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'user@example.com' },
          password: { type: 'string', format: 'password', example: 'password123' },
          name: { type: 'string', example: 'John Doe' },
        },
      },
      UserLogin: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email', example: 'user@example.com' },
          password: { type: 'string', format: 'password', example: 'password123' },
        },
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        summary: 'Register a new user',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserRegister' },
            },
          },
        },
        responses: { 
          '201': { 
            description: 'User created successfully',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    email: { type: 'string' },
                    name: { type: 'string' },
                    createdAt: { type: 'string' },
                  },
                },
              },
            },
          },
          '400': { description: 'User already exists or invalid data' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'Login user',
        tags: ['Authentication'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UserLogin' },
            },
          },
        },
        responses: { 
          '200': { 
            description: 'Login successful',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    token: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' },
                    user: {
                      type: 'object',
                      properties: {
                        id: { type: 'string' },
                        email: { type: 'string' },
                        name: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
          '401': { description: 'Invalid credentials' },
        },
      },
    },
    '/api/videos': {
      get: {
        summary: 'Get all videos with filtering and pagination',
        tags: ['Videos'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { 
            name: 'genre', 
            in: 'query', 
            schema: { type: 'string' },
            description: 'Filter by genre',
            example: 'Action',
          },
          { 
            name: 'tags', 
            in: 'query', 
            schema: { type: 'string' },
            description: 'Filter by tags (comma-separated)',
            example: 'action,thriller',
          },
          { 
            name: 'page', 
            in: 'query', 
            schema: { type: 'integer', default: 1 },
            description: 'Page number',
          },
          { 
            name: 'limit', 
            in: 'query', 
            schema: { type: 'integer', default: 10 },
            description: 'Items per page',
          },
        ],
        responses: { 
          '200': { 
            description: 'List of videos with pagination',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Video' },
                    },
                    pagination: {
                      type: 'object',
                      properties: {
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                        total: { type: 'integer' },
                        totalPages: { type: 'integer' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        summary: 'Create a new video',
        tags: ['Videos'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/VideoCreate' },
            },
          },
        },
        responses: { 
          '201': { 
            description: 'Video created successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Video' },
              },
            },
          },
          '400': { description: 'Invalid data' },
          '401': { description: 'Unauthorized' },
        },
      },
    },
    '/api/videos/{id}': {
      get: {
        summary: 'Get video by ID',
        tags: ['Videos'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { 
            name: 'id', 
            in: 'path', 
            required: true, 
            schema: { type: 'string' },
            description: 'Video ID',
          },
        ],
        responses: { 
          '200': { 
            description: 'Video details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Video' },
              },
            },
          },
          '404': { description: 'Video not found' },
        },
      },
      put: {
        summary: 'Update video (partial update supported)',
        tags: ['Videos'],
        description: 'Update one or more fields of a video. All fields are optional.',
        security: [{ bearerAuth: [] }],
        parameters: [
          { 
            name: 'id', 
            in: 'path', 
            required: true, 
            schema: { type: 'string' },
            description: 'Video ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/VideoUpdate' },
              examples: {
                'Update Title Only': {
                  value: {
                    title: 'New Video Title',
                  },
                },
                'Update Multiple Fields': {
                  value: {
                    title: 'Updated Title',
                    duration: 5400,
                    tags: ['updated', 'modified'],
                  },
                },
                'Update All Fields': {
                  value: {
                    title: 'Completely Updated Video',
                    description: 'New description',
                    duration: 7200,
                    genre: 'Documentary',
                    tags: ['updated', 'complete'],
                    url: 'https://example.com/new-video.mp4',
                    thumbnailUrl: 'https://example.com/new-thumb.jpg',
                  },
                },
              },
            },
          },
        },
        responses: { 
          '200': { 
            description: 'Video updated successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Video' },
              },
            },
          },
          '400': { description: 'Invalid data or no fields provided' },
          '404': { description: 'Video not found' },
        },
      },
      delete: {
        summary: 'Delete video',
        tags: ['Videos'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { 
            name: 'id', 
            in: 'path', 
            required: true, 
            schema: { type: 'string' },
            description: 'Video ID',
          },
        ],
        responses: { 
          '204': { description: 'Video deleted successfully' },
          '404': { description: 'Video not found' },
        },
      },
    },
  },
};

export const swaggerSetup = [swaggerUi.serve, swaggerUi.setup(swaggerDocument)];