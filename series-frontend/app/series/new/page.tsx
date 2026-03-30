'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createSeries, getStudios } from '@/lib/series-api';
import { Studio } from '@/lib/types';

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

export default function NewSeriesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const backParams = searchParams.toString();

    const [studios, setStudios] = useState<Studio[]>([]);
    const [saving, setSaving] = useState(false);
    const [errors, setErrors] = useState<FormErrors>({});
    const [toast, setToast] = useState<string>('');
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
        getStudios()
            .then((res) => setStudios(res))
            .catch((err) => console.error('Failed to load studios', err));
    }, []);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(''), 2500);
        return () => clearTimeout(timer);
    }, [toast]);

    useEffect(() => {
        setForm((prev) => ({ ...prev, genre: selectedGenres.join(', ') }));
    }, [selectedGenres]);

    const canSave = useMemo(() => {
        return Object.keys(validateForm(form)).length === 0;
    }, [form]);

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
                setToast(`Можна вибрати максимум ${MAX_GENRES} жанри`);
                return;
            }
            nextGenres = [...selectedGenres, genre];
        }

        setSelectedGenres(nextGenres);

        const nextForm = { ...form, genre: nextGenres.join(', ') };
        setErrors(validateForm(nextForm));
    };

    const goBack = () => {
        router.push(backParams ? `/series?${backParams}` : '/series');
    };

    const handleSave = async () => {
        const payload = { ...form, genre: selectedGenres.join(', ') };
        const validationErrors = validateForm(payload);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) return;

        try {
            setSaving(true);

            const created = await createSeries({
                title: payload.title.trim(),
                genre: payload.genre.trim(),
                year: Number(payload.year),
                seasons: Number(payload.seasons),
                rating: Number(payload.rating),
                finished: payload.finished,
                studioId: Number(payload.studioId),
            });

            const params = new URLSearchParams(searchParams.toString());
            params.set('created', '1');

            router.push(`/series/${created.id}?${params.toString()}`);
        } catch (err) {
            console.error(err);
            setToast('Не вдалося створити серіал');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="page-container">
            {toast && (
                <div className="toast-wrap">
                    <div className="toast toast-error">{toast}</div>
                </div>
            )}

            <button className="btn btn-ghost" onClick={goBack} style={{ marginBottom: 12 }}>
                ← Назад
            </button>

            <h1 className="page-title">Створити серіал</h1>

            <div className="card form-card">
                <div className="grid-1">
                    <label className="label">
                        Назва
                        <input
                            className="input"
                            placeholder="Наприклад: Wednesday"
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
                        <button
                            className="btn btn-primary"
                            onClick={handleSave}
                            disabled={saving || !canSave}
                        >
                            {saving ? 'Створення...' : 'Створити'}
                        </button>

                        <button className="btn btn-secondary" onClick={goBack}>
                            Скасувати
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}