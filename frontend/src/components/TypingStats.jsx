function TypingStats({ typedText, wpm, songwpm }) {
    const totalCorrect = typedText.filter(entry => entry.status === 'correct').length;

    const totalIncorrect = typedText.filter(entry => entry.status === 'incorrect').length;

    const totalSkipped = typedText.filter(entry => entry.status === 'skipped').length;

    const totalAttempts = totalCorrect + totalIncorrect + totalSkipped;

    const accuracy = totalAttempts > 0 ? (100 * totalCorrect) / totalAttempts : 100;

    const stats = [
        { label: 'Accuracy', value: `${accuracy.toFixed(1)}%` },
        { label: 'Correct', value: totalCorrect },
        { label: 'Incorrect', value: totalIncorrect },
        { label: 'Skipped', value: totalSkipped },
        { label: 'WPM', value: wpm },
        { label: 'Song WPM', value: songwpm },
    ];

    return (
        <div className="stats-large">
            {stats.map(stat => (
                <div key={stat.label} className="stat-item">
                    <span className="stat-label">{stat.label}</span>
                    <span className="stat-value">{stat.value}</span>
                </div>
            ))}
        </div>
    );
}

export default TypingStats;