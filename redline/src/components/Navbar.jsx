import { useLocation } from "react-router";

import "./Navbar.css";

const paths = [
    "/",
    "/converter"
]

function Navbar() {
    const location = useLocation();

    function colorNavLink(pth) {
        const currentPath = paths.find(path => path === location.pathname);

        if (currentPath === pth) {
            return "nv-link-select";
        } else {
            return "nv-link";
        }
    }

    return (
        <nav className="navbar navbar-expand-lg r-black-bg py-2 sticky-top">
            <div className="container px-3 px-lg-5">
                <a href="/" className="navbar-brand logo">REDLINE</a>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavAltMarkup" aria-controls="navbarNavAltMarkup" aria-expanded="false" aria-label="Toggle navigation">
                    <i className="bi bi-list r-white"></i>
                </button>
                <div className="collapse navbar-collapse justify-content-end" id="navbarNavAltMarkup">
                    <ul className="navbar-nav">
                        <li className="nav-item"><a href="/" className={`nav-link ${colorNavLink("/")}`}><span>Home</span></a></li>
                        <li className="nav-item"><a href="/converter" className={`nav-link ${colorNavLink("/converter")}`}><span>Converter</span></a></li>
                        <li className="nav-item"><a href="#" className={`nav-link ${colorNavLink("/bro")}`}><span>Features</span></a></li>
                        <li className="nav-item"><a href="#" className={`nav-link ${colorNavLink("/bro")}`}><span>About</span></a></li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}

export default Navbar