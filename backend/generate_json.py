
import json
import subprocess
import re
from pathlib import Path

from deepmultilingualpunctuation import PunctuationModel


CAPITALIZATION_EXCEPTIONS = {
    "i", "i'm", "i've", "i'll", "i'd"
}

SENTENCE_ENDINGS = (".", "!", "?")


def get_audio_duration(audio_path):

    result = subprocess.run(
        [
            "ffprobe",
            "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(audio_path)
        ],
        capture_output=True,
        text=True,
        check=True
    )

    return round(float(result.stdout.strip()), 3)


def apply_punctuation(text, punctuation):

    if text.endswith((".", ",", "?", "!", ";", ":")):
        return text

    if punctuation == "0":
        return text

    return text + punctuation


def is_capitalized(text):

    match = re.search(r"[A-Za-z]", text)

    return bool(match and match.group().isupper())


def is_capitalization_exception(text):

    normalized = text.lower().strip(
        ".,!?;:\"'“”‘’"
    )

    return normalized in CAPITALIZATION_EXCEPTIONS


def has_sentence_punctuation(text):

    return text.endswith(SENTENCE_ENDINGS)


def generate_song_json(
    whisperx_file,
    audio_file,
    output_file,
    song_id,
    title,
    artist,
    use_restored_capitalization=False
):

    whisperx_file = Path(whisperx_file)
    audio_file = Path(audio_file)
    output_file = Path(output_file)

    if not whisperx_file.exists():
        raise FileNotFoundError(
            f"WhisperX output not found: {whisperx_file}"
        )

    if not audio_file.exists():
        raise FileNotFoundError(
            f"Audio file not found: {audio_file}"
        )

    output_file.parent.mkdir(parents=True, exist_ok=True)

    with open(whisperx_file, "r", encoding="utf-8") as file:
        whisper_data = json.load(file)

    raw_words = whisper_data.get("word_segments")

    if raw_words is None:
        raw_words = []

        for segment in whisper_data.get("segments", []):
            raw_words.extend(segment.get("words", []))

    words = []

    for raw_word in raw_words:

        text = raw_word.get(
            "word",
            raw_word.get("text", "")
        ).strip()

        start = raw_word.get("start")
        end = raw_word.get("end")

        if not text or start is None or end is None:
            continue

        start = float(start)
        end = float(end)

        if start < 0 or end <= start:
            continue

        words.append({
            "id": len(words),
            "text": text,
            "original_text": text,
            "start": round(start, 3),
            "end": round(end, 3)
        })

    if not words:
        raise ValueError(
            "No valid word-level timestamps found."
        )

    print("Loading punctuation model...")

    punctuation_model = PunctuationModel()

    transcript = " ".join(
        word["original_text"] for word in words
    )

    clean_text = punctuation_model.preprocess(transcript)
    predictions = punctuation_model.predict(clean_text)

    if len(predictions) != len(words):
        raise ValueError(
            f"Word alignment mismatch: WhisperX produced "
            f"{len(words)} words, but punctuation model "
            f"produced {len(predictions)} predictions."
        )

    for word, prediction in zip(words, predictions):

        punctuation = prediction[1]

        word["restored_text"] = apply_punctuation(
            word["original_text"],
            punctuation
        )

    for word in words:

        if use_restored_capitalization:
            word["text"] = word["restored_text"]

        else:
            word["text"] = word["original_text"]

            if word["original_text"] != word["restored_text"]:
                word["text"] = word["restored_text"]

    sentence_id = 0
    previous_had_punctuation = False

    for index, word in enumerate(words):

        text = word["text"]

        if index > 0:

            capitalization_boundary = (
                is_capitalized(text)
                and not is_capitalization_exception(text)
            )

            punctuation_boundary = previous_had_punctuation

            if capitalization_boundary or punctuation_boundary:
                sentence_id += 1

        word["sentence_id"] = sentence_id

        previous_had_punctuation = has_sentence_punctuation(text)

    duration = get_audio_duration(audio_file)

    final_words = [
        {
            "id": word["id"],
            "text": word["text"],
            "start": word["start"],
            "end": word["end"],
            "sentence_id": word["sentence_id"]
        }
        for word in words
    ]

    song_data = {
        "song_id": song_id,
        "title": title,
        "artist": artist,
        "audio_file": audio_file.name,
        "duration": duration,
        "words": final_words
    }

    with open(output_file, "w", encoding="utf-8") as file:
        json.dump(
            song_data,
            file,
            indent=2,
            ensure_ascii=False
        )

    total_sentences = words[-1]["sentence_id"] + 1

    print("--------------------------------")
    print("KeyFlow JSON generated!")
    print(f"Total words: {len(words)}")
    print(f"Total sentences: {total_sentences}")
    print(f"Audio duration: {duration} seconds")
    print(f"Output: {output_file}")
    print("--------------------------------")

    print("\nPUNCTUATION CHANGES")
    print("-------------------")

    changes = 0

    for word in words:
        original = word["original_text"]
        restored = word["restored_text"]

        if original != restored:
            print(f"{original:<20} -> {restored}")
            changes += 1

    print(f"\nTotal words with punctuation changes: {changes}")

    return song_data
