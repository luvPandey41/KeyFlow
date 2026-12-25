
import { useState, useEffect } from 'react';
import './App.css';

import AudioPlayer from './components/AudioPlayer';
import TypingInput from './components/TypingInput';
import TypingDisplay from './components/TypingDisplay';

function App() {
    // Stores the song information loaded from JSON
    const [songData, setSongData] = useState(null);

    // Stores the current audio playback time
    const [currentTime, setCurrentTime] = useState(0);

    // Stores everything the user has typed
    const [typedText, setTypedText] = useState('');

    // Load song data when the component first renders
    useEffect(() => {
        async function loadSong() {
            const response = await fetch('/songs/perfect.json');
            const data = await response.json();
            setSongData(data);
        }

        loadSong();
    }, []);

    // Construct the complete expected lyrics
    const expectedText = songData ? songData.words.map(word => word.text).join(' ')  : '';

    // Find the word currently being played
    const activeWord = songData?.words.find(
        word => currentTime >= word.start && currentTime < word.end
    );

    // Called whenever the user types a space
    function handleWordComplete() {
        console.log('Word boundary reached!');
    }

    return (
        <div className="container">
            <h1>AI Typing Game</h1>

            {songData ? (
                <div>
                    <AudioPlayer audioFile = {`/songs/${songData.audio_file}`} onTimeUpdate = {setCurrentTime}
                    />

                    {/* Lyrics highlighted according to audio playback */}
                    <div className="lyrics">
                        {songData.words.map(word => (
                            <span key={word.id} className={ activeWord?.id === word.id ? 'active-word' : ''}> {word.text}{' '} </span>
                        ))}
                    </div>

                    {/* Character-by-character typing display */}
                    <TypingDisplay expectedText={expectedText} typedText={typedText} />

                    {/* Captures and scores the user's typing */}
                    <TypingInput expectedText={expectedText} typedText={typedText} setTypedText={setTypedText} onWordComplete={handleWordComplete} />
                </div>
            ) : (
                <p>Loading song...</p>
            )}
        </div>
    );
}

export default App;
