import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Home from './app/Home';
import Register from './app/Register';
import Login from './app/Login';
import Signup from './app/Signup';
import AdminDashboard from './app/AdminDashboard';
import { getCurrentUser } from './lib/api';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const user = getCurrentUser();
  if (!user) return <Navigate to="/login" replace />;
  if (requireAdmin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/Register" element={
          <ProtectedRoute>
            <Register />
          </ProtectedRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute requireAdmin={true}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}
