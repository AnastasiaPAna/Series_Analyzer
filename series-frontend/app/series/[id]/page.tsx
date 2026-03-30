'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { getSeriesById, getStudios, updateSeries } from '@/lib/series-api';
import { Series, Studio } from '@/lib/types';

type FormState = {
    title: string;
    genre: string;
    year: number;
    seasons: number;
    rating: number;
    finished: boolean;
    studioId: number;
};

type FormErrors = Partial<
    Record<'title' | 'genre' | 'year' | 'seasons' | 'rating' | 'studioId', string>
>;

const GENRES = [
    'Drama',
    'Comedy',
    'Horror',
    'Fantasy',
    'Action',
    'Thriller',
    'Science Fiction',
    'Mystery',
    'Romance',
    'Crime',
    'Adventure',
    'Animation',
];

const MIN_YEAR = 1900;
const MAX_YEAR = 2030;
const ANNOUNCED_FROM_YEAR = 2027;
const MAX_GENRES = 3;

function validateForm(form: FormState): FormErrors {
    const errors: FormErrors = {};

    if (!form.title.trim()) {
        errors.title = 'Назва обов’язкова';
    } else if (form.title.trim().length < 2) {
        errors.title = 'Назва має містити хоча б 2 символи';
    }

    if (!form.genre.trim()) {
        errors.genre = 'Оберіть хоча б 1 жанр';
    }

    if (form.year < MIN_YEAR || form.year > MAX_YEAR) {
        errors.year = `Рік має бути в межах ${MIN_YEAR}–${MAX_YEAR}`;
    }

    if (form.seasons < 1 || form.seasons > 100) {
        errors.seasons = 'Сезонів має бути від 1 до 100';
    }

    if (form.rating < 0 || form.rating > 10) {
        errors.rating = 'Рейтинг має бути від 0 до 10';
    }

    if (!form.studioId) {
        errors.studioId = 'Оберіть студію';
    }

    return errors;
}

