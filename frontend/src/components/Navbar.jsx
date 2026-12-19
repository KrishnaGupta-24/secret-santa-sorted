import { Link } from "react-router-dom";
import { Gift, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();

  return (
    <nav className="sticky top-0 z-50 border-b border-green-900/10 bg-[#FFFBF5]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">

        <Link to="/" className="flex items-center gap-3">
          <div className="bg-[#991B1B] p-2.5 rounded-xl">
            <Gift className="text-white" size={24} />
          </div>

          <div>
            <h1 className="text-lg sm:text-xl font-bold text-[#14532D]">
              Secret Santa
            </h1>
            <p className="text-xs text-[#991B1B] font-semibold tracking-widest">
              SORTED.
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link
                to="/dashboard"
                className="flex items-center gap-2 text-[#14532D] font-medium"
              >
                <LayoutDashboard size={18} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              <button
                onClick={async () => {
                  try {
                    await logout();
                  } catch (error) {
                    alert(error.message);
                  }
                }}
                className="flex items-center gap-2 bg-[#991B1B] text-white px-4 py-2.5 rounded-lg hover:bg-red-900 transition"
              >
                <LogOut size={18} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[#14532D] font-semibold px-2 sm:px-4 py-2"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="bg-[#991B1B] text-white px-4 sm:px-5 py-2.5 rounded-lg font-medium hover:bg-red-900 transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

      </div>
    </nav>
  );
}