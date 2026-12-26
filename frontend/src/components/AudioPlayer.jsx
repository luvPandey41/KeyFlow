
import {useRef, useState, useEffect, forwardRef, useImperativeHandle} from 'react';

const AudioPlayer = forwardRef(function AudioPlayer({ audioFile, words, typedText, onTimeUpdate, errorWordIndex}, ref) {
    const audioRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [hasStarted, setHasStarted] = useState(false);

    const typedWordIndex = getTypedWordIndex(words, typedText.length);
    const audioWordIndex = words.findIndex(word => currentTime < word.end);

    useImperativeHandle(ref, () => ({
        resetAudio() {
            const audio = audioRef.current;

            if (!audio) return;

            audio.pause();
            audio.currentTime = 0;

            setCurrentTime(0);
            setHasStarted(false);
            onTimeUpdate(0);
        }
    }));

    useEffect(() => {
        const audio = audioRef.current;

        if (!audio) return;

        if (typedText.length > 0) {
            setHasStarted(true);
        }

        if (!hasStarted && typedText.length === 0) return;

        if (audioWordIndex > typedWordIndex || audioWordIndex >= errorWordIndex && errorWordIndex !== -1) {
            audio.pause();
        } else {
            audio.play().catch(error => console.log(error));
        }
    }, [typedText.length, currentTime, typedWordIndex, audioWordIndex, hasStarted, errorWordIndex]);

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
});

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