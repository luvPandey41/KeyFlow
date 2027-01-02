import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import './Play.css';

import AudioPlayer from '../components/AudioPlayer';
import TypingDisplay from '../components/TypingDisplay';
import TypingInput from '../components/TypingInput';
import TypingStats from '../components/TypingStats';

import { ACTIVE_SONG_ID } from '../config';

function getWordIndexFromCharIndex(words, charIndex) {
    let currentIndex = 0;

    for (let i = 0; i < words.length; i++) {
        const wordEnd = currentIndex + words[i].text.length;

        if (charIndex < wordEnd) {
            return i;
        }

        currentIndex = wordEnd + 1;
    }

    return -1;
}

function calculateSongWPM(words, currentTime) {
    const playedWords = words.filter(word => word.end <= currentTime);

    if (playedWords.length === 0) return 0;

    const characterCount = playedWords.reduce(
        (total, word) => total + word.text.length,
        0
    );

    const elapsedTime =
        playedWords[playedWords.length - 1].end -
        playedWords[0].start;

    if (elapsedTime <= 0) return 0;

    return Math.round((characterCount / 5) * (60 / elapsedTime));
}

function createDisplayGroups(words, minimumWords = 3) {
    const sentenceGroups = [];

    for (const word of words) {
        let group = sentenceGroups.find(
            g => g[0].sentence_id === word.sentence_id
        );

        if (!group) {
            group = [];
            sentenceGroups.push(group);
        }

        group.push(word);
    }

    const displayGroups = [];
    let pendingWords = [];

    for (const sentence of sentenceGroups) {
        pendingWords.push(...sentence);

        if (pendingWords.length >= minimumWords) {
            displayGroups.push(pendingWords);
            pendingWords = [];
        }
    }

    if (pendingWords.length > 0) {
        if (displayGroups.length > 0) {
            displayGroups[displayGroups.length - 1].push(...pendingWords);
        } else {
            displayGroups.push(pendingWords);
        }
    }

    return displayGroups;
}

