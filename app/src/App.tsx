import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Shell from './components/Layout/Shell';
import Home from './pages/Home';
import TrainerDashboard from './pages/TrainerDashboard';
import ParticipantView from './pages/ParticipantView';
import ProjectorView from './pages/ProjectorView';
import PrintView from './pages/PrintView';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/projector/:sessionId" element={<ProjectorView />} />
        <Route path="/print/:module" element={<PrintView />} />
        <Route element={<Shell />}>
          <Route path="/" element={<Home />} />
          <Route path="/trainer/:sessionId" element={<TrainerDashboard />} />
          <Route path="/join/:seatToken" element={<ParticipantView />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
