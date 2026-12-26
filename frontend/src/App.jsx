import { useState, useEffect } from 'react';
import './App.css';

import AudioPlayer from './components/AudioPlayer';
import TypingDisplay from './components/TypingDisplay';
import TypingInput from './components/TypingInput';

function App() {
    // Stores the song information loaded from JSON
    const [songData, setSongData] = useState(null);

    // Stores the current audio playback time
    const [currentTime, setCurrentTime] = useState(0);

    // Stores everything the user has typed
    const [typedText, setTypedText] = useState([]);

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
    const words = songData ? songData.words : [];
    const expectedText = words.map(word => word.text).join(' ');

    // Find the word currently being played
    const activeWord = words.find(word => currentTime >= word.start && currentTime < word.end);

    // Called whenever the user types a space
    function handleWordComplete() {console.log('Word boundary reached!');}

    const sentences = [];

    words.forEach(word => {
        const id = word.sentence_id;

        if (!sentences[id]) {
            sentences[id] = [];
        }

        sentences[id].push(word);
    });

    const sentenceStartIndices = [];
    let characterCount = 0;

    sentences.forEach((sentence, index) => {
        sentenceStartIndices.push(characterCount);

        characterCount += sentence
            .map(word => word.text)
            .join(' ').length;

        if (index < sentences.length - 1) {
            characterCount++; // Space between sentences
        }
    });

    const currentSentenceIndex = sentenceStartIndices.reduce(
        (current, start, index) =>
            typedText.length >= start ? index : current,
        0
    );

    const currentSentence = sentences[currentSentenceIndex] || [];
    const sentenceStart = sentenceStartIndices[currentSentenceIndex] ?? 0;

    function resetGame() {
      setTypedText([]);
      setCurrentTime(0);
    }

    return (
        <div className="container">
            <h1>KeyFlow</h1>

            {songData ? (
                <div className="game-area">
                    <AudioPlayer audioFile={`/songs/${songData.audio_file}`} words={words} typedText={typedText} onTimeUpdate={setCurrentTime}/>

                    <TypingDisplay words = {currentSentence} activeWordId = {activeWord?.id} expectedText = {expectedText} typedText = {typedText} startIndex ={sentenceStart}/>
                    
                    <TypingInput expectedText = {expectedText} typedText={typedText} setTypedText={setTypedText} onWordComplete={handleWordComplete}/>

                    <button onClick = {resetGame}>Reset</button>
                
                </div>
            ) : (
                <p>Loading song...</p>
            )}
        </div>
    );
}


export default App;