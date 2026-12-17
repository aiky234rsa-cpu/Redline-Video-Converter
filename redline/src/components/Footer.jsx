function Footer() {
    return(
        <footer className="r-black-bg py-4">
            <div className="container-fluid">
                <h3 className="r-white">REDLINE</h3>
                <p className="r-light-grey">A simple and powerful way to convert videos into the formats you need.</p>
                <hr className="r-white my-3" />
                <div className="row">
                    <div className="col-lg-3 col-6">
                        <h6 className="r-white">Tools</h6>
                        <ul>
                            <li><a href="#" className="r-link r-light-grey">Video Converter</a></li>
                            <li><a href="#" className="r-link r-light-grey">Video Compressor</a></li>
                            <li><a href="#" className="r-link r-light-grey">Format Guide</a></li>
                        </ul>
                    </div>
                    <div className="col-lg-3 col-6">
                        <h6 className="r-white">Company</h6>
                        <ul>
                            <li><a href="#" className="r-link r-light-grey">About us</a></li>
                            <li><a href="#" className="r-link r-light-grey">Contact</a></li>
                            <li><a href="#" className="r-link r-light-grey">FAQ</a></li>
                        </ul>
                    </div>
                    <div className="col-lg-3 col-6">
                        <h6 className="r-white">Support</h6>
                        <ul>
                            <li><a href="#" className="r-link r-light-grey">Help Center</a></li>
                            <li><a href="#" className="r-link r-light-grey">Supported formats</a></li>
                        </ul>
                    </div>
                    <div className="col-lg-3 col-6">
                        <h6 className="r-white">Legal</h6>
                        <ul>
                            <li><a href="#" className="r-link r-light-grey">Privacy Policy</a></li>
                            <li><a href="#" className="r-link r-light-grey">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <hr className="r-white my-3" />
                <div className="d-flex justify-content-between">
                    <p className="r-light-grey mb-0">© 2026 REDLINE. All rights reserved.</p>
                    <div className="d-flex flex-wrap gap-3">
                        <a href="#" className="r-link r-light-grey"><i className="bi bi-github"></i></a>
                        <a href="#" className="r-link r-light-grey"><i className="bi bi-linkedin"></i></a>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer