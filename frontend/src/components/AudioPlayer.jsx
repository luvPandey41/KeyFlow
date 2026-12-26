import { useRef, useState, useEffect } from 'react';

function AudioPlayer({ audioFile, words, typedText, onTimeUpdate }) {
    const audioRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);

    const typedWordIndex = getTypedWordIndex(words, typedText.length);

    const audioWordIndex = words.findIndex(word => currentTime < word.end);

    useEffect(() => {
        const audio = audioRef.current;

        if (!audio) return;

        // Start playing when the user begins typing
        if (typedText.length > 0) {
            setHasStarted(true);
        }

        if (!hasStarted) return;

        // Pause if audio is ahead of typing
        if (audioWordIndex > typedWordIndex) {
            audio.pause();
        } else {
            audio.play().catch(error => console.log(error));
        }
    }, [typedText.length, currentTime, typedWordIndex, audioWordIndex, hasStarted]);

    function handleTimeUpdate(event) {
        const time = event.currentTarget.currentTime;

        setCurrentTime(time);
        onTimeUpdate(time);
    }

    return (
        <div className="audio-bar">
            <audio ref={audioRef} src={audioFile} onTimeUpdate={handleTimeUpdate}/>
        </div>
    );
}

function getTypedWordIndex(words, typedLength) {
    let characterCount = 0;

    for (let i = 0; i < words.length; i++) {
        characterCount += words[i].text.length;

        if (typedLength <= characterCount) {
            return i;
        }

        characterCount++;
    }

    return words.length - 1;
}

export default AudioPlayer;