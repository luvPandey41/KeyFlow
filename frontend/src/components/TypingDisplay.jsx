function getCharClass(index, char, typedText) {
    if (index >= typedText.length) {
        return 'char-upcoming';
    }
    return typedText[index] === char ? 'char-correct' : 'char-incorrect';
}

function TypingDisplay({ words, activeWordId, expectedText, typedText }) {
    let charIndex = 0;

    return (
        <div className="monkey-display">
            {words.map((word, wordIdx) => {
                const isActive = activeWordId === word.id;
                const wordChars = word.text.split('').map((char) => {
                    const currentIdx = charIndex;
                    charIndex += 1;

                    return (
                        <span key={currentIdx} className={`char ${getCharClass(currentIdx, char, typedText)}`}>
                            {char}
                        </span>
                    );
                });

                const hasSpaceAfter = wordIdx < words.length - 1;
                const spaceIdx = hasSpaceAfter ? charIndex : null;
                if (hasSpaceAfter) {
                    charIndex += 1;
                }

                return (
                    <span key={word.id} className={`word ${isActive ? 'active-word' : ''}`}>
                        {wordChars}
                        {hasSpaceAfter && (
                            <span key={spaceIdx} className={`char char-space ${getCharClass(spaceIdx, ' ', typedText)}`}>
                                {' '}
                            </span>
                        )}
                    </span>
                );
            })}
        </div>
    );
}

export default TypingDisplay;