function TypingDisplay(props) {
    const expectedText = props.expectedText;
    const typedText = props.typedText;

    return (
        <div>
            {expectedText.split('').map((char, index) => {
                let color = 'gray';

                if (index < typedText.length) color = typedText[index] === char ? 'green' : 'red';

                return (
                    <span key={index} style={{ color }}> {char} </span>
                );
            })}
        </div>
    );
}

export default TypingDisplay;
