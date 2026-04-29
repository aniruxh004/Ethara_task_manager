import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import AdminDashboard from "./pages/AdminDashboard";
import MemberDashboard from "./pages/MemberDashboard";

const Shell = () => {
  const { user, loading, logout } = useAuth();

  if (loading) {
    return (
      <main className="center-screen">
        <div className="loader"></div>
      </main>
    );
  }

  if (!user) return <AuthPage />;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">taskVisor</p>
          <h1>{user.role === "admin" ? "Admin workspace" : "Member workspace"}</h1>
        </div>
        <div className="profile-pill">
          <span>{user.name}</span>
          <strong>{user.role}</strong>
          <button className="ghost-button" onClick={logout}>Logout</button>
        </div>
      </header>
      {user.role === "admin" ? <AdminDashboard /> : <MemberDashboard />}
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <Shell />
  </AuthProvider>
);

export default App;
