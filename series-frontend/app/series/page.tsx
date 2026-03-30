'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { deleteSeries, getSeriesList } from '@/lib/series-api';
import { Series } from '@/lib/types';

const PAGE_SIZE = 10;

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

type ToastState =
    | { type: 'success'; text: string }
    | { type: 'error'; text: string }
    | null;

export default function SeriesPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const initialPage = Number(searchParams.get('page') || '1');
    const initialQuery = searchParams.get('query') || '';
    const initialGenre = searchParams.get('genre') || '';
    const initialYear = searchParams.get('year') || '';

    const [items, setItems] = useState<Series[]>([]);
    const [page, setPage] = useState(Number.isNaN(initialPage) ? 1 : initialPage);

    const [queryInput, setQueryInput] = useState(initialQuery);
    const [genreInput, setGenreInput] = useState(initialGenre);
    const [yearInput, setYearInput] = useState(initialYear);

    const [query, setQuery] = useState(initialQuery);
    const [genre, setGenre] = useState(initialGenre);
    const [year, setYear] = useState(initialYear);

    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [deleteError, setDeleteError] = useState('');
    const [deleteCandidate, setDeleteCandidate] = useState<Series | null>(null);
    const [toast, setToast] = useState<ToastState>(null);
    const [totalPages, setTotalPages] = useState(1);
    const [genreOpen, setGenreOpen] = useState(false);

    const genreWrapRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (!genreWrapRef.current) return;
            if (!genreWrapRef.current.contains(event.target as Node)) {
                setGenreOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const params = new URLSearchParams();
        params.set('page', String(page));

        if (query.trim()) params.set('query', query.trim());
        if (genre.trim()) params.set('genre', genre.trim());
        if (year.trim()) params.set('year', year.trim());

        router.replace(`/series?${params.toString()}`);
    }, [page, query, genre, year, router]);

    useEffect(() => {
        setLoading(true);

        getSeriesList({
            page,
            size: PAGE_SIZE,
            query: query.trim() || undefined,
            genre: genre.trim() || undefined,
            year: year.trim() ? Number(year) : undefined,
            sortBy: 'id',
            direction: 'ASC',
        })
            .then((res) => {
                setItems(res.list);
                setTotalPages(res.totalPages || 1);
            })
            .catch((err) => {
                console.error('Failed to load series list', err);
                setItems([]);
                setTotalPages(1);
                setToast({ type: 'error', text: 'Не вдалося завантажити список серіалів' });
            })
            .finally(() => setLoading(false));
    }, [page, query, genre, year]);

    useEffect(() => {
        if (!toast) return;
        const timer = setTimeout(() => setToast(null), 2600);
        return () => clearTimeout(timer);
    }, [toast]);

    const handleSearch = () => {
        setPage(1);
        setQuery(queryInput);
        setGenre(genreInput);
        setYear(yearInput);
        setGenreOpen(false);
    };

    const handleReset = () => {
        setQueryInput('');
        setGenreInput('');
        setYearInput('');
        setQuery('');
        setGenre('');
        setYear('');
        setPage(1);
        setGenreOpen(false);
    };

    const openDeleteDialog = (item: Series) => {
        setDeleteError('');
        setDeleteCandidate(item);
    };

    const closeDeleteDialog = () => {
        if (deletingId) return;
        setDeleteCandidate(null);
        setDeleteError('');
    };

    const confirmDelete = async () => {
        if (!deleteCandidate) return;

        try {
            setDeletingId(deleteCandidate.id);
            await deleteSeries(deleteCandidate.id);

            setToast({
                type: 'success',
                text: `Серіал "${deleteCandidate.title}" успішно видалено`,
            });

            const shouldGoPrevPage = items.length === 1 && page > 1;
            setDeleteCandidate(null);
            setDeleteError('');

            if (shouldGoPrevPage) {
                setPage((prev) => prev - 1);
            } else {
                const refreshed = await getSeriesList({
                    page,
                    size: PAGE_SIZE,
                    query: query.trim() || undefined,
                    genre: genre.trim() || undefined,
                    year: year.trim() ? Number(year) : undefined,
                    sortBy: 'id',
                    direction: 'ASC',
                });
                setItems(refreshed.list);
                setTotalPages(refreshed.totalPages || 1);
            }
        } catch (err) {
            console.error('Failed to delete series', err);
            setDeleteError('Не вдалося видалити серіал. Спробуй ще раз.');
        } finally {
            setDeletingId(null);
        }
    };

    const openDetails = (id: number) => {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (query.trim()) params.set('query', query.trim());
        if (genre.trim()) params.set('genre', genre.trim());
        if (year.trim()) params.set('year', year.trim());

        router.push(`/series/${id}?${params.toString()}`);
    };

    const openCreate = () => {
        const params = new URLSearchParams();
        params.set('page', String(page));
        if (query.trim()) params.set('query', query.trim());
        if (genre.trim()) params.set('genre', genre.trim());
        if (year.trim()) params.set('year', year.trim());

        router.push(`/series/new?${params.toString()}`);
    };

    const selectedGenreLabel = useMemo(() => {
        return genreInput || '';
    }, [genreInput]);

    return (
        <div className="page-container">
            {toast && (
                <div className="toast-wrap">
                    <div className={`toast ${toast.type === 'success' ? 'toast-success' : 'toast-error'}`}>
                        {toast.text}
                    </div>
                </div>
            )}

            {deleteCandidate && (
                <div className="modal-backdrop">
                    <div className="modal">
                        <h3 style={{ marginTop: 0 }}>Підтвердження видалення</h3>
                        <p>
                            Точно видалити серіал <b>{deleteCandidate.title}</b>?
                        </p>
                        {deleteError && <div className="error-text">{deleteError}</div>}

                        <div className="modal-actions">
                            <button className="btn btn-ghost" onClick={closeDeleteDialog}>
                                Скасувати
                            </button>
                            <button
                                className="btn btn-danger"
                                onClick={confirmDelete}
                                disabled={deletingId === deleteCandidate.id}
                            >
                                {deletingId === deleteCandidate.id ? 'Видалення...' : 'Видалити'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="page-header">
                <h1 className="page-title">Список серіалів</h1>

                <div className="top-actions">
                    <button onClick={openCreate} className="btn btn-primary">
                        + Створити серіал
                    </button>
                </div>
            </div>

            <div className="filters">
                <input
                    className="input"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="Пошук за назвою або жанром"
                />

                <div className="genre-filter-wrap" ref={genreWrapRef}>
                    <input
                        className="input genre-filter-input"
                        value={selectedGenreLabel}
                        readOnly
                        placeholder="Окремий фільтр за жанром"
                        onClick={() => setGenreOpen((prev) => !prev)}
                    />

                    {genreOpen && (
                        <div className="genre-popover">
                            <div className="genre-popover-title">Оберіть 1 жанр для фільтра</div>

                            <div className="genre-picker">
                                {GENRES.map((item) => (
                                    <button
                                        key={item}
                                        type="button"
                                        className={`genre-chip small ${genreInput === item ? 'active' : ''}`}
                                        onClick={() => setGenreInput(genreInput === item ? '' : item)}
                                    >
                                        {item}
                                    </button>
                                ))}
                            </div>

                            <div className="genre-filter-actions">
                                <button className="btn btn-primary" type="button" onClick={() => setGenreOpen(false)}>
                                    Готово
                                </button>
                                <button
                                    className="btn btn-ghost"
                                    type="button"
                                    onClick={() => {
                                        setGenreInput('');
                                        setGenreOpen(false);
                                    }}
                                >
                                    Очистити
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                <input
                    className="input"
                    type="number"
                    value={yearInput}
                    onChange={(e) => setYearInput(e.target.value)}
                    placeholder="Фільтр за роком"
                />

                <button className="btn btn-primary" onClick={handleSearch}>
                    Пошук
                </button>

                <button className="btn btn-ghost" onClick={handleReset}>
                    Скинути
                </button>
            </div>

            {loading ? (
                <p>Завантаження...</p>
            ) : items.length === 0 ? (
                <div className="card list-card">
                    <p style={{ margin: 0 }}>Нічого не знайдено.</p>
                </div>
            ) : (
                <>
                    <div className="series-list">
                        {items.map((item) => (
                            <div
                                key={item.id}
                                className="card list-card"
                                onClick={() => openDetails(item.id)}
                                style={{ cursor: 'pointer' }}
                            >
                                <div className="series-row">
                                    <div>
                                        <h3 className="series-title">{item.title}</h3>

                                        <div className="series-meta">
                                            <span><b>Жанр:</b> {item.genre}</span>
                                            <span><b>Рік:</b> {item.year}</span>
                                            <span><b>Сезонів:</b> {item.seasons}</span>
                                            <span><b>Рейтинг:</b> {item.rating}</span>
                                            <span><b>Завершений:</b> {item.finished ? 'Так' : 'Ні'}</span>
                                            <span><b>Студія:</b> {item.studio?.name ?? '—'}</span>
                                        </div>
                                    </div>

                                    <div className="series-actions">
                                        <Link
                                            href={`/series/${item.id}?page=${page}${query ? `&query=${encodeURIComponent(query)}` : ''}${genre ? `&genre=${encodeURIComponent(genre)}` : ''}${year ? `&year=${encodeURIComponent(year)}` : ''}`}
                                            className="btn btn-ghost"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            Деталі
                                        </Link>

                                        <button
                                            className="btn btn-danger"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                openDeleteDialog(item);
                                            }}
                                        >
                                            🗑 Видалити
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="pagination">
                        <button
                            className="btn btn-ghost"
                            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                            disabled={page === 1}
                        >
                            ← Назад
                        </button>

                        <div className="badge">
                            Сторінка {page} з {totalPages}
                        </div>

                        <button
                            className="btn btn-ghost"
                            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={page >= totalPages}
                        >
                            Вперед →
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}