import { Routes, Route, Navigate } from "react-router-dom";
import Dropout from "./pages/Dropout";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import EventDetails from "./pages/EventDetails";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";
import Dashboard from "./pages/Dashboard";
import CreateEvent from "./pages/CreateEvent";
import JoinEvent from "./pages/JoinEvent";

import Draw from "./pages/Draw";
import Assignment from "./pages/Assignment";

import Wishlist from "./pages/Wishlist";
import Restrictions from "./pages/Restrictions";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">

      <Navbar />

      <div className="flex-1">

        <Routes>

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/events/:eventId"
  element={
    <ProtectedRoute>
      <EventDetails />
    </ProtectedRoute>
  }
/>
          <Route
  path="/events/:eventId/wishlist"
  element={
    <ProtectedRoute>
      <Wishlist />
    </ProtectedRoute>
  }
/>

<Route
  path="/events/:eventId/restrictions"
  element={
    <ProtectedRoute>
      <Restrictions />
    </ProtectedRoute>
  }
/>
<Route
  path="/events/:eventId/draw"
  element={
    <ProtectedRoute>
      <Draw />
    </ProtectedRoute>
  }
/>
<Route
  path="/events/:eventId/dropout"
  element={
    <ProtectedRoute>
      <Dropout />
    </ProtectedRoute>
  }
/>
<Route
  path="/events/:eventId/assignment"
  element={
    <ProtectedRoute>
      <Assignment />
    </ProtectedRoute>
  }
/>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/create"
            element={
              <ProtectedRoute>
                <CreateEvent />
              </ProtectedRoute>
            }
          />

          <Route
            path="/events/join"
            element={
              <ProtectedRoute>
                <JoinEvent />
              </ProtectedRoute>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </div>

      <Footer />

    </div>
  );
}