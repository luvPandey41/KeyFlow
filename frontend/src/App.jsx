
import { useState, useEffect, useRef } from 'react';
import './App.css';

import AudioPlayer from './components/AudioPlayer';
import TypingDisplay from './components/TypingDisplay';
import TypingInput from './components/TypingInput';
import TypingStats from './components/TypingStats';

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

  const characterCount = playedWords.reduce((total, word) => total + word.text.length, 0);

  const elapsedTime = playedWords[playedWords.length - 1].end - playedWords[0].start;

  if (elapsedTime <= 0) return 0;

  return Math.round((characterCount / 5) * (60 / elapsedTime)); //apparently 5 is the assumed length of words in typical wpm calculations
}

function App() {
    const [songData, setSongData] = useState(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [typedText, setTypedText] = useState([]);
    const [hardMode, setHardMode] = useState(false);

    // WPM state
    const [typingTime, setTypingTime] = useState(0);
    const [intervalStart, setIntervalStart] = useState(null);
    const [timerUpdate, setTimerUpdate] = useState(0); //mainly used to rerender app

    const audioPlayerRef = useRef(null);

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
    const audioSentenceIndex = sentences.reduce(
        (latest, sentence, index) => {
            const sentenceStartTime = sentence[0].start;
            return currentTime >= sentenceStartTime ? index : latest;
        },
        0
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

    const currentTypedWordIndex = typedWordIndex === -1 ? words.length - 1 : typedWordIndex;

    const typedSentenceIndex = words[currentTypedWordIndex]?.sentence_id ?? 0;

    // Determine which sentence to display.
    const currentSentenceIndex = Math.min(audioSentenceIndex, typedSentenceIndex);

    const currentSentence = sentences[currentSentenceIndex] || [];
    const sentenceStart = sentenceStartIndices[currentSentenceIndex] ?? 0;

    // Hard mode error detection.
    let errorWordIndex = -1;

    if (hardMode) {
        for (let i = 0; i < typedText.length; i++) {
            if (typedText[i].status === 'incorrect') {
                errorWordIndex = getWordIndexFromCharIndex(words, i);
                break;
            }
        }
    }

    // Determine whether the user can make typing progress.
    const currentSentenceText = currentSentence.map(word => word.text).join(' ');

    const typedSentenceLength = typedText.length - sentenceStart;

    const typingAllowed = typedSentenceLength < currentSentenceText.length;

    // WPM: Start and stop active typing intervals.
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

    // Refresh WPM every 200 milliseconds while timing.
    useEffect(() => {
        if (intervalStart === null) return;

        const timer = setInterval(() => {setTimerUpdate(prev => prev + 1)}, 200);

        return () => clearInterval(timer);
    }, [intervalStart]);

    const currentTypingTime = typingTime + (intervalStart !== null ? Date.now() - intervalStart : 0);

    const correctCharacters = typedText.filter(char => char.status === 'correct').length;

    const wpm = currentTypingTime > 0 ? Math.round((correctCharacters / 5) * (60000 / currentTypingTime)) : 0;

    const songwpm = calculateSongWPM(words, currentTime);

    function resetGame() {
        setTypedText([]);
        setCurrentTime(0);

        setTypingTime(0);
        setIntervalStart(null);
        setTimerUpdate(0);

        audioPlayerRef.current?.resetAudio();
    }

    return (
        <div className="container">
            <h1>KeyFlow</h1>

            {songData ? (
                <div className="game-area">

                    <AudioPlayer ref={audioPlayerRef} audioFile={`/songs/${songData.audio_file}`} words={words} typedText={typedText} onTimeUpdate={setCurrentTime} errorWordIndex={errorWordIndex}/>

                    <TypingDisplay words={currentSentence} activeWordId={activeWord?.id} expectedText={expectedText} typedText={typedText} startIndex={sentenceStart}/>

                    <TypingInput expectedText={expectedText} typedText={typedText} setTypedText={setTypedText}/>

                    <TypingStats
                        typedText={typedText}
                        wpm={wpm}
                        songwpm={songwpm}
                    />


                    <div className="controls-bar">
                        <button type="button" className="reset-btn" onClick={resetGame}> Reset </button>

                        <button type="button" role="switch" aria-checked={hardMode} className={`hard-mode-switch ${hardMode ? 'is-on' : ''}`} onClick={() => setHardMode(prev => !prev)}>
                            <span className="switch-label">Hard Mode</span>
                            <span className="switch-track" aria-hidden="true">
                                <span className="switch-thumb" />
                            </span>
                        </button>
                    </div>
                </div>
            ) : (
                <p>Loading song...</p>
            )}
        </div>
    );
}

export default App;