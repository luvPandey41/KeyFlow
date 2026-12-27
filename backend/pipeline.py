
from pathlib import Path

from run_whisperx import transcribe_audio
from generate_json import generate_song_json


# --------------------------------------------------
# FILE PATHS
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parent

OUTPUT_DIR = BASE_DIR / "output"
TRANSCRIPTION_DIR = OUTPUT_DIR / "transcriptions"
SONG_JSON_DIR = OUTPUT_DIR / "songs"

# Ensure output directories exist.
TRANSCRIPTION_DIR.mkdir(parents=True, exist_ok=True)
SONG_JSON_DIR.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------
# SONG PROCESSING PIPELINE
# --------------------------------------------------

def process_song(audio_file, title, artist, song_id):

    audio_file = Path(audio_file).resolve()

    if not audio_file.exists():
        raise FileNotFoundError(
            f"Audio file not found: {audio_file}"
        )

    # 1. Run WhisperX transcription.
    # Raw WhisperX JSON is saved in output/transcriptions/.
    whisperx_file = transcribe_audio(
        audio_file=audio_file,
        output_dir=TRANSCRIPTION_DIR
    )

    # 2. Generate final KeyFlow JSON.
    # Final JSON is saved in output/songs/.
    output_file = SONG_JSON_DIR / f"{song_id}.json"

    song_data = generate_song_json(
        whisperx_file=whisperx_file,
        audio_file=audio_file,
        output_file=output_file,
        song_id=song_id,
        title=title,
        artist=artist
    )

    print(f"\nSong processing completed!")
    print(f"Song: {title} - {artist}")
    print(f"WhisperX output: {whisperx_file}")
    print(f"KeyFlow JSON: {output_file}")

    return song_data


# --------------------------------------------------
# LOCAL TEST
# --------------------------------------------------

if __name__ == "__main__":

    process_song(
        audio_file=(
            BASE_DIR.parent
            / "frontend"
            / "public"
            / "songs"
            / "DieOnThisHill.mp3"
        ),
        title="Die On This Hill",
        artist="Sienna Spiro",
        song_id="die-on-this-hill"
    )