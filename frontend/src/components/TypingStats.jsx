function TypingStats({typedText, totalCorrect, totalIncorrect, totalExtra, accuracy,}) {
    const stats = [
        { label: 'Accuracy', value: `${accuracy.toFixed(1)}%` },
        { label: 'Typed', value: typedText.length },
        { label: 'Correct', value: totalCorrect },
        { label: 'Incorrect', value: totalIncorrect },
        { label: 'Extra', value: totalExtra },
    ];

    return (
        <div className="stats-large">
            {stats.map((stat) => (
                <div key={stat.label} className="stat-item">
                    <span className="stat-label">{stat.label}</span>
                    <span className="stat-value">{stat.value}</span>
                </div>
            ))}
        </div>
    );
}

export default TypingStats;