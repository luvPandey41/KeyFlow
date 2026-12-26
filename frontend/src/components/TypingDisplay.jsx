function getCharClass(index, typedText) {
    if (index >= typedText.length) {
        return 'char-upcoming';
    }

    const status = typedText[index].status;

    //don't really wanna change the name because css names look awkward if I just return the status
    if (status === 'correct') return 'char-correct';
    if (status === 'incorrect') return 'char-incorrect';
    if (status === 'skipped') return 'char-skipped';

    return 'char-upcoming';
}

function TypingDisplay({ words, activeWordId, typedText, startIndex }) {
    let charIndex = startIndex;

    return (
        <div className="monkey-display">
            {words.map((word, wordIdx) => {
                const isActive = activeWordId === word.id;
                const wordChars = word.text.split('').map((char) => {
                    const currentIdx = charIndex;
                    charIndex += 1;

                    return (
                        <span key={currentIdx} className={`char ${getCharClass(currentIdx, typedText)}`}>
                            {char}
                            {currentIdx === typedText.length && ( <span className="cursor"></span>)}
                        </span>
                    );
                });

                const hasSpaceAfter = wordIdx < words.length - 1;
                const spaceIdx = hasSpaceAfter ? charIndex : null;
                if (hasSpaceAfter) {
                    charIndex += 1;
                }

                return (
                    <span key={word.id}>
                        <span className={`word ${isActive ? 'active-word' : ''}`}>
                            {wordChars}
                        </span>
                        {hasSpaceAfter && (
                            <span key={spaceIdx} className={`char char-space ${getCharClass(spaceIdx, typedText)}`}>
                                {' '}
                                {spaceIdx === typedText.length && (<span className="cursor"></span>)}
                            </span>
                        )}
                    </span>
                );
            })}
        </div>
    );
}

export default TypingDisplay;