export default function SeriesDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();

    const backParams = new URLSearchParams(searchParams.toString());
    backParams.delete('created');
    backParams.delete('updated');

    const [data, setData] = useState<Series | null>(null);
    const [studios, setStudios] = useState<Studio[]>([]);
    const [loading, setLoading] = useState(true);
    const [editMode, setEditMode] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

    const [form, setForm] = useState<FormState>({
        title: '',
        genre: '',
        year: new Date().getFullYear(),
        seasons: 1,
        rating: 0,
        finished: false,
        studioId: 0,
    });

    useEffect(() => {
        Promise.all([getSeriesById(Number(id)), getStudios()])
            .then(([series, studiosData]) => {
                setData(series);
                setStudios(studiosData);

                const parsedGenres = series.genre
                    ? series.genre.split(',').map((item) => item.trim()).filter(Boolean).slice(0, MAX_GENRES)
                    : [];

                setSelectedGenres(parsedGenres);

                const nextForm = {
                    title: series.title,
                    genre: parsedGenres.join(', '),
                    year: series.year,
                    seasons: series.seasons,
                    rating: series.rating,
                    finished: series.finished,
                    studioId: series.studio?.id ?? 0,
                };

                setForm(nextForm);
                setErrors(validateForm(nextForm));
            })
            .finally(() => setLoading(false));
    }, [id]);

    useEffect(() => {
        const created = searchParams.get('created');
        const updated = searchParams.get('updated');

        if (created) {
            setToast({ type: 'success', text: 'Серіал успішно створено' });
        }

        if (updated) {
            setToast({ type: 'success', text: 'Серіал успішно оновлено' });
        }
    }, [searchParams]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 2500);
        return () => clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        setForm((prev) => ({ ...prev, genre: selectedGenres.join(', ') }));
    }, [selectedGenres]);

    const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
        const next = { ...form, [key]: value };
        setForm(next);
        setErrors(validateForm(next));
    };

    const toggleGenre = (genre: string) => {
        let nextGenres = selectedGenres;

        if (selectedGenres.includes(genre)) {
            nextGenres = selectedGenres.filter((item) => item !== genre);
        } else {
            if (selectedGenres.length >= MAX_GENRES) {
                setToast({ type: 'error', text: `Можна вибрати максимум ${MAX_GENRES} жанри` });
                return;
            }
            nextGenres = [...selectedGenres, genre];
        }

        setSelectedGenres(nextGenres);

        const nextForm = { ...form, genre: nextGenres.join(', ') };
        setErrors(validateForm(nextForm));
    };

    const goBack = () => {
        const paramsString = backParams.toString();
        router.push(paramsString ? `/series?${paramsString}` : '/series');
    };

    const handleSave = async () => {
        if (!id) return;

        const payload = { ...form, genre: selectedGenres.join(', ') };
        const validationErrors = validateForm(payload);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) {
            return;
        }

        try {
            const updated = await updateSeries(Number(id), {
                title: payload.title.trim(),
                genre: payload.genre.trim(),
                year: Number(payload.year),
                seasons: Number(payload.seasons),
                rating: Number(payload.rating),
                finished: payload.finished,
                studioId: Number(payload.studioId),
            });

            setData(updated);
            setEditMode(false);

            const params = new URLSearchParams(backParams.toString());
            params.set('updated', '1');

            router.replace(`/series/${id}?${params.toString()}`);
        } catch {
            setToast({ type: 'error', text: 'Помилка при оновленні серіалу' });
        }
    };

    const handleCancel = () => {
        if (!data) return;

        const parsedGenres = data.genre
            ? data.genre.split(',').map((item) => item.trim()).filter(Boolean).slice(0, MAX_GENRES)
            : [];

        setSelectedGenres(parsedGenres);

        const resetForm = {
            title: data.title,
            genre: parsedGenres.join(', '),
            year: data.year,
            seasons: data.seasons,
            rating: data.rating,
            finished: data.finished,
            studioId: data.studio?.id ?? 0,
        };

        setForm(resetForm);
        setErrors(validateForm(resetForm));
        setEditMode(false);
    };

    if (loading) return <p className="page-container">Loading...</p>;
    if (!data) return <p className="page-container">Not found</p>;

    return (
        <div className="page-container">
            {toast && (
                <div className="toast-wrap">
                    <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
                        {toast.text}
                    </div>
                </div>
            )}

            <button className="btn btn-ghost" onClick={goBack} style={{ marginBottom: 12 }}>
                ← Назад
            </button>

            <div className="page-header" style={{ marginBottom: 16 }}>
                <h1 className="page-title">Деталі серіалу</h1>

                {!editMode && (
                    <button className="btn btn-primary" onClick={() => setEditMode(true)}>
                        ✏️ Редагувати
                    </button>
                )}
            </div>

            <div className="card form-card">
                {editMode ? (
                    <div className="grid-1">
                        <label className="label">
                            Назва
                            <input
                                className="input"
                                value={form.title}
                                onChange={(e) => updateField('title', e.target.value)}
                            />
                            {errors.title && <span className="error-text">{errors.title}</span>}
                        </label>

                        <label className="label">
                            Жанри
                            <div className="genre-picker">
                                {GENRES.map((genre) => (
                                    <button
                                        key={genre}
                                        type="button"
                                        className={`genre-chip ${selectedGenres.includes(genre) ? 'active' : ''}`}
                                        onClick={() => toggleGenre(genre)}
                                    >
                                        {genre}
                                    </button>
                                ))}
                            </div>
                            <span className="genre-hint">
                Можна вибрати до {MAX_GENRES} жанрів
                                {selectedGenres.length > 0 ? ` • Обрано: ${selectedGenres.join(', ')}` : ''}
              </span>
                            {errors.genre && <span className="error-text">{errors.genre}</span>}
                        </label>

                        <label className="label">
                            Рік
                            <input
                                className="input"
                                type="number"
                                value={form.year}
                                onChange={(e) => updateField('year', Number(e.target.value))}
                            />
                            {errors.year && <span className="error-text">{errors.year}</span>}
                            {!errors.year && form.year >= ANNOUNCED_FROM_YEAR && (
                                <span className="muted">(Анонсований реліз)</span>
                            )}
                        </label>

                        <label className="label">
                            Сезони
                            <input
                                className="input"
                                type="number"
                                value={form.seasons}
                                onChange={(e) => updateField('seasons', Number(e.target.value))}
                            />
                            {errors.seasons && <span className="error-text">{errors.seasons}</span>}
                        </label>

                        <label className="label">
                            Рейтинг
                            <input
                                className="input"
                                type="number"
                                step="0.1"
                                min={0}
                                max={10}
                                value={form.rating}
                                onChange={(e) => updateField('rating', Number(e.target.value))}
                            />
                            {errors.rating && <span className="error-text">{errors.rating}</span>}
                        </label>

                        <label className="label">
                            Студія
                            <select
                                className="select"
                                value={form.studioId}
                                onChange={(e) => updateField('studioId', Number(e.target.value))}
                            >
                                <option value={0}>Оберіть студію</option>
                                {studios.map((studio) => (
                                    <option key={studio.id} value={studio.id}>
                                        {studio.name}
                                    </option>
                                ))}
                            </select>
                            {errors.studioId && <span className="error-text">{errors.studioId}</span>}
                        </label>

                        <label className="checkbox-row">
                            <input
                                type="checkbox"
                                checked={form.finished}
                                onChange={(e) => updateField('finished', e.target.checked)}
                            />
                            Завершений
                        </label>

                        <div style={{ display: 'flex', gap: 12 }}>
                            <button className="btn btn-primary" onClick={handleSave}>
                                Зберегти
                            </button>
                            <button className="btn btn-secondary" onClick={handleCancel}>
                                Скасувати
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="kv">
                        <div className="kv-row">
                            <span className="kv-label">Назва:</span>
                            <span>{data.title}</span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Жанр:</span>
                            <span>{data.genre}</span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Рік:</span>
                            <span>
                {data.year}
                                {data.year >= ANNOUNCED_FROM_YEAR ? ' (Анонсований реліз)' : ''}
              </span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Сезонів:</span>
                            <span>{data.seasons}</span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Рейтинг:</span>
                            <span>{data.rating}</span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Завершений:</span>
                            <span>{data.finished ? 'Так' : 'Ні'}</span>
                        </div>

                        <div className="kv-row">
                            <span className="kv-label">Студія:</span>
                            <span>{data.studio?.name ?? '—'}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}