function Play() {
    const location = useLocation();
    const initialSongId = location.state?.songId || ACTIVE_SONG_ID;

    const [selectedSongId, setSelectedSongId] = useState(initialSongId);
    const [songs, setSongs] = useState([]);

    const [songData, setSongData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState(null);

    const [currentTime, setCurrentTime] = useState(0);
    const [typedText, setTypedText] = useState([]);
    const [hardMode, setHardMode] = useState(false);

    // WPM state
    const [typingTime, setTypingTime] = useState(0);
    const [intervalStart, setIntervalStart] = useState(null);
    const [timerUpdate, setTimerUpdate] = useState(0);

    const audioPlayerRef = useRef(null);

    useEffect(() => {
        if (location.state?.songId) {
            setSelectedSongId(location.state.songId);
        }
    }, [location.state?.songId]);

    useEffect(() => {
        async function loadSongsList() {
            try {
                const response = await fetch('/api/songs');
                if (!response.ok) return;
                const data = await response.json();
                const list = Array.isArray(data) ? data : data.songs || [];
                setSongs(list);
            } catch (err) {
                console.error('Error loading song list:', err);
            }
        }

        loadSongsList();
    }, []);

    useEffect(() => {
        async function loadSong() {
            try {
                setLoading(true);
                setLoadError(null);
                setSongData(null);

                const response = await fetch(`/api/songs/${selectedSongId}`);

                if (!response.ok) {
                    throw new Error(`Failed to load song (${response.status})`);
                }

                const data = await response.json();

                setSongData(data);

                // Reset game state when loading a new song.
                setCurrentTime(0);
                setTypedText([]);
                setTypingTime(0);
                setIntervalStart(null);
                setTimerUpdate(0);
                setHardMode(false);
            } catch (error) {
                console.error('Error loading song:', error);
                setLoadError(error.message);
            } finally {
                setLoading(false);
            }
        }

        loadSong();
    }, [selectedSongId]);

    const words = songData?.words || [];
    const expectedText = words.map(word => word.text).join(' ');
    const displayGroups = createDisplayGroups(words);

    const activeWord = words.find(
        word => currentTime >= word.start && currentTime < word.end
    );

    let typedCharacterCount = 0;

    const typedWordIndex = words.findIndex((word, index) => {
        typedCharacterCount += word.text.length;

        if (index < words.length - 1) {
            typedCharacterCount++;
        }

        return typedText.length < typedCharacterCount;
    });

    const currentTypedWordIndex =
        typedWordIndex === -1 ? words.length - 1 : typedWordIndex;

    const audioDisplayGroupIndex = displayGroups.reduce(
        (latest, group, index) => {
            return currentTime >= group[0].start ? index : latest;
        },
        0
    );

    const typedDisplayGroupIndex = displayGroups.findIndex(
        group => group.some(word => word.id === words[currentTypedWordIndex]?.id)
    );

    const currentDisplayGroupIndex = Math.min(
        audioDisplayGroupIndex,
        typedDisplayGroupIndex === -1 ? 0 : typedDisplayGroupIndex
    );

    const currentSentence = displayGroups[currentDisplayGroupIndex] || [];

    const firstWordArrayIndex = currentSentence[0]
        ? words.findIndex(w => w.id === currentSentence[0].id)
        : 0;

    const sentenceStart = words
        .slice(0, Math.max(0, firstWordArrayIndex))
        .reduce((total, word) => total + word.text.length + 1, 0);

    let errorWordIndex = -1;

    if (hardMode) {
        for (let i = 0; i < typedText.length; i++) {
            if (typedText[i].status === 'incorrect') {
                errorWordIndex = getWordIndexFromCharIndex(words, i);
                break;
            }
        }
    }

    const currentSentenceText = currentSentence.map(word => word.text).join(' ');
    const typedSentenceLength = typedText.length - sentenceStart;
    const typingAllowed = typedSentenceLength < currentSentenceText.length;

    useEffect(() => {
        if (typedText.length === 0) return;

        if (typingAllowed && intervalStart === null) {
            setIntervalStart(Date.now());
        }

        if (!typingAllowed && intervalStart !== null) {
            setTypingTime(prev => prev + (Date.now() - intervalStart));
            setIntervalStart(null);
        }
    }, [typingAllowed, typedText.length, intervalStart]);

    useEffect(() => {
        if (intervalStart === null) return;

        const timer = setInterval(() => {
            setTimerUpdate(prev => prev + 1);
        }, 200);

        return () => clearInterval(timer);
    }, [intervalStart]);

    const currentTypingTime =
        typingTime + (intervalStart !== null ? Date.now() - intervalStart : 0);

    const correctCharacters = typedText.filter(
        char => char.status === 'correct'
    ).length;

    const wpm = currentTypingTime > 0
        ? Math.round((correctCharacters / 5) * (60000 / currentTypingTime))
        : 0;

    const songwpm = calculateSongWPM(words, currentTime);

    function resetGame() {
        setTypedText([]);
        setCurrentTime(0);

        setTypingTime(0);
        setIntervalStart(null);
        setTimerUpdate(0);

        audioPlayerRef.current?.resetAudio();
    }

    if (loading) {
        return (
            <div className="container">
                <h1>KeyFlow</h1>
                <p>Loading song...</p>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="container">
                <h1>KeyFlow</h1>
                <p>Unable to load song: {loadError}</p>
            </div>
        );
    }

    if (!songData) {
        return (
            <div className="container">
                <h1>KeyFlow</h1>
                <p>Song not found.</p>
            </div>
        );
    }

    return (
        <div className="container play-container">
            <h1>KeyFlow</h1>
            <div className="game-area">
                <div className="song-badge">
                    <span className="song-badge-title">{songData.title}</span>
                    {songData.artist && (
                        <>
                            <span className="song-badge-dot" aria-hidden="true">•</span>
                            <span className="song-badge-artist">{songData.artist}</span>
                        </>
                    )}
                </div>
    
                <AudioPlayer
                    ref={audioPlayerRef}
                    audioFile={songData.audio_url}
                    words={words}
                    typedText={typedText}
                    onTimeUpdate={setCurrentTime}
                    errorWordIndex={errorWordIndex}
                />
    
                <TypingDisplay
                    words={currentSentence}
                    activeWordId={activeWord?.id}
                    expectedText={expectedText}
                    typedText={typedText}
                    startIndex={sentenceStart}
                />
    
                <TypingInput
                    expectedText={expectedText}
                    typedText={typedText}
                    setTypedText={setTypedText}
                />
    
                <div className="stats-compact">
                <div className="wpm-pill">
                    <div className="wpm-segment">
                        <span className="wpm-number">{wpm}</span>
                        <span className="wpm-tag">WPM</span>
                    </div>

                    <span className="wpm-divider" aria-hidden="true" />

                    <div className="wpm-segment">
                        <span className="wpm-number">{songwpm}</span>
                        <span className="wpm-tag">Song WPM</span>
                    </div>
                </div>
                </div>
    
                <div className="controls-bar">
                    <label className="sr-only" htmlFor="play-song-select">
                        Choose Song
                    </label>
                    <select
                        id="play-song-select"
                        className="song-select"
                        value={selectedSongId}
                        onChange={(event) => setSelectedSongId(event.target.value)}
                    >
                        {songs.length > 0 ? (
                            songs.map((song) => {
                                const id = song.id ?? song.song_id;
                                const label = song.artist ? `${song.title} - ${song.artist}` : song.title || id;
                                return (
                                    <option key={id} value={id}>
                                        {label}
                                    </option>
                                );
                            })
                        ) : (
                            <option value={selectedSongId}>
                                {songData?.title ? `${songData.title}${songData.artist ? ` - ${songData.artist}` : ''}` : selectedSongId}
                            </option>
                        )}
                    </select>
    
                    <button
                        type="button"
                        className="reset-btn"
                        onClick={resetGame}
                    >
                        Reset
                    </button>
    
                    <button
                        type="button"
                        role="switch"
                        aria-checked={hardMode}
                        className={`hard-mode-switch ${hardMode ? 'is-on' : ''}`}
                        onClick={() => setHardMode(prev => !prev)}
                    >
                        <span className="switch-label">
                            Hard Mode
                        </span>
    
                        <span className="switch-track" aria-hidden="true">
                            <span className="switch-thumb" />
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Play;