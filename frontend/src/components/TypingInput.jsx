
import { useState, useRef, useEffect } from 'react';
import TypingStats from './TypingStats';

function TypingInput(props) {
    const expectedText = props.expectedText;
    const onWordComplete = props.onWordComplete;

    const typedText = props.typedText;
    const setTypedText = props.setTypedText;

    const inputRef = useRef(null);

    //no dependency array works best so repeated focus issues aren't ran into. 
    useEffect(() => {inputRef.current?.focus();});

    function handleChange(event) {
        const newText = event.target.value;

        if (newText.length < typedText.length) {
            setTypedText(previous => previous.slice(0, -1));
            return;
        }

        const newChar = newText[newText.length - 1];
        const expectedChar = expectedText[typedText.length];

        const nextSpace = expectedText.indexOf(' ', typedText.length);
        const wordEnd = nextSpace === -1 ? expectedText.length : nextSpace;

        const missingCharacters = Math.max(0, wordEnd - typedText.length);

        if (newChar === ' ') {
            onWordComplete();

            setTypedText(previous => [...previous,
                ...Array.from(
                    { length: missingCharacters },
                    (_, i) => ({
                        char: expectedText[previous.length + i],
                        status: 'skipped'
                    })
                ),
                { char: ' ', status: 'space' }
            ]);

            return;
        }

        let status;

        if (typedText.length >= expectedText.length) {
            status = 'extra';
        } else if (newChar === expectedChar) {
            status = 'correct';
        } else {
            status = 'incorrect';
        }

        setTypedText(previous => [...previous, { char: newChar, status }]);
    }

    return (
        <div className="typing-controls">
            <input ref={inputRef} type="text" className="small-input" value={typedText.map(entry => entry.char).join('')} onChange={handleChange}/>
            <TypingStats typedText={typedText} />
        </div>
    );
}

export default TypingInput;