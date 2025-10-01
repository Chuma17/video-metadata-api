export interface VideoCreateDTO {
    title: string;
    description?: string;
    duration: number;
    genre: string;
    tags: string[];
    url?: string;
    thumbnailUrl?: string;
  }
  
  export interface VideoUpdateDTO {
    title?: string;
    description?: string;
    duration?: number;
    genre?: string;
    tags?: string[];
    url?: string;
    thumbnailUrl?: string;
  }
  
  export interface VideoFilterDTO {
    genre?: string;
    tags?: string[];
    page?: number;
    limit?: number;
  }
  
  export interface AuthUser {
    id: string;
    email: string;
  }