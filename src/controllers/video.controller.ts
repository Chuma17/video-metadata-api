import { Request, Response } from 'express';
import { VideoService } from '../services/video.service';

export class VideoController {
  static async create(req: Request, res: Response) {
    try {
      const video = await VideoService.createVideo(req.body);
      res.status(201).json(video);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getAll(req: Request, res: Response) {
    try {
      const { genre, tags, page, limit } = req.query;
      const filters = {
        genre: genre as string,
        tags: tags ? (tags as string).split(',') : undefined,
        page: page ? parseInt(page as string) : 1,
        limit: limit ? parseInt(limit as string) : 10,
      };
      const result = await VideoService.getVideos(filters);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const video = await VideoService.getVideoById(req.params.id);
      if (!video) {
        return res.status(404).json({ error: 'Video not found' });
      }
      res.json(video);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Validate that at least one field is being updated
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ 
          error: 'No update data provided. Please provide at least one field to update.' 
        });
      }

      // Check if video exists first
      const existingVideo = await VideoService.getVideoById(id);
      if (!existingVideo) {
        return res.status(404).json({ error: 'Video not found' });
      }

      const video = await VideoService.updateVideo(id, updateData);
      res.json(video);
    } catch (error: any) {
      if (error.code === 'P2025') {
        return res.status(404).json({ error: 'Video not found' });
      }
      res.status(400).json({ error: error.message });
    }
  }

  static async delete(req: Request, res: Response) {
    try {
      await VideoService.deleteVideo(req.params.id);
      res.status(204).send();
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }
}