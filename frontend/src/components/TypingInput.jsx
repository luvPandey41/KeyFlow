
import { useState } from 'react';

function TypingInput(props) {
    const expectedText = props.expectedText;
    const onWordComplete = props.onWordComplete;

    const typedText = props.typedText;
    const setTypedText = props.setTypedText;

    const [totalCorrect, setTotalCorrect] = useState(0);
    const [totalIncorrect, setTotalIncorrect] = useState(0);
    const [totalExtra, setTotalExtra] = useState(0);

    const accuracy = (totalCorrect + totalIncorrect + totalExtra) > 0 ? 100 * totalCorrect / (totalCorrect + totalIncorrect + totalExtra) : 100;

    return (
        <div>
            <input type="text" value={typedText} onChange={(event) => {
                const newText = event.target.value;

                if (newText.length < typedText.length) {
                    const removedChar = typedText[typedText.length - 1];
                    const removedExpected = expectedText[typedText.length - 1];
                
                    if (removedChar === removedExpected) {
                        setTotalCorrect(previous => previous - 1);
                    } else if(removedExpected == null) {
                        setTotalExtra(previous => previous - 1);
                    } else{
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

            }} placeholder="Start typing..."/>
            <p>You typed: {typedText}</p>
            <p>Characters typed: {typedText.length}</p>
            <p>{totalCorrect} correct, {totalIncorrect} incorrect, {totalExtra} extra, {accuracy.toFixed(2)}% accuracy</p>
        </div>
    );
}

export default TypingInput;