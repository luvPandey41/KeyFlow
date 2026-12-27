
import subprocess
import sys
from pathlib import Path


# --------------------------------------------------
# CONFIGURATION
# --------------------------------------------------

MODEL = "small"
LANGUAGE = "en"
DEVICE = "cpu"
COMPUTE_TYPE = "int8"


# --------------------------------------------------
# MAIN TRANSCRIPTION FUNCTION
# --------------------------------------------------

def transcribe_audio(
    audio_file,
    output_dir,
    model=MODEL,
    language=LANGUAGE,
    device=DEVICE,
    compute_type=COMPUTE_TYPE
):

    audio_file = Path(audio_file).resolve()
    output_dir = Path(output_dir).resolve()

    # Validate audio file.
    if not audio_file.exists():
        raise FileNotFoundError(
            f"Audio file not found: {audio_file}"
        )

    # Locate WhisperX inside the active virtual environment.
    whisperx = Path(sys.executable).parent / "whisperx"

    if not whisperx.exists():
        raise FileNotFoundError(
            f"WhisperX executable not found: {whisperx}"
        )

    # Create output directory.
    output_dir.mkdir(parents=True, exist_ok=True)

    # WhisperX names its JSON output after the input audio.
    whisperx_output = output_dir / f"{audio_file.stem}.json"

    # --------------------------------------------------
    # BUILD WHISPERX COMMAND
    # --------------------------------------------------

    command = [
        str(whisperx),
        str(audio_file),
        "--model", model,
        "--language", language,
        "--device", device,
        "--compute_type", compute_type,
        "--output_dir", str(output_dir),
        "--output_format", "json"
    ]

    # --------------------------------------------------
    # RUN TRANSCRIPTION
    # --------------------------------------------------

    try:

        print("--------------------------------")
        print("Starting WhisperX transcription...")
        print(f"Input: {audio_file}")
        print(f"Model: {model}")
        print("--------------------------------")

        subprocess.run(command, check=True)

        if not whisperx_output.exists():
            raise FileNotFoundError(
                f"WhisperX completed but output was not found: "
                f"{whisperx_output}"
            )

        print("--------------------------------")
        print("Transcription completed successfully!")
        print(f"Output: {whisperx_output}")
        print("--------------------------------")

        return whisperx_output

    except subprocess.CalledProcessError as error:

        print("WhisperX encountered an error:")
        print(error)

        raise


# --------------------------------------------------
# STANDALONE TEST
# --------------------------------------------------

if __name__ == "__main__":

    BASE_DIR = Path(__file__).resolve().parent

    AUDIO_FILE = (
        BASE_DIR.parent
        / "frontend" / "public" / "songs" / "perfect.mp3"
    )

    OUTPUT_DIR = BASE_DIR / "output"

    transcribe_audio(
        audio_file=AUDIO_FILE,
        output_dir=OUTPUT_DIR
    )
