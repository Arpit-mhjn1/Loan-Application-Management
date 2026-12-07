import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import ApplyLoan from './pages/ApplyLoan';
import MyApplications from './pages/MyApplications';
import EmiCalculator from './pages/EmiCalculator';
import Notifications from './pages/Notifications';
import AdminDashboard from './pages/AdminDashboard';
import AdminApplications from './pages/AdminApplications';
import AdminReports from './pages/AdminReports';
import { AmbientBackdrop } from './components/Polymorphic';
import SiteFooter from './components/SiteFooter';
import './index.css';

function App() {
  return (
    <Router>
      <AmbientBackdrop />
      <main className="app-shell">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<UserDashboard />} />
          <Route path="/apply" element={<ApplyLoan />} />
          <Route path="/applications" element={<MyApplications />} />
          <Route path="/calculator" element={<EmiCalculator />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/applications" element={<AdminApplications />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Routes>
        <SiteFooter />
      </main>
    </Router>
  );
}

export default App;
