import { Routes, Route, BrowserRouter } from "react-router"

import Home from "./pages/Home.jsx"
import Converter from "./pages/Converter.jsx"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/converter" element={<Converter/>}/>
      </Routes>
    </BrowserRouter>
  )
}

export default App
