import { useState } from "react";
import Home from "./pages/Home";
import BookTicket from "./pages/BookTicket";
import Login from "./pages/Login";
import ManageTickets from "./pages/ManageTickets";
import AdminLogin from "./pages/AdminLogin";

const getSavedUser = () => {
  try {
    return JSON.parse(localStorage.getItem("skycheck_user")) || null;
  } catch {
    return null;
  }
};

function App() {
  const [activePage, setActivePage] = useState("home");
  const [autoSearchPNR, setAutoSearchPNR] = useState(null);

  const handleNavigateToCheck = (bookingCode, fullName) => {
    setAutoSearchPNR({ bookingCode, fullName });
    setActivePage("home");
  };

  return (
    <div>
      {activePage === "home" ? (
        <Home
          activePage={activePage}
          onNavigate={setActivePage}
          autoSearchPNR={autoSearchPNR}
          onClearAutoSearch={() => setAutoSearchPNR(null)}
        />
      ) : activePage === "book" ? (
        <BookTicket
          activePage={activePage}
          onNavigate={setActivePage}
          onNavigateToCheck={handleNavigateToCheck}
        />
      ) : activePage === "admin-login" ? (
        <AdminLogin onNavigate={setActivePage} />
      ) : activePage === "manage" ? (
        getSavedUser()?.role === "admin" ? (
          <ManageTickets onNavigate={setActivePage} />
        ) : (
          <Login onNavigate={setActivePage} />
        )
      ) : (
        <Login onNavigate={setActivePage} />
      )}
    </div>
  );
}

export default App;
