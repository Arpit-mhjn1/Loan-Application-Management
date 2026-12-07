import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, LogOut, PlusCircle, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function UserDashboard() {
  const [user, setUser] = useState(null);
  const [applications, setApplications] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  // Form State
  const [amount, setAmount] = useState('');
  const [income, setIncome] = useState('');
  const [type, setType] = useState('Personal');
  const [aadhar, setAadhar] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      navigate('/login');
      return;
    }
    const userData = JSON.parse(stored);
    setUser(userData);
    fetchApplications(userData.id);
  }, [navigate]);

  const fetchApplications = async (userId) => {
    try {
      const res = await fetch(`http://localhost:8080/api/loans/user/${userId}`);
      if (res.ok) {
        const data = await res.json();
        setApplications(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (parseFloat(amount) > parseFloat(income) * 20) {
      alert('Loan amount cannot exceed 20x monthly income.');
      return;
    }

    const app = {
      userId: user.id,
      fullName: user.fullName,
      dob: '2000-01-01',
      loanAmount: parseFloat(amount),
      monthlyIncome: parseFloat(income),
      loanType: type,
      panAadhar: aadhar,
      status: 'PENDING'
    };

    try {
      const res = await fetch('http://localhost:8080/api/loans/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(app)
      });
      if (res.ok) {
        alert('Application submitted successfully!');
        setShowForm(false);
        fetchApplications(user.id);
        setAmount(''); setIncome(''); setAadhar('');
      } else {
        alert('Failed to submit application');
      }
    } catch (err) {
      alert('Network error');
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'APPROVED': return <CheckCircle size={20} color="var(--accent-color)" />;
      case 'REJECTED': return <XCircle size={20} color="var(--danger-color)" />;
      default: return <Clock size={20} color="var(--primary-color)" />;
    }
  };

  if (!user) return null;

  return (
    <div>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h2 style={{ margin: 0 }}>Welcome back, {user.fullName}</h2>
          <p style={{ margin: 0 }}>Manage your loan applications here</p>
        </div>
        <button onClick={handleLogout} className="btn" style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
          <LogOut size={18} style={{ marginRight: '8px' }} /> Logout
        </button>
      </header>

      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
        {/* Sidebar Actions */}
        <div style={{ flex: '1', minWidth: '300px' }}>
          <div className="glass-card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <PlusCircle size={20} color="var(--primary-color)" /> Apply for Loan
            </h3>
            <p style={{ marginBottom: '1.5rem' }}>Need financial assistance? Start a new loan application now.</p>
            <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" style={{ width: '100%' }}>
              {showForm ? 'Cancel Application' : 'Start Application'}
            </button>
          </div>

          {showForm && (
            <div className="glass-card" style={{ animation: 'fade-in var(--transition-fast)' }}>
              <form onSubmit={handleSubmitApplication}>
                <div className="form-group">
                  <label className="form-label">Loan Type</label>
                  <select className="form-input" value={type} onChange={e => setType(e.target.value)}>
                    <option>Personal</option>
                    <option>Home</option>
                    <option>Education</option>
                    <option>Business</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Loan Amount</label>
                  <input type="number" className="form-input" value={amount} onChange={e => setAmount(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Monthly Income</label>
                  <input type="number" className="form-input" value={income} onChange={e => setIncome(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">PAN/Aadhar Number</label>
                  <input type="text" className="form-input" value={aadhar} onChange={e => setAadhar(e.target.value)} required />
                </div>
                <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>Submit</button>
              </form>
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <div style={{ flex: '2', minWidth: '400px' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
            <FileText size={20} color="var(--primary-color)" /> My Applications
          </h3>
          
          <div style={{ display: 'grid', gap: '1rem' }}>
            {applications.length === 0 ? (
              <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                You have not submitted any applications yet.
              </div>
            ) : (
              applications.map(app => (
                <div key={app.id} className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{app.loanType} Loan</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Amount: ${app.loanAmount.toLocaleString()}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {getStatusIcon(app.status)}
                    <span style={{ 
                      fontWeight: '500', 
                      color: app.status === 'APPROVED' ? 'var(--accent-color)' : app.status === 'REJECTED' ? 'var(--danger-color)' : 'var(--primary-color)' 
                    }}>
                      {app.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
