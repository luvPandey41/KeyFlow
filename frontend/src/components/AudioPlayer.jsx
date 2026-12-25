function AudioPlayer({ audioFile, onTimeUpdate }) {
    return (
        <div className="audio-wrapper">
            <audio controls src={audioFile} onTimeUpdate={(event) => {onTimeUpdate(event.currentTarget.currentTime); }}/>
        </div>
    );
}

export default AudioPlayer;