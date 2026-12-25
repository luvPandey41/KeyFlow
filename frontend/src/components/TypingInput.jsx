import { useState, useRef, useEffect } from 'react';
import TypingStats from './TypingStats';

function TypingInput(props) {
    const expectedText = props.expectedText;
    const onWordComplete = props.onWordComplete;

    const typedText = props.typedText;
    const setTypedText = props.setTypedText;

    const [totalCorrect, setTotalCorrect] = useState(0);
    const [totalIncorrect, setTotalIncorrect] = useState(0);
    const [totalExtra, setTotalExtra] = useState(0);

    const inputRef = useRef(null);

    useEffect(() => {inputRef.current.focus()}, []);

    const totalAttempts = totalCorrect + totalIncorrect + totalExtra;
    const accuracy = totalAttempts > 0 ? (100 * totalCorrect) / totalAttempts : 100;

    function handleChange(event) {
        const newText = event.target.value;

        if (newText.length < typedText.length) {
            const removedChar = typedText[typedText.length - 1];
            const removedExpected = expectedText[typedText.length - 1];

            if (removedChar === removedExpected) {
                setTotalCorrect(previous => previous - 1);
            } else if (removedExpected == null) {
                setTotalExtra(previous => previous - 1);
            } else {
                setTotalIncorrect(previous => previous - 1);
            }

            setTypedText(newText);
            return;
        }

        const newChar = newText[newText.length - 1];
        const expectedChar = expectedText[typedText.length];

        const nextSpace = expectedText.indexOf(' ', typedText.length);
        const wordEnd = nextSpace === -1 ? expectedText.length : nextSpace;

        const missingCharacters = Math.max(0, wordEnd - typedText.length);

        if (newChar === ' ') {
            onWordComplete();
            setTypedText(newText);
            setTotalIncorrect(previous => previous + missingCharacters);
            return;
        }

        if (typedText.length >= expectedText.length) {
            setTotalExtra(previous => previous + 1);
        } else if (newChar === expectedChar) {
            setTotalCorrect(previous => previous + 1);
        } else {
            setTotalIncorrect(previous => previous + 1);
        }

        setTypedText(newText);
    }

    return (
        <div className="typing-controls">
            <input ref={inputRef} type="text" className="small-input" value={typedText} onChange={handleChange}/>    
            <TypingStats typedText={typedText} totalCorrect={totalCorrect} totalIncorrect={totalIncorrect} totalExtra={totalExtra} accuracy={accuracy}/>
        </div>
    );
}

export default TypingInput;