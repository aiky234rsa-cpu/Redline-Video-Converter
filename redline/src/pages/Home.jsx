import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

import "./Home.css";

function Home() {
    document.title = "Redline";

    return (
        <>
            <Navbar />
            <main>
                <section className="py-5 r-light-black-bg">
                    <div className="container">
                        <div className="text-center">
                            <h6 className="r-glow-red">VIDEO CONVERTER / 001</h6>
                            <h1 className="my-2 r-white">Convert medias. <span className="r-red">Your way.</span></h1>
                            <p className="r-light-grey">Fast, simple and reliable video and audio conversion. Change formats without complicated software.</p>
                            <div className="r-grey-bg rounded-4 p-3" style={{ border: "2px solid var(--r-glow-red)" }}>
                                <div className="text-center">
                                    <h1 className="r-red"><i className="bi bi-cloud-upload"></i></h1>
                                    <h5 className="r-white">Drop your file here here</h5>
                                    <p className="r-light-grey">or browse files from your device</p>
                                    <button className="r-btn"><i className="bi bi-file-earmark-play"></i> Choose File</button>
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
                        </div>
                    </div>
                </section>
                <section className="py-5 r-black-bg">
                    <div className="container">
                        <h6 className="r-glow-red">SUPPORTED FORMATS / 002</h6>
                        <h1 className="r-white my-2">One converter. Multiple <span className="r-red">formats</span>.</h1>
                        <p className="r-light-grey mb-5">Convert your videos into formats compatible with your favorite devices and platforms.</p>
                        <h3 className="r-white">Video formats:</h3>
                        <div className="row gx-lg-5 g-3 mb-5">
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">MP4</h5>
                                    <p className="r-light-grey mb-0">Universal video</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">MOV</h5>
                                    <p className="r-light-grey mb-0">Apple Quicktime video</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">AVI</h5>
                                    <p className="r-light-grey mb-0">Audio Video Interleave</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">MKV</h5>
                                    <p className="r-light-grey mb-0">Matroska media container</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">WEBM</h5>
                                    <p className="r-light-grey mb-0">Web-optimized video format</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-film"></i></h5>
                                    <h5 className="r-white">MPG</h5>
                                    <p className="r-light-grey mb-0">MPEG video</p>
                                </div>
                            </div>
                        </div>
                        <h3 className="r-white">Audio formats:</h3>
                        <div className="row gx-lg-5 g-3">
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">MP3</h5>
                                    <p className="r-light-grey mb-0">Universal audio</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">WAV</h5>
                                    <p className="r-light-grey mb-0">Uncompressed audio</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">OGG</h5>
                                    <p className="r-light-grey mb-0">Ogg multimedia container</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">M4A</h5>
                                    <p className="r-light-grey mb-0">MPEG-4 audio container</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">AAC</h5>
                                    <p className="r-light-grey mb-0">Advanced Audio Coding</p>
                                </div>
                            </div>
                            <div className="col-lg-4 col-6">
                                <div className="r-card">
                                    <h5 className="r-red"><i className="bi bi-music-note-beamed"></i></h5>
                                    <h5 className="r-white">FLAC</h5>
                                    <p className="r-light-grey mb-0">Lossless compressed audio</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="py-5 r-light-black-bg">
                    <div className="container">
                        <div className="text-center">
                            <h6 className="r-glow-red">FEATURES / 003</h6>
                            <h1 className="r-white mt-2 mb-5">Everything you <span className="r-red">need</span>. Nothing you <span className="r-red">don't</span>.</h1>
                        </div>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="r-card">
                                    <h4 className="r-red"><i className="bi bi-lightning"></i></h4>
                                    <h5 className="r-white">Fast conversion</h5>
                                    <p className="r-light-grey mb-0">Convert videos efficiently with a straightforward process.</p>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="r-card">
                                    <h4 className="r-red"><i className="bi bi-sliders"></i></h4>
                                    <h5 className="r-white">Custom settings</h5>
                                    <p className="r-light-grey mb-0">Choose output formats, resolutions and other settings.</p>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="r-card">
                                    <h4 className="r-red"><i className="bi bi-shield-check"></i></h4>
                                    <h5 className="r-white">Privacy focused</h5>
                                    <p className="r-light-grey mb-0">Clearly communicate how uploaded files are stored and handled.</p>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="r-card">
                                    <h4 className="r-red"><i className="bi bi-pc-display"></i></h4>
                                    <h5 className="r-white">Works Everywhere</h5>
                                    <p className="r-light-grey mb-0">A responsive interface for desktop, tablet and mobile.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="py-5 r-black-bg">
                    <div className="container">
                        <h6 className="r-glow-red">HOW IT WORKS / 004</h6>
                        <h1 className="r-white mt-2 mb-5"><span className="r-red">Three</span> steps. That's it.</h1>
                        <div className="d-flex justify-content-between align-items-center gap-4">
                            <h1 className="r-red"><i className="bi bi-cloud-upload"></i></h1>
                            <div className="w-100 d-flex flex-column">
                                <h5 className="r-white">01. Upload your video</h5>
                                <p className="r-light-grey">Select a video from your device or drag and drop it into the upload area.</p>
                            </div>
                        </div>
                        <div className="text-center my-4">
                            <h1 className="r-red"><i className="bi bi-arrow-down-circle"></i></h1>
                        </div>
                        <div className="d-flex justify-content-between align-items-center gap-4">
                            <h1 className="r-red"><i className="bi bi-sliders2"></i></h1>
                            <div className="w-100 d-flex flex-column">
                                <h5 className="r-white">02. Customize your output</h5>
                                <p className="r-light-grey">Choose your preferred format, resolution and conversion settings.</p>
                            </div>
                        </div>
                        <div className="text-center my-4">
                            <h1 className="r-red"><i className="bi bi-arrow-down-circle"></i></h1>
                        </div>
                        <div className="d-flex justify-content-between align-items-center gap-4">
                            <h1 className="r-red"><i className="bi bi-download"></i></h1>
                            <div className="w-100 d-flex flex-column">
                                <h5 className="r-white">03. Convert and download</h5>
                                <p className="r-light-grey">Start the conversion and download your finished video.</p>
                            </div>
                        </div>
                    </div>
                </section>
                <section className="r-dark-red-bg py-5">
                    <div className="container">
                        <div className="text-center">
                            <h1 className="r-glow-red"><i className="bi bi-film"></i></h1>
                            <h1 className="my-3 r-white">Ready to convert?</h1>
                            <p className="r-light-grey">Get your videos into the format you need. Simple, fast and straightforward.</p>
                            <a href="/converter"><button className="r-btn">Start Converting <i className="bi bi-arrow-right"></i></button></a>
                        </div>
                    </div>
                </section>
            </main>
            <Footer/>
        </>
    );
}

export default Home