import { NavLink, useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          <span className="brand-mark">
            <span style={{ height: '40%' }} />
            <span style={{ height: '70%' }} />
            <span style={{ height: '100%' }} />
            <span style={{ height: '55%' }} />
          </span>
          Pulse
        </div>
        <div className="nav-links">
          <NavLink to="/" className="nav-link" end>
            Dashboard
          </NavLink>
          <NavLink to="/insights" className="nav-link">
            Insights
          </NavLink>
          {user && <span className="nav-link">{user.username}</span>}
          <button className="nav-link logout" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
}
