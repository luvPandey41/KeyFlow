
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Home.css';
import { ACTIVE_SONG_ID } from '../config';

function Home() {
    const navigate = useNavigate();

    const [songs, setSongs] = useState([]);
    const [selectedSongId, setSelectedSongId] = useState(ACTIVE_SONG_ID);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadSongs() {
            try {
                const response = await fetch('/api/songs');

                if (!response.ok) {
                    throw new Error('Failed to load songs.');
                }

                const data = await response.json();
                const songList = data.songs || [];

                setSongs(songList);

                // Keep the configured song selected if it exists.
                // Otherwise, select the first available song.
                if (songList.length > 0) {
                    const activeSongExists = songList.some(
                        song => song.song_id === ACTIVE_SONG_ID
                    );

                    if (!activeSongExists) {
                        setSelectedSongId(songList[0].song_id);
                    }
                }

            } catch (error) {
                console.error('Error loading songs:', error);
            } finally {
                setLoading(false);
            }
        }

        loadSongs();
    }, []);

    function handleStartPlay(event) {
        event.preventDefault();

        if (!selectedSongId) return;

        navigate('/play', {
            state: { songId: selectedSongId }
        });
    }

    return (
        <div className="container home-container">
            <h1>KeyFlow</h1>

            <p className="home-subtitle">
                Type along to music in real time.
            </p>

            <form className="home-launch" onSubmit={handleStartPlay}>
                <label htmlFor="home-song-select" className="sr-only">
                    Select a song
                </label>

                <select
                    id="home-song-select"
                    className="song-select"
                    value={selectedSongId}
                    onChange={(event) => setSelectedSongId(event.target.value)}
                    disabled={loading || songs.length === 0}
                >
                    {loading ? (
                        <option value="">
                            Loading songs...
                        </option>
                    ) : songs.length > 0 ? (
                        songs.map((song) => (
                            <option
                                key={song.song_id}
                                value={song.song_id}
                            >
                                {song.title} - {song.artist}
                            </option>
                        ))
                    ) : (
                        <option value="">
                            No songs available
                        </option>
                    )}
                </select>

                <button
                    type="submit"
                    className="reset-btn"
                    disabled={loading || songs.length === 0}
                >
                    Play
                </button>
            </form>

            <div className="home-links">
                <Link to="/upload" className="nav-link-btn">
                    Upload a Song
                </Link>
            </div>
        </div>
    );
}

export default Home;