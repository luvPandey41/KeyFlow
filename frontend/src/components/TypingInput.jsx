
import { useState } from 'react';

function TypingInput(props) {
    const expectedWord = props.expectedWord;
    const onWordComplete = props.onWordComplete;

    const [typedText, setTypedText] = useState('');

    const [totalCorrect, setTotalCorrect] = useState(0);
    const [totalIncorrect, setTotalIncorrect] = useState(0);
    const [totalExtra, setTotalExtra] = useState(0);

    let correct = 0;

    for (let i = 0; i < typedText.length; i++) {
        if (expectedWord[i] === typedText[i]) correct++;
        else break;
    }

    const extra = Math.max(0, typedText.length - expectedWord.length);
    const incorrect = typedText.length - correct - extra;

    const totalTyped = totalCorrect + totalIncorrect + totalExtra;

    const accuracy = totalTyped > 0 ? (100 * totalCorrect) / totalTyped : 100;

    return (
        <div>
            <input type="text" maxLength={20} value={typedText} onChange ={ (event) => {
                        const newText = event.target.value;

                        setTypedText(newText);

                        if (newText === expectedWord) {
                            setTotalCorrect(previous => previous + correct);
                            setTotalIncorrect(previous => previous + incorrect);
                            setTotalExtra(previous => previous + extra);

                            onWordComplete();
                            setTypedText('');
                        }
                    }
                } placeholder="Start typing..."/>
                <p>You typed: {typedText}</p>
                <p>Characters typed: {typedText.length}</p>
                <button onClick={() => setTypedText('')}>Clear</button>
                <p>{totalCorrect} correct, {totalIncorrect} incorrect, {totalExtra} extra, {accuracy.toFixed(2)}% accuracy</p>
        </div>
    );
}

export default TypingInput;
