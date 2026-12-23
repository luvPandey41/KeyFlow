import { useState, useEffect } from 'react';
import './App.css';

function App() {

  const [songData, setSongData] = useState(null);

  useEffect(() => {

    async function loadSong() {
      try {
        const response = await fetch('/songs/perfect.json');
    
        if (!response.ok) {
          throw new Error('Could not load JSON');
        }
    
        const data = await response.json();
    
        console.log(data);
    
        setSongData(data);
    
      } catch (error) {
        console.error(error);
      }
    }

    loadSong();

  }, []);

  return (
    <div className="container">
      <h1>AI Typing Game</h1>
  
      {songData ? (
        <div>
          {songData.words.map((word) => (
            <span key={word.id}>
              {word.text}{' '}
            </span>
          ))}
        </div>
      ) : (
        <p>Loading song...</p>
      )}
    </div>
  );
}

export default App;