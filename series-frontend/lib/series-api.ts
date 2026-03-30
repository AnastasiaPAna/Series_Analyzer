import { apiFetch } from './api';
import {
  Series,
  SeriesFormData,
  SeriesListRequest,
  SeriesListResponse,
  Studio,
} from './types';

export async function getSeriesList(
    payload: SeriesListRequest
): Promise<SeriesListResponse> {
  return apiFetch<SeriesListResponse>('/api/v1/series/_list', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function getSeriesById(id: number): Promise<Series> {
  return apiFetch<Series>(`/api/v1/series/${id}`);
}

export async function createSeries(payload: SeriesFormData): Promise<Series> {
  return apiFetch<Series>('/api/v1/series', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateSeries(
    id: number,
    payload: SeriesFormData
): Promise<Series> {
  return apiFetch<Series>(`/api/v1/series/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteSeries(id: number): Promise<void> {
  return apiFetch<void>(`/api/v1/series/${id}`, {
    method: 'DELETE',
  });
}

export async function getStudios(): Promise<Studio[]> {
  return apiFetch<Studio[]>('/api/v1/studios');
}