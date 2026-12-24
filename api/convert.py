from pathlib import Path
from fastapi import HTTPException
from fastapi.responses import FileResponse
from starlette.background import BackgroundTask

import subprocess
import asyncio

input_folder = Path("uploads")
output_folder = Path("output")

FORMAT_SETTINGS_VID = {
    "mp4": {"vcodec": "libx264", "acodec": "aac", "preset": True,  "extra": ["-movflags", "+faststart"]},
    "mkv": {"vcodec": "libx264", "acodec": "aac", "preset": True,  "extra": []},
    "mov": {"vcodec": "libx264", "acodec": "aac", "preset": True,  "extra": []},
    "avi": {"vcodec": "mpeg4",   "acodec": "libmp3lame", "preset": False, "extra": ["-q:v", "5"]},
    "mpg": {"vcodec": "mpeg2video", "acodec": "mp2", "preset": False, "extra": ["-q:v", "5"]},
    "webm": {"vcodec": "libvpx-vp9","acodec": "libopus","preset": False,"extra": ["-crf", "32", "-b:v", "0", "-row-mt", "1", "-cpu-used", "4", "-deadline", "good"]},
}

allowed_formats_vid = list(FORMAT_SETTINGS_VID)
allowed_presets_vid = ["ultrafast", "superfast", "veryfast", "faster", "fast", "medium", "slow", "slower", "veryslow"]

FORMAT_SETTINGS_AUD = {
    "mp3":  {"acodec": "libmp3lame", "rate_mode": "bitrate", "max_rate": 48000, "max_channels": 2, "extra": []},
    "wav":  {"acodec": "pcm_s16le",  "rate_mode": None,      "max_rate": 96000, "max_channels": 6, "extra": []},
    "ogg":  {"acodec": "libvorbis",  "rate_mode": "quality",  "max_rate": 96000, "max_channels": 6, "extra": []},
    "m4a":  {"acodec": "aac",        "rate_mode": "bitrate",  "max_rate": 96000, "max_channels": 6, "extra": []},
    "aac":  {"acodec": "aac",        "rate_mode": "bitrate",  "max_rate": 96000, "max_channels": 6, "extra": []},
    "flac": {"acodec": "flac",       "rate_mode": None,      "max_rate": 96000, "max_channels": 6, "extra": []},
}

VORBIS_QUALITY = {64: 0, 96: 2, 128: 4, 160: 5, 192: 6, 256: 8}

allowed_formats_aud = list(FORMAT_SETTINGS_AUD)
allowed_bitrates_aud = [64, 96, 128, 160, 192, 256]
allowed_sample_rates_aud = [22050, 32000, 44100, 48000, 96000]
allowed_channels_aud = [0, 1, 2, 6]


def ensure_folders():
    input_folder.mkdir(parents=True, exist_ok=True)
    output_folder.mkdir(parents=True, exist_ok=True)

def run_video_conversion(query,inp,outp):
    result = subprocess.run(query, capture_output=True, text=True, timeout=3600)

    if result.returncode != 0:
        print(result.stderr[-2000:])  
        raise ValueError("Could not convert file!")

    inp.unlink()

    file_path = outp.resolve()

    if output_folder.resolve() not in file_path.parents or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=file_path,
        filename=outp.name,  
        media_type="application/octet-stream",
        background=BackgroundTask(outp.unlink),
    )

def run_audio_conversion(query,inp,outp):
    result = subprocess.run(query, capture_output=True, text=True, timeout=3600)

    if result.returncode != 0:
        print(result.stderr[-2000:])
        raise ValueError("Could not convert file!")

    inp.unlink()

    file_path = outp.resolve()

    if output_folder.resolve() not in file_path.parents or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    return FileResponse(
        path=file_path,
        filename=outp.name,
        media_type="application/octet-stream",
        background=BackgroundTask(outp.unlink),
    )


