import prisma from '../config/database';
import { VideoCreateDTO, VideoUpdateDTO, VideoFilterDTO } from '../types';
import { CacheService } from './cache.service';

export class VideoService {
  static async createVideo(data: VideoCreateDTO) {
    const video = await prisma.video.create({ data });
    await CacheService.delPattern('videos:*'); // Invalidate cache
    return video;
  }

  static async getVideos(filters: VideoFilterDTO) {
    const { genre, tags, page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const cacheKey = `videos:${JSON.stringify(filters)}`;
    const cached = await CacheService.get(cacheKey);
    if (cached) return cached;

    const where: any = {};
    if (genre) where.genre = genre;
    if (tags && tags.length > 0) {
      where.tags = { hasSome: tags };
    }

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.video.count({ where }),
    ]);

    const result = {
      data: videos,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };

    await CacheService.set(cacheKey, result);
    return result;
  }

  static async getVideoById(id: string) {
    const cacheKey = `video:${id}`;
    const cached = await CacheService.get(cacheKey);
    if (cached) return cached;

    const video = await prisma.video.findUnique({ where: { id } });
    if (video) await CacheService.set(cacheKey, video);
    return video;
  }

  static async updateVideo(id: string, data: VideoUpdateDTO) {
    // Remove undefined fields from the update data
    const updateData = Object.entries(data).reduce((acc, [key, value]) => {
      if (value !== undefined) {
        acc[key] = value;
      }
      return acc;
    }, {} as any);

    if (Object.keys(updateData).length === 0) {
      throw new Error('No valid fields provided for update');
    }

    const video = await prisma.video.update({
      where: { id },
      data: updateData,
    });

    await CacheService.del(`video:${id}`);
    await CacheService.delPattern('videos:*');
    return video;
  }

  static async deleteVideo(id: string) {
    await prisma.video.delete({ where: { id } });
    await CacheService.del(`video:${id}`);
    await CacheService.delPattern('videos:*');
  }
}