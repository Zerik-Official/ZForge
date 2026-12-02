"""Generate the textures and sounds of the Forge example theme.

Outputs, in ``docs/themes/forge``:

- ``images/button.png`` and ``images/button-hover.png``: bronze nine-slice button frames.
- ``images/panel.png``: dark stone nine-slice frame with a gold edge, for modals and groups.
- ``images/leather.png``: seamless dark leather tile for the sidebar.
- ``images/whisper.png`` and ``images/ready-check.png``: round notification badges.
- ``sounds/*.wav``: click, hover, whisper and ready check chimes, and a looping ambience.

Everything is drawn from noise and simple shapes, so the example ships no game assets.

Run from the repository root:  python app/scripts/themes/generate_forge_example.py
Requires numpy and Pillow. The output is deterministic (fixed seed).
"""

from __future__ import annotations

import math
import struct
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SEED = 11
OUT = Path(__file__).resolve().parents[3] / "docs" / "themes" / "forge"
GOLD = (200, 162, 74)
GOLD_LIGHT = (243, 220, 154)
RATE = 22050

rng = np.random.default_rng(SEED)


def noise(width: int, height: int, scale: int, seamless: bool = False) -> np.ndarray:
    """Smooth value noise in [0, 1]; tileable when ``seamless``."""
    result = np.zeros((height, width), np.float32)
    amplitude, total = 1.0, 0.0
    for octave in range(4):
        cells = max(2, scale * 2**octave)
        grid = rng.random((cells, cells)).astype(np.float32)
        if seamless:
            grid = np.pad(grid, ((0, 1), (0, 1)), mode="wrap")
        else:
            grid = np.pad(grid, ((0, 1), (0, 1)), mode="edge")
        layer = Image.fromarray((grid * 255).astype(np.uint8)).resize((width, height), Image.BICUBIC)
        result += np.asarray(layer, np.float32) / 255.0 * amplitude
        total += amplitude
        amplitude *= 0.5
    return result / total


def textured(width: int, height: int, base: tuple[int, int, int], spread: float, scale: int, seamless: bool = False) -> Image.Image:
    grain = noise(width, height, scale, seamless)
    shade = 0.75 + grain * spread
    pixels = np.stack([np.clip(channel * shade, 0, 255) for channel in base], axis=-1)
    return Image.fromarray(pixels.astype(np.uint8), "RGB").convert("RGBA")


def rounded_mask(width: int, height: int, radius: int) -> Image.Image:
    mask = Image.new("L", (width, height), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, width - 1, height - 1), radius, fill=255)
    return mask


def button(path: Path, brightness: float) -> None:
    width, height = 96, 48
    body = textured(width, height, tuple(int(c * brightness) for c in (92, 62, 28)), 0.5, 3)
    shading = Image.linear_gradient("L").resize((width, height)).point(lambda value: 255 - value // 3)
    body = Image.composite(body, Image.new("RGBA", (width, height), (0, 0, 0, 255)), shading)
    draw = ImageDraw.Draw(body)
    draw.rounded_rectangle((1, 1, width - 2, height - 2), 8, outline=GOLD, width=3)
    draw.rounded_rectangle((5, 5, width - 6, height - 6), 5, outline=(*GOLD_LIGHT, 90), width=1)
    draw.line((10, 7, width - 11, 7), fill=(*GOLD_LIGHT, 120), width=1)
    body.putalpha(rounded_mask(width, height, 9))
    body.save(path, optimize=True)


def panel(path: Path) -> None:
    size = 96
    body = textured(size, size, (34, 30, 26), 0.6, 4)
    draw = ImageDraw.Draw(body)
    draw.rounded_rectangle((1, 1, size - 2, size - 2), 6, outline=GOLD, width=3)
    draw.rounded_rectangle((7, 7, size - 8, size - 8), 3, outline=(*GOLD, 70), width=1)
    for x, y in ((9, 9), (size - 10, 9), (9, size - 10), (size - 10, size - 10)):
        draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill=GOLD_LIGHT, outline=(90, 66, 24), width=1)
    body.putalpha(rounded_mask(size, size, 7))
    body.save(path, optimize=True)


def leather(path: Path) -> None:
    size = 256
    tile = textured(size, size, (34, 24, 16), 0.7, 6, seamless=True)
    creases = noise(size, size, 12, seamless=True)
    darker = Image.fromarray(((creases < 0.42) * 40).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1))
    tile = Image.composite(Image.new("RGBA", (size, size), (12, 8, 5, 255)), tile, darker)
    tile.save(path, optimize=True)


def badge(path: Path, color: tuple[int, int, int], symbol: str) -> None:
    size = 128
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.ellipse((4, 4, size - 5, size - 5), fill=(26, 18, 8, 255), outline=GOLD, width=8)
    draw.ellipse((22, 22, size - 23, size - 23), fill=(*color, 255))
    center = size / 2
    if symbol == "whisper":
        draw.rounded_rectangle((38, 42, 90, 76), 10, fill=GOLD_LIGHT)
        draw.polygon([(50, 74), (46, 90), (64, 74)], fill=GOLD_LIGHT)
    else:
        draw.line((center - 20, center + 2, center - 5, center + 18, center + 22, center - 16), fill=GOLD_LIGHT, width=10, joint="curve")
    image.save(path, optimize=True)


def write_wave(path: Path, samples: np.ndarray) -> None:
    data = np.clip(samples, -1, 1)
    with wave.open(str(path), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(b"".join(struct.pack("<h", int(value * 32767)) for value in data))


def chime(frequencies: list[float], seconds: float, decay: float, amplitude: float) -> np.ndarray:
    time = np.arange(int(seconds * RATE)) / RATE
    wave_sum = sum(np.sin(2 * math.pi * frequency * time) * (0.6**index) for index, frequency in enumerate(frequencies))
    attack = np.minimum(1, time / 0.004)
    return amplitude * attack * np.exp(-decay * time) * wave_sum / len(frequencies)


def ambience(seconds: float) -> np.ndarray:
    """A soft drone whose partials complete whole cycles, so it loops without a click."""
    count = int(seconds * RATE)
    time = np.arange(count) / RATE
    partials = [55.0, 82.5, 110.0, 165.0]
    drone = sum(np.sin(2 * math.pi * frequency * time) / (index + 1) for index, frequency in enumerate(partials))
    swell = 0.75 + 0.25 * np.sin(2 * math.pi * time / seconds)
    return 0.12 * drone * swell


def main() -> None:
    images = OUT / "images"
    sounds = OUT / "sounds"
    images.mkdir(parents=True, exist_ok=True)
    sounds.mkdir(parents=True, exist_ok=True)

    button(images / "button.png", 1.0)
    button(images / "button-hover.png", 1.35)
    panel(images / "panel.png")
    leather(images / "leather.png")
    badge(images / "whisper.png", (120, 56, 120), "whisper")
    badge(images / "ready-check.png", (40, 96, 60), "ready")

    write_wave(sounds / "click.wav", chime([523.25, 784.0], 0.35, 9, 0.5))
    write_wave(sounds / "hover.wav", chime([1568.0], 0.08, 40, 0.18))
    write_wave(sounds / "whisper.wav", chime([880.0, 1318.5, 1760.0], 0.6, 6, 0.45))
    write_wave(sounds / "ready-check.wav", chime([523.25, 659.25, 783.99, 1046.5], 0.9, 3.5, 0.5))
    write_wave(sounds / "ambience.wav", ambience(8.0))

    for file in sorted(images.iterdir()) + sorted(sounds.iterdir()):
        print(f"{file.relative_to(OUT)}: {file.stat().st_size / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