async def convert_to_video(data):
    ensure_folders()

    if data.out_format not in allowed_formats_vid:
        raise HTTPException(status_code=422, detail="Unsupported output format")

    if data.encoding_preset not in allowed_presets_vid:
        raise HTTPException(status_code=422, detail="Invalid encoding preset")

    input = input_folder / Path(data.name).name
    output = output_folder / Path(data.name).with_suffix(f".{data.out_format}").name

    if not input.is_file():
        raise HTTPException(status_code=404, detail="Input file not found")

    filters = []
    res = ""

    if data.resolution != "Original":
        if data.resolution == "4K":
            res = "-2:2160"
        elif data.resolution == "1440p":
            res = "-2:1440"
        elif data.resolution == "1080p":
            res = "-2:1080"
        elif data.resolution == "720p":
            res = "-2:720"
        elif data.resolution == "480p":
            res = "-2:480"
        elif data.resolution == "360p":
            res = "-2:360"
        elif data.resolution == "144p":
            res = "-2:144"
        else:
            raise HTTPException(status_code=422, detail="Invalid resolution")

    if res != "":
        filters.append(f"scale={res}")

    if data.frame_rate != "Original":
        try:
            fps = float(data.frame_rate)
            if not 1 <= fps <= 240:
                raise ValueError
        except ValueError:
            raise HTTPException(status_code=422, detail="Invalid frame rate")
        filters.append(f"fps={fps}")

        vf = []
    if filters:
        vf = ["-vf", ",".join(filters)]

    settings = FORMAT_SETTINGS_VID[data.out_format]

    codec_args = ["-c:v", settings["vcodec"]]
    if settings["preset"]:
        codec_args += ["-preset", data.encoding_preset, "-crf", "23"]
    codec_args += ["-c:a", settings["acodec"]] + settings["extra"]

    query = ["ffmpeg", "-y", "-i", str(input)] + vf + codec_args + [str(output)]

    try:
        info = await asyncio.to_thread(run_video_conversion, query, input, output)
        return info
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail="ffmpeg is not installed")
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=504, detail="Conversion timed out")
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail="Could not read file info (unsupported or corrupt file)"
        )

async def convert_to_audio(data):
    ensure_folders()

    if data.out_format not in allowed_formats_aud:
        raise HTTPException(status_code=422, detail="Unsupported output format")

    if data.bitrate not in allowed_bitrates_aud:
        raise HTTPException(status_code=422, detail="Invalid audio bitrate")

    if data.sample_rate not in allowed_sample_rates_aud:
        raise HTTPException(status_code=422, detail="Invalid sample rate")

    if data.channel not in allowed_channels_aud:
        raise HTTPException(status_code=422, detail="Invalid audio channel")

    input = input_folder / Path(data.name).name
    output = output_folder / Path(data.name).with_suffix(f".{data.out_format}").name

    if not input.is_file():
        raise HTTPException(status_code=404, detail="Input file not found")

    settings = FORMAT_SETTINGS_AUD[data.out_format]

    codec_args = ["-vn", "-c:a", settings["acodec"]]
    if settings["rate_mode"] == "bitrate":
        codec_args += ["-b:a", f"{data.bitrate}k"]
    elif settings["rate_mode"] == "quality":
        codec_args += ["-q:a", str(VORBIS_QUALITY[data.bitrate])]

    codec_args += ["-ar", str(min(data.sample_rate, settings["max_rate"]))]

    if data.channel != 0:
        codec_args += ["-ac", str(min(data.channel, settings["max_channels"]))]

    codec_args += settings["extra"]

    query = ["ffmpeg", "-y", "-i", str(input)] + codec_args + [str(output)]

    try:
        info = await asyncio.to_thread(run_audio_conversion, query, input, output)
        return info
    except FileNotFoundError:
        raise HTTPException(status_code=500, detail="ffmpeg is not installed")
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=504, detail="Conversion timed out")
    except ValueError:
        raise HTTPException(
            status_code=422,
            detail="Could not convert file (unsupported or corrupt file, or it has no audio)"
        )