# EMO Pocket

A Bengali-speaking browser companion inspired by LivingAI EMO. Touch the face to wake it. Stroke or tap its face, enable the front camera for mirrored gaze and expression responses, or enable the microphone for turn-taking. Controls (☷) include a speaker test, typed input and memory reset. Fullscreen requests landscape on compatible phones.

Serve the repository root over HTTPS, or run `python -m http.server` on localhost. No backend, account or API key is required. The existing EMO-Pocket-Free.html address opens the rebuilt experience.

## Processing and storage

The bundled Tiny Face Detector and facial-expression network run in the browser. No frames are stored. A confidence threshold and consecutive detections gate facial reactions. Names, explicitly remembered notes and recent conversation turns persist in the existing browser's emo storage key. Browser data deletion removes them.

Happy reactions play a recording of a child laughing. Other reactions and common phrases use bundled Bengali Piper speech with adjusted pitch. Dynamic speech uses a higher-pitched Bengali system voice when available, otherwise eSpeak NG with a pinned 2.55 MB voice-data download cached after validation. Speech recognition defaults to the browser's Bengali service, which may send microphone audio to its provider. Select device Whisper to process speech locally. This downloads model weights and the inference runtime on first use. The optional local Qwen chat model also downloads on first use and requires substantially more RAM than the built-in replies. Mic and camera stop when the page is hidden.

## Third-party code

- face-api.js and model files: https://github.com/justadudewhohacks/face-api.js (see vendor/vision/LICENSE).
- eSpeak NG web port and corresponding source: https://github.com/pettarin/espeakng.js-cdn/tree/c023eaca5609b4523613f674d0ee67bd761502f1 and https://github.com/pettarin/espeak-ng/tree/emscripten (see vendor/speech/LICENSE).
- Optional on-device inference: Hugging Face Transformers.js 3.7.2, shamim1122/whisper-small-bangla-onnx and onnx-community/Qwen3-0.6B-ONNX.


## Voice credits

Baby Laugh by reinsamba, CC BY 3.0. The app plays a short excerpt with a fade. Source: https://commons.wikimedia.org/wiki/File:Baby_Laugh.ogg . License: https://creativecommons.org/licenses/by/3.0/ .

The Bengali voice clips are original synthesized performances of the lines in voice/lines.json, rendered using Piper with the bn_BD-google-medium voice and adjusted playback pitch and tempo. Model: https://huggingface.co/rhasspy/piper-voices/tree/main/bn/bn_BD/google/medium . Reproduce with scripts/render-voice.py using piper-tts 1.3.0 and ffmpeg.
