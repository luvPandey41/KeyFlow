// Next: Make reset button function properly, add a hard mode switch that requires perfect accuracy, 
// potentially make it so that the next sentence displays at a different time so stop isn't difficult to avoid on new sentence, 
// and change sentence ids in perfect.json

import { useState, useEffect } from 'react';
import './App.css';

import AudioPlayer from './components/AudioPlayer';
import TypingDisplay from './components/TypingDisplay';
import TypingInput from './components/TypingInput';

function App() {
    const [songData, setSongData] = useState(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [typedText, setTypedText] = useState([]);

    useEffect(() => {
        async function loadSong() {
            const response = await fetch('/songs/perfect.json');
            const data = await response.json();
            setSongData(data);
        }

        loadSong();
    }, []);

    const words = songData ? songData.words : [];
    const expectedText = words.map(word => word.text).join(' ');

    const activeWord = words.find(
        word => currentTime >= word.start && currentTime < word.end
    );

    function handleWordComplete() {
        console.log('Word boundary reached!');
    }

    // Group words into sentences.
    const sentences = [];

    words.forEach(word => {
        const id = word.sentence_id;

        if (!sentences[id]) {
            sentences[id] = [];
        }

        sentences[id].push(word);
    });

    // Calculate the global character index where each sentence begins.
    const sentenceStartIndices = [];
    let characterCount = 0;

    sentences.forEach((sentence, index) => {
        sentenceStartIndices.push(characterCount);

        characterCount += sentence.map(word => word.text).join(' ').length;

        if (index < sentences.length - 1) {
            characterCount++;
        }
    });

    // Determine the latest sentence reached by the audio.
    // Start at 0 so the first sentence is visible during the intro.
    const audioSentenceIndex = sentences.reduce(
        (latest, sentence, index) => {
            const sentenceStartTime = sentence[0].start;
            return currentTime >= sentenceStartTime ? index : latest;
        }, 0
    );

    // Determine which word the user is currently typing.
    let typedCharacterCount = 0;

    const typedWordIndex = words.findIndex((word, index) => {
        typedCharacterCount += word.text.length;

        const hasFollowingSpace = index < words.length - 1;

        if (hasFollowingSpace) {
            typedCharacterCount++;
        }

        return typedText.length < typedCharacterCount;
    });

    // Handle the case where the entire song has been typed.
    const currentTypedWordIndex = typedWordIndex === -1 ? words.length - 1 : typedWordIndex;

    const typedSentenceIndex = words[currentTypedWordIndex]?.sentence_id ?? 0;

    // Both audio and typing must reach a sentence before it is displayed.
    const currentSentenceIndex = Math.min(audioSentenceIndex, typedSentenceIndex);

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

                    <TypingDisplay words={currentSentence} activeWordId={activeWord?.id} expectedText={expectedText} typedText={typedText} startIndex={sentenceStart} />

                    <TypingInput expectedText={expectedText} typedText={typedText} setTypedText={setTypedText} onWordComplete={handleWordComplete}/>

                    <button onClick={resetGame}>Reset</button>
                </div>
            ) : (
                <p>Loading song...</p>
            )}
        </div>
    );
}

export default App;

