"""Render the fixed Bengali lines with Piper. Pass the downloaded bn_BD Google model path."""
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import wave
from piper import PiperVoice, SynthesisConfig

folder = Path(__file__).resolve().parents[1] / "voice"
voice = PiperVoice.load(sys.argv[1])
config = SynthesisConfig(speaker_id=0, length_scale=1.04)
for name, text in json.loads((folder / "lines.json").read_text()).items():
    with tempfile.NamedTemporaryFile(suffix=".wav") as temp:
        with wave.open(temp.name, "wb") as output:
            voice.synthesize_wav(text, output, syn_config=config)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", temp.name,
                        "-af", "asetrate=26460,aresample=24000,atempo=0.89",
                        "-c:a", "libopus", "-b:a", "40k", str(folder / (name + ".ogg"))], check=True)
