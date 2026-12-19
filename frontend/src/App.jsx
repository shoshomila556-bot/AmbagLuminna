import { useEffect, useState } from "react";
import LoginView from "./components/LoginView";
import TrackerDashboard from "./components/TrackerDashboard";
import "./index.css";

export default function App() {
  const [account, setAccount] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem("ambag_session");
    if (saved) {
      try {
        setAccount(JSON.parse(saved));
      } catch {
        localStorage.removeItem("ambag_session");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("ambag_session");
    setAccount(null);
  };

  if (!account) {
    return <LoginView onSuccess={setAccount} />;
  }

  return <TrackerDashboard account={account} onLogout={handleLogout} />;
}