export interface Studio {
    id: number;
    name: string;
}

export interface Series {
    id: number;
    title: string;
    genre: string;
    seasons: number;
    rating: number;
    year: number;
    finished: boolean;
    studio?: Studio | null;
}

export interface SeriesFormData {
    title: string;
    genre: string;
    seasons: number;
    rating: number;
    year: number;
    finished: boolean;
    studioId: number;
}

export interface SeriesListRequest {
    studioId?: number;
    minRating?: number;
    year?: number;
    genre?: string;
    query?: string;
    page?: number;
    size?: number;
    sortBy?: string;
    direction?: 'ASC' | 'DESC';
    format?: string;
    async?: boolean;
}

export interface SeriesListResponse {
    list: Series[];
    totalPages: number;
    totalElements: number;
    page: number;
    size: number;
}