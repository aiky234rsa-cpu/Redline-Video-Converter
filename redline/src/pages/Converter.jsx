import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

import { useState, useRef } from "react";

import "./Converter.css";

function Converter() {
    document.title = "Redline Converter";

    const [output, setOutput] = useState("Video");
    const [fileType, setFileType] = useState("video");
    const [outputFormat, setOutputFormat] = useState("MP4");

    const [uploading, setUploading] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const deleting = useRef(false);
    const [converting, setConverting] = useState(false);

    const [fileInfo, setFileInfo] = useState(null);

    //Video config
    const [resolution, setResolution] = useState("Original");
    const [fps, setFps] = useState("Original");
    const [preset, setPreset] = useState("Medium");

    //Audio config
    const [bitrate, setBitrate] = useState(192);
    const [sampleRate, setSampleRate] = useState(44100);
    const [audioChannel, setAudioChannel] = useState(0);

    //File config
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const inputRef = useRef(null);

    function setToVideo() {
        if (fileType == "video") {
            setOutputFormat("MP4");
            setOutput("Video");
        }
    }

    function setToAudio() {
        setOutputFormat("MP3");
        setOutput("Audio");
    }

    function handleFile(selectedFile) {
        if (!selectedFile) return;

        if (selectedFile.size > 500 * 1024 * 1024) {
            console.error("File too large");
            return;
        }

        setFile(selectedFile);
    }

    function handleDrop(e) {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files[0]);
    }

    function handleDragOver(e) {
        e.preventDefault();
        setIsDragging(true);
    }

    function handleDragLeave(e) {
        e.preventDefault();
        setIsDragging(false);
    }

    function setFileInformation(data) {
        setUploaded(true);
        setFileInfo(data);
        setFileType(data["codec_type"]);

        if (data["codec_type"] == "video") {
            setToVideo();
        } else {
            setToAudio();
        }
    }

    function toMB(size) {
        return (Number(size) / 1048576).toFixed(2);
    }

    function formatDuration(duration) {
        const totalSeconds = Math.floor(duration);

        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        if (hours > 0) {
            return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        }

        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    function toFPS(fps) {
        const [a, b] = fps.split("/").map(Number);

        return Math.round(a / b);
    }

    async function uploadFile() {
        if (!file) return;

        if (!uploading && !uploaded) {
            setUploading(true);

            const formData = new FormData();
            formData.append("file", file);

            await fetch(`${import.meta.env.VITE_API_URL}/fileinfo`, {
                method: "POST",
                body: formData
            })
                .then(response => response.json())
                .then(data => {
                    console.log(data);
                    setFileInformation(data);
                })
                .catch(console.error)
                .finally(() => setUploading(false));
        }
    }

    async function deleteFile() {
        if (!file || !uploaded) return;

        if (!deleting.current) {
            deleting.current = true;

            await fetch(`${import.meta.env.VITE_API_URL}/delete/${fileInfo["filename"]}`, {
                method: "DELETE"
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        setFile(null);
                        setFileInfo(null)
                        setUploaded(false);
                    }
                })
                .catch(console.error)
                .finally(() => deleting.current = false);
        }
    }

    async function convertToVideo(event) {
        event.preventDefault();

        if (!file || !uploaded || converting) return;

        setConverting(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/convert_video`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: fileInfo["filename"],
                    out_format: outputFormat.toLowerCase().trim(),
                    resolution: resolution,
                    frame_rate: fps,
                    encoding_preset: preset.toLowerCase(),
                }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => null);
                throw new Error(err?.detail ?? "Conversion failed");
            }

            const disposition = response.headers.get("Content-Disposition");
            const match = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
            const downloadName = match
                ? decodeURIComponent(match[1])
                : `converted.${outputFormat.toLowerCase().trim()}`;

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = downloadName;
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);

            setFile(null);
            setUploaded(false);
        } catch (error) {
            console.error(error);
        } finally {
            setConverting(false);
        }
    }

    async function convertToAudio(event) {
        event.preventDefault();

        if (!file || !uploaded || converting) return;

        setConverting(true);

        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/convert_audio`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: fileInfo["filename"],
                    out_format: outputFormat.toLowerCase().trim(),
                    bitrate: Number(bitrate),
                    sample_rate: Number(sampleRate),
                    channel: Number(audioChannel),
                }),
            });

            if (!response.ok) {
                const err = await response.json().catch(() => null);
                throw new Error(err?.detail ?? "Conversion failed");
            }

            const disposition = response.headers.get("Content-Disposition");
            const match = disposition?.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
            const downloadName = match
                ? decodeURIComponent(match[1])
                : `converted.${outputFormat.toLowerCase().trim()}`;

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = downloadName;
            document.body.appendChild(a);
            a.click();
            a.remove();

            window.URL.revokeObjectURL(url);

            setFile(null);
            setUploaded(false);
        } catch (error) {
            console.error(error);
        } finally {
            setConverting(false);
        }
    }

    return (
        <>
            <Navbar />
            <main>
                <section className="py-5 r-light-black-bg">
                    <div className="container">
                        <h1 className="r-white">Media Converter</h1>
                        <p className="r-light-grey">Configure your video and audio output settings.</p>
                        {!file ? (
                            <div
                                className="r-grey-bg rounded-4 p-3"
                                style={{
                                    border: "2px solid var(--r-glow-red)",
                                    opacity: isDragging ? 0.5 : 1
                                }}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                            >
                                <input
                                    type="file"
                                    ref={inputRef}
                                    accept=".mp4,.mov,.avi,.mkv,.webm,.mpg,.mp3,.wav,.ogg,.m4a,.aac,.flac"
                                    style={{ display: "none" }}
                                    onChange={(e) => {
                                        handleFile(e.target.files[0]);
                                        e.target.value = "";
                                    }}
                                />
                                <div className="text-center">
                                    <h1 className="r-red"><i className="bi bi-cloud-upload"></i></h1>
                                    <h5 className="r-white">Drop your file here here</h5>
                                    <p className="r-light-grey">or browse files from your device</p>
                                    <button className="r-btn" onClick={() => inputRef.current.click()}><i className="bi bi-file-earmark-play"></i> Choose File</button>
                                </div>
                                <hr className="my-3 r-white" />
                                <div className="d-flex justify-content-between">
                                    <p className="r-light-grey">Formats</p>
                                    <p className="r-white">MP4, MKV, MP3, etc...</p>
                                </div>
                                <div className="d-flex justify-content-between">
                                    <p className="r-light-grey mb-0">Maximum file size</p>
                                    <p className="r-white mb-0">500 MB</p>
                                </div>
                            </div>
                        ) : file && !uploaded ? (
                            <>
                                <div
                                    className="r-grey-bg rounded-4 p-3"
                                    style={{ border: "2px solid var(--r-glow-red)" }}
                                >
                                    <div className="d-flex justify-content-between align-items-center gap-2">
                                        <h1 className="r-red"><i className="bi bi-file-earmark-play"></i></h1>
                                        <div className="w-100 d-flex flex-column">
                                            <h5 className="r-white mb-0">{file.name}</h5>
                                            <p className="r-light-grey mb-0">{file.name.split(".").pop().toUpperCase()} File</p>
                                        </div>
                                        <h4 className="r-red" style={{ cursor: "pointer" }} onClick={() => setFile(null)}><i className="bi bi-trash"></i></h4>
                                    </div>
                                </div>
                                <div className="text-center mt-2">
                                    <button className="r-btn-green" onClick={uploadFile} disabled={uploading || uploaded}><i className="bi bi-upload"></i> {`${uploading ? "Uploading" : "Upload"}`}</button>
                                </div>
                            </>
                        ) : file && uploaded && (
                            <>
                                <div
                                    className="r-grey-bg rounded-4 p-3"
                                    style={{ border: "2px solid var(--r-glow-red)" }}
                                >
                                    {fileType == "video" ? (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center gap-2">
                                                <h3 className="r-red"><i className="bi bi-film"></i></h3>
                                                <div className="w-100 d-flex flex-column">
                                                    <h5 className="r-white mb-0">{fileInfo["filename"]}</h5>
                                                    <p className="r-light-grey mb-0">{fileInfo["filename"].split(".").pop().toUpperCase()} Video File</p>
                                                </div>
                                                <h4 className="r-red" style={{ cursor: "pointer" }} onClick={deleteFile}><i className="bi bi-trash"></i></h4>
                                            </div>
                                            <hr className="r-white my-4" />
                                            <table>
                                                <thead>
                                                    <tr>
                                                        <th className="r-white">Property</th>
                                                        <th className="r-white">Value</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="r-white">File size</td>
                                                        <td className="r-light-grey">{toMB(fileInfo["file_size"])} MB</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Duration</td>
                                                        <td className="r-light-grey">{formatDuration(fileInfo["duration"])}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Resolution</td>
                                                        <td className="r-light-grey">{`${fileInfo["width"]} x ${fileInfo["height"]}`}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Frame rate</td>
                                                        <td className="r-light-grey">{toFPS(fileInfo["fps"])} FPS</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </>
                                    ) : fileType == "audio" && (
                                        <>
                                            <div className="d-flex justify-content-between align-items-center gap-2">
                                                <h3 className="r-red"><i className="bi bi-vinyl"></i></h3>
                                                <div className="w-100 d-flex flex-column">
                                                    <h5 className="r-white mb-0">{fileInfo["filename"]}</h5>
                                                    <p className="r-light-grey mb-0">{fileInfo["filename"].split(".").pop().toUpperCase()} Audio File</p>
                                                </div>
                                                <h4 className="r-red" style={{ cursor: "pointer" }} onClick={deleteFile}><i className="bi bi-trash"></i></h4>
                                            </div>
                                            <hr className="r-white my-4" />
                                            <table>
                                                <thead>
                                                    <tr>
                                                        <th className="r-white">Property</th>
                                                        <th className="r-white">Value</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <tr>
                                                        <td className="r-white">File size</td>
                                                        <td className="r-light-grey">{toMB(fileInfo["file_size"])} MB</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Duration</td>
                                                        <td className="r-light-grey">{formatDuration(fileInfo["duration"])}</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Audio bitrate</td>
                                                        <td className="r-light-grey">{Math.round(Number(fileInfo["bitrate"]) / 1000)} kbps</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Sample rate</td>
                                                        <td className="r-light-grey">{fileInfo["sample_rate"]} Hz</td>
                                                    </tr>
                                                    <tr>
                                                        <td className="r-white">Audio channel</td>
                                                        <td className="r-light-grey">{fileInfo["channel"]}</td>
                                                    </tr>
                                                </tbody>
                                            </table>
                                        </>
                                    )}
                                </div>
                            </>
                        )}
                        <h3 className="r-white my-3">Output settings:</h3>
                        <div className="row g-2">
                            <div className="col-6">
                                <div className={`btn-cont${output == "Video" ? "-selected" : ""} text-center`} onClick={setToVideo}>
                                    <h5 className={`${output == "Video" ? "r-glow-red" : "r-light-grey"}`}><i className="bi bi-camera-video"></i></h5>
                                    <h5 className={`mb-0 ${output == "Video" ? "r-glow-red" : "r-light-grey"}`}>Video</h5>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className={`btn-cont${output == "Audio" ? "-selected" : ""} text-center`} onClick={setToAudio}>
                                    <h5 className={`${output == "Audio" ? "r-glow-red" : "r-light-grey"}`}><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className={`mb-0 ${output == "Audio" ? "r-glow-red" : "r-light-grey"}`}>Audio</h5>
                                </div>
                            </div>
                        </div>
                        <p className="r-light-grey mt-2">Selected tab: {output} settings</p>
                        <h3 className="r-white my-3">{output} settings:</h3>
                        {output == "Video" ? (
                            <form onSubmit={convertToVideo}>
                                <h5 className="r-white">1.Output format</h5>
                                <div className="row g-2">
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "MP4" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("MP4")}>
                                            <h4 className={`mb-0 ${outputFormat == "MP4" ? "r-glow-red" : "r-light-grey"}`}>MP4</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "MOV" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("MOV")}>
                                            <h4 className={`mb-0 ${outputFormat == "MOV" ? "r-glow-red" : "r-light-grey"}`}>MOV</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "AVI" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("AVI")}>
                                            <h4 className={`mb-0 ${outputFormat == "AVI" ? "r-glow-red" : "r-light-grey"}`}>AVI</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "MKV" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("MKV")}>
                                            <h4 className={`mb-0 ${outputFormat == "MKV" ? "r-glow-red" : "r-light-grey"}`}>MKV</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "WEBM" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("WEBM")}>
                                            <h4 className={`mb-0 ${outputFormat == "WEBM" ? "r-glow-red" : "r-light-grey"}`}>WEBM</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "MPG" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("MPG")}>
                                            <h4 className={`mb-0 ${outputFormat == "MPG" ? "r-glow-red" : "r-light-grey"}`}>MPG</h4>
                                        </div>
                                    </div>
                                </div>
                                <h5 className="r-white my-3">2.Resolution</h5>
                                <div className="row g-2">
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "Original" ? "-selected" : ""}`} onClick={() => setResolution("Original")}>
                                            <h4 className={`mb-0 ${resolution == "Original" ? "r-glow-red" : "r-light-grey"}`}>Original</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "4K" ? "-selected" : ""}`} onClick={() => setResolution("4K")}>
                                            <h4 className={`mb-0 ${resolution == "4K" ? "r-glow-red" : "r-light-grey"}`}>4K</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "1440p" ? "-selected" : ""}`} onClick={() => setResolution("1440p")}>
                                            <h4 className={`mb-0 ${resolution == "1440p" ? "r-glow-red" : "r-light-grey"}`}>1440p</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "1080p" ? "-selected" : ""}`} onClick={() => setResolution("1080p")}>
                                            <h4 className={`mb-0 ${resolution == "1080p" ? "r-glow-red" : "r-light-grey"}`}>1080p</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "720p" ? "-selected" : ""}`} onClick={() => setResolution("720p")}>
                                            <h4 className={`mb-0 ${resolution == "720p" ? "r-glow-red" : "r-light-grey"}`}>720p</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "480p" ? "-selected" : ""}`} onClick={() => setResolution("480p")}>
                                            <h4 className={`mb-0 ${resolution == "480p" ? "r-glow-red" : "r-light-grey"}`}>480p</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "360p" ? "-selected" : ""}`} onClick={() => setResolution("360p")}>
                                            <h4 className={`mb-0 ${resolution == "360p" ? "r-glow-red" : "r-light-grey"}`}>360p</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className={`btn-cont${resolution == "144p" ? "-selected" : ""}`} onClick={() => setResolution("144p")}>
                                            <h4 className={`mb-0 ${resolution == "144p" ? "r-glow-red" : "r-light-grey"}`}>144p</h4>
                                        </div>
                                    </div>
                                </div>
                                <h5 className="r-white my-3">3.Frame rate (FPS)</h5>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="Original" checked={fps == "Original"} onChange={(e) => setFps(e.target.value)} /> Original
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="24" checked={fps == "24"} onChange={(e) => setFps(e.target.value)} /> 24 FPS
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="25" checked={fps == "25"} onChange={(e) => setFps(e.target.value)} /> 25 FPS
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="30" checked={fps == "30"} onChange={(e) => setFps(e.target.value)} /> 30 FPS
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="50" checked={fps == "50"} onChange={(e) => setFps(e.target.value)} /> 50 FPS
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="fps" value="60" checked={fps == "60"} onChange={(e) => setFps(e.target.value)} /> 60 FPS
                                </label>
                                <h5 className="r-white my-3">4.Encoding preset</h5>
                                <label className="radio r-white">
                                    <input type="radio" name="preset" value="Ultrafast" checked={preset == "Ultrafast"} onChange={(e) => setPreset(e.target.value)} /> Ultrafast
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="preset" value="Fast" checked={preset == "Fast"} onChange={(e) => setPreset(e.target.value)} /> Fast
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="preset" value="Medium" checked={preset == "Medium"} onChange={(e) => setPreset(e.target.value)} /> Medium
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="preset" value="Slow" checked={preset == "Slow"} onChange={(e) => setPreset(e.target.value)} /> Slow
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="preset" value="Very Slow" checked={preset == "Very Slow"} onChange={(e) => setPreset(e.target.value)} /> Very Slow
                                </label>
                                <button type="submit" disabled={!uploaded || converting} className="r-btn w-100 mt-4">
                                    {converting ? (
                                        <>Converting</>
                                    ) : (
                                        <><i className="bi bi-arrow-repeat"></i> Start Conversion</>
                                    )}
                                </button>
                            </form>
                        ) : output == "Audio" && (
                            <form onSubmit={convertToAudio}>
                                <h5 className="r-white">1.Audio codec</h5>
                                <div className="row g-2">
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "MP3" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("MP3")}>
                                            <h4 className={`mb-0 ${outputFormat == "MP3" ? "r-glow-red" : "r-light-grey"}`}>MP3</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "WAV" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("WAV")}>
                                            <h4 className={`mb-0 ${outputFormat == "WAV" ? "r-glow-red" : "r-light-grey"}`}>WAV</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "OGG" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("OGG")}>
                                            <h4 className={`mb-0 ${outputFormat == "OGG" ? "r-glow-red" : "r-light-grey"}`}>OGG</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "M4A" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("M4A")}>
                                            <h4 className={`mb-0 ${outputFormat == "M4A" ? "r-glow-red" : "r-light-grey"}`}>M4A</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "AAC" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("AAC")}>
                                            <h4 className={`mb-0 ${outputFormat == "AAC" ? "r-glow-red" : "r-light-grey"}`}>AAC</h4>
                                        </div>
                                    </div>
                                    <div className="col-4">
                                        <div className={`btn-cont${outputFormat == "FLAC" ? "-selected" : ""} text-center`} onClick={() => setOutputFormat("FLAC")}>
                                            <h4 className={`mb-0 ${outputFormat == "FLAC" ? "r-glow-red" : "r-light-grey"}`}>FLAC</h4>
                                        </div>
                                    </div>
                                </div>
                                <h5 className="r-white my-3">2.Audio bitrate</h5>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="64" checked={bitrate == "64"} onChange={(e) => setBitrate(e.target.value)} /> 64 kbps
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="96" checked={bitrate == "96"} onChange={(e) => setBitrate(e.target.value)} /> 96 kbps
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="128" checked={bitrate == "128"} onChange={(e) => setBitrate(e.target.value)} /> 128 kbps
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="160" checked={bitrate == "160"} onChange={(e) => setBitrate(e.target.value)} /> 160 kbps
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="192" checked={bitrate == "192"} onChange={(e) => setBitrate(e.target.value)} /> 192 kbps
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="bit" value="256" checked={bitrate == "256"} onChange={(e) => setBitrate(e.target.value)} /> 256 kbps
                                </label>
                                <h5 className="r-white my-3">3.Sample rate</h5>
                                <label className="radio r-white">
                                    <input type="radio" name="srate" value="22050" checked={sampleRate == "22050"} onChange={(e) => setSampleRate(e.target.value)} /> 22050 Hz
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="srate" value="32000" checked={sampleRate == "32000"} onChange={(e) => setSampleRate(e.target.value)} /> 32000 Hz
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="srate" value="44100" checked={sampleRate == "44100"} onChange={(e) => setSampleRate(e.target.value)} /> 44100 Hz
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="srate" value="48000" checked={sampleRate == "48000"} onChange={(e) => setSampleRate(e.target.value)} /> 44800 Hz
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="srate" value="96000" checked={sampleRate == "96000"} onChange={(e) => setSampleRate(e.target.value)} /> 96000 Hz
                                </label>
                                <h5 className="r-white my-3">4.Audio channel</h5>
                                <label className="radio r-white">
                                    <input type="radio" name="channel" value="0" checked={audioChannel == "0"} onChange={(e) => setAudioChannel(e.target.value)} /> Original
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="channel" value="1" checked={audioChannel == "1"} onChange={(e) => setAudioChannel(e.target.value)} /> Mono
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="channel" value="2" checked={audioChannel == "2"} onChange={(e) => setAudioChannel(e.target.value)} /> Stereo
                                </label>
                                <label className="radio r-white">
                                    <input type="radio" name="channel" value="6" checked={audioChannel == "6"} onChange={(e) => setAudioChannel(e.target.value)} /> 5.1 Surround
                                </label>
                                <button type="submit" disabled={!uploaded || converting} className="r-btn w-100 mt-4">
                                    {converting ? (
                                        <>Converting</>
                                    ) : (
                                        <><i className="bi bi-arrow-repeat"></i> Start Conversion</>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
}

export default Converter