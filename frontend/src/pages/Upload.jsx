import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Upload.css';

function Upload() {
    const navigate = useNavigate();

    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    async function handleSubmit(event) {
        event.preventDefault();

        if (!file) {
            setError('Please select an audio file.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('file', file);

            const params = new URLSearchParams({
                title: title,
                artist: artist
            });

            const response = await fetch(
                `/api/songs/upload?${params.toString()}`,
                {
                    method: 'POST',
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || 'Something went wrong while uploading.'
                );
            }

            navigate('/play', {
                state: {
                    songId: data.song_id
                }
            });
        } catch (err) {
            console.error('Upload error:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container upload-container">
            <h1>Upload a Song</h1>

            <form className="upload-form" onSubmit={handleSubmit}>
                <div className="upload-field">
                    <label htmlFor="song-title">Song Title</label>
                    <input
                        id="song-title"
                        type="text"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        placeholder="Enter song title"
                        required
                    />
                </div>

                <div className="upload-field">
                    <label htmlFor="song-artist">Artist</label>
                    <input
                        id="song-artist"
                        type="text"
                        value={artist}
                        onChange={(event) => setArtist(event.target.value)}
                        placeholder="Enter artist name"
                        required
                    />
                </div>

                <div className="upload-field">
                    <label htmlFor="song-file">Audio File</label>
                    <input
                        id="song-file"
                        type="file"
                        accept=".mp3,.wav,.m4a,.flac,.ogg,audio/*"
                        onChange={(event) => setFile(event.target.files?.[0] || null)}
                        required
                    />
                </div>

                {file && (
                    <p className="upload-meta">Selected file: {file.name}</p>
                )}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                <button type="submit" className="reset-btn" disabled={loading}>
                    {loading ? 'Processing song...' : 'Upload Song'}
                </button>
            </form>

            {loading && (
                <p className="upload-meta">
                    Your song is being transcribed and processed. This may take a few minutes.
                </p>
            )}
        </div>
    );
}

export default Upload;