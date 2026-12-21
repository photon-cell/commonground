import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import Home from './pages/Home';
import Community from './pages/Community';
import ProblemRadar from './pages/ProblemRadar';
import HelpExchange from './pages/HelpExchange';
import ResourceFinder from './pages/ResourceFinder';
import ImpactDashboard from './pages/ImpactDashboard';
import Notifications from './pages/Notifications';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="community" element={<Community />} />
          <Route path="problem-radar" element={<ProblemRadar />} />
          <Route path="help-exchange" element={<HelpExchange />} />
          <Route path="resources" element={<ResourceFinder />} />
          <Route path="impact" element={<ImpactDashboard />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}