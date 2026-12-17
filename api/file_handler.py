from pathlib import Path
import uuid
import re
import asyncio
import json
import shutil
import subprocess
import os

from fastapi import HTTPException

ffprobe_path = shutil.which("ffprobe")

UPLOAD_DIR = Path("uploads")


def run_ffprobe(file_path, file_name):
    result = subprocess.run(
        [
            ffprobe_path,
            "-v", "quiet",
            "-print_format", "json",
            "-show_format",
            "-show_streams",
            str(file_path)
        ],
        capture_output=True,
        text=True
    )

    if result.returncode != 0:
        raise ValueError("Could not read file info")

    data = json.loads(result.stdout)

    if len(data["streams"]) != 1 or data["streams"][0]["codec_type"] == "video":
        return {
            "filename": file_name,
            "codec_type": "video",
            "file_size": data["format"]["size"],
            "duration": data["format"]["duration"],
            "fps": data["streams"][0]["avg_frame_rate"],
            "width": data["streams"][0]["width"],
            "height": data["streams"][0]["height"]
        }
    else:
        return {
            "filename": file_name,
            "codec_type": "audio",
            "file_size": data["format"]["size"],
            "duration": data["format"]["duration"],
            "bitrate": data["format"]["bit_rate"],
            "sample_rate": data["streams"][0]["sample_rate"],
            "channel": data["streams"][0]["channel_layout"]
        }

async def get_file_info(file):
    if ffprobe_path is None:
        raise HTTPException(
            status_code=500,
            detail="ffprobe is not installed on the server"
        )

    original = Path(file.filename or "upload")
    name = re.sub(r"[^a-z0-9_-]", "_", original.stem.strip().lower())
    ext = original.suffix.lower()

    dest = UPLOAD_DIR / f"{name}_{uuid.uuid4().hex[:8]}{ext}"

    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(await file.read())

    try:
        info = await asyncio.to_thread(run_ffprobe, dest.resolve(), dest.name)
        return info

    except ValueError:
        raise HTTPException(
            status_code=422,
            detail="Could not read file info (unsupported or corrupt file)"
        )


async def delete_file(file_name):
    file_path = os.path.join("uploads", file_name)

    if os.path.isfile(file_path):
        os.remove(file_path)

        return {
            "success": True,
            "message": "File successfully uploaded"
        }
    else:
        return {
            "success": False,
            "message": "File doesn't exist"
        }