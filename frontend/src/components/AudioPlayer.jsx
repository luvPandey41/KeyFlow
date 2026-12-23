
function AudioPlayer({ audioFile, onTimeUpdate }) {
    return (
      <audio controls src={audioFile} onTimeUpdate={(event) => { onTimeUpdate(event.currentTarget.currentTime) }}/>
    );
}
  
export default AudioPlayer;
  