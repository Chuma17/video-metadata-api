import request from 'supertest';
import app from '../src/app';
import prisma from '../src/config/database';

describe('Video Endpoints', () => {
  let authToken: string;
  let videoId: string;

  beforeAll(async () => {
    // Clean up test data
    await prisma.video.deleteMany();
    await prisma.user.deleteMany({
      where: { email: 'videotest@example.com' },
    });

    // Create test user and get auth token
    await request(app).post('/api/auth/register').send({
      email: 'videotest@example.com',
      password: 'password123',
      name: 'Video Test User',
    });

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'videotest@example.com',
        password: 'password123',
      });

    authToken = loginResponse.body.token;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/videos', () => {
    it('should create a new video successfully', async () => {
      const response = await request(app)
        .post('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Test Video',
          description: 'Test Description',
          duration: 3600,
          genre: 'Action',
          tags: ['adventure', 'thriller'],
          url: 'https://example.com/video.mp4',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe('Test Video');
      expect(response.body.duration).toBe(3600);
      expect(response.body.tags).toEqual(['adventure', 'thriller']);
      
      videoId = response.body.id;
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .post('/api/videos')
        .send({
          title: 'Unauthorized Video',
          duration: 1800,
          genre: 'Drama',
          tags: ['test'],
        });

      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/videos', () => {
    beforeAll(async () => {
      // Create additional test videos
      await request(app)
        .post('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Comedy Video',
          duration: 5400,
          genre: 'Comedy',
          tags: ['funny', 'standup'],
        });

      await request(app)
        .post('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Action Movie',
          duration: 7200,
          genre: 'Action',
          tags: ['adventure', 'hero'],
        });
    });

    it('should get all videos with pagination', async () => {
      const response = await request(app)
        .get('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 10 });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('data');
      expect(response.body).toHaveProperty('pagination');
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should filter videos by genre', async () => {
      const response = await request(app)
        .get('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ genre: 'Comedy' });

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThan(0);
      response.body.data.forEach((video: any) => {
        expect(video.genre).toBe('Comedy');
      });
    });

    it('should filter videos by tags', async () => {
      const response = await request(app)
        .get('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ tags: 'adventure' });

      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThan(0);
      response.body.data.forEach((video: any) => {
        expect(video.tags).toContain('adventure');
      });
    });
  });

  describe('GET /api/videos/:id', () => {
    it('should get a video by ID', async () => {
      const response = await request(app)
        .get(`/api/videos/${videoId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(videoId);
      expect(response.body.title).toBe('Test Video');
    });

    it('should return 404 for non-existent video', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await request(app)
        .get(`/api/videos/${fakeId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });
  });

  describe('PUT /api/videos/:id', () => {
    it('should update a video successfully', async () => {
      const response = await request(app)
        .put(`/api/videos/${videoId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Updated Video Title',
          duration: 4500,
          tags: ['updated', 'test'],
        });

      expect(response.status).toBe(200);
      expect(response.body.title).toBe('Updated Video Title');
      expect(response.body.duration).toBe(4500);
      expect(response.body.tags).toContain('updated');
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .put(`/api/videos/${videoId}`)
        .send({
          title: 'Unauthorized Update',
        });

      expect(response.status).toBe(401);
    });
  });

  describe('DELETE /api/videos/:id', () => {
    let deleteVideoId: string;

    beforeAll(async () => {
      const createResponse = await request(app)
        .post('/api/videos')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'Video to Delete',
          duration: 1200,
          genre: 'Documentary',
          tags: ['delete-test'],
        });
      deleteVideoId = createResponse.body.id;
    });

    it('should delete a video successfully', async () => {
      const response = await request(app)
        .delete(`/api/videos/${deleteVideoId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(204);

      // Verify video is deleted
      const getResponse = await request(app)
        .get(`/api/videos/${deleteVideoId}`)
        .set('Authorization', `Bearer ${authToken}`);

      expect(getResponse.status).toBe(404);
    });

    it('should return 401 without authentication', async () => {
      const response = await request(app)
        .delete(`/api/videos/${videoId}`);

      expect(response.status).toBe(401);
    });
  });
});