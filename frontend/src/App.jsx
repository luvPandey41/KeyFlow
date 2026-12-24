
import { useState, useEffect } from 'react';
import './App.css';
import AudioPlayer from './components/AudioPlayer';
import TypingInput from './components/TypingInput';

function App() {
  // Stores the song information loaded from JSON
  const [songData, setSongData] = useState(null);

  // Stores the current audio playback time in seconds
  const [currentTime, setCurrentTime] = useState(0);

  // Load the song data when the component first renders
  useEffect(() => {
    async function loadSong() {
      const response = await fetch('/songs/perfect.json');
      const data = await response.json();
      setSongData(data);
    }

    loadSong();
  }, []);

  // Find the word whose timestamps contain the current playback time
  const activeWord = songData?.words.find( (word) => currentTime >= word.start && currentTime < word.end);

  return (
    <div className="container">
      <h1>AI Typing Game</h1>

      {songData ? (
        <div>
          <AudioPlayer audioFile={`/songs/${songData.audio_file}`} onTimeUpdate={setCurrentTime}/>

          <div className="lyrics">
            {songData.words.map((word) => ( <span key={word.id} className={ activeWord?.id === word.id ? 'active-word' : ''}> {word.text}{' '} </span> ))}
          </div>

          <TypingInput expectedWord={songData.words[currentWordIndex].text} onWordComplete={handleWordComplete}/>
        </div>
      ) : (
        <p>Loading song...</p>
      )}
    </div>
  );
}

const [currentWordIndex, setCurrentWordIndex] = useState(0);

function handleWordComplete() {
  setCurrentWordIndex(index => Math.min(index + 1, songData.words.length - 1));
}

export default App;
