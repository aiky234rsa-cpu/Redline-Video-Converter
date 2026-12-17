from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from file_handler import get_file_info, delete_file
from convert import convert_to_video, convert_to_audio

class Video(BaseModel):
    name: str
    out_format: str
    resolution: str
    frame_rate: str
    encoding_preset: str

class Audio(BaseModel):
    name: str
    out_format: str
    bitrate: int
    sample_rate: int
    channel: int

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/fileinfo")
async def file_info(file: UploadFile = File(...)):
    return await get_file_info(file)


@app.delete("/delete/{file_name}")
async def del_file(file_name: str):
    return await delete_file(file_name)

@app.post("/convert_video")
async def conv_vid(data: Video):
    return await convert_to_video(data)

@app.post("/convert_audio")
async def conv_aud(data: Audio):
    return await convert_to_audio(data)