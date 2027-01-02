import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import './App.css';

import Home from './pages/Home';
import Play from './pages/Play';
import Upload from './pages/Upload';
//import Results from './pages/Results';

function App() {
    return (
        <BrowserRouter>
            <nav className="navbar" aria-label="Primary navigation">
                <NavLink to="/" end className="nav-brand">
                    KeyFlow
                </NavLink>

                <div className="nav-links">
                    <NavLink to="/" end className="nav-link">
                        Home
                    </NavLink>
                    <NavLink to="/play" className="nav-link">
                        Play
                    </NavLink>
                    <NavLink to="/upload" className="nav-link">
                        Upload
                    </NavLink>
                </div>
            </nav>

            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/play" element={<Play />} />
                <Route path="/upload" element={<Upload />} />
                {/* <Route path="/results" element={<Results />} /> */}
                <Route path="*" element={<Home />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;