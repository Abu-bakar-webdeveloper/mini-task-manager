import React, {useEffect} from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthProvider.jsx'; // Updated import
import { useAuth } from './hooks/useAuth.js';
import Login from './components/Auth/Login.jsx';
import Signup from './components/Auth/Signup.jsx';
import ProjectList from './components/Project/ProjectList.jsx';
import ProjectForm from './components/Project/ProjectForm.jsx';
import ProjectDetails from './components/Project/ProjectDetails.jsx';
import Navbar from './components/Layout/Navbar.jsx';
import { initSocket } from './services/socket.js';


const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return !user ? children : <Navigate to="/projects" replace />;
};


function AppContent() {
  const { user } = useAuth();

  // Initialize socket connection - fix dependency
  useEffect(() => {
    // Only initialize socket if user exists
    if (user) {
      console.log('🔌 Initializing socket for user:', user.id);
      const socket = initSocket();

      return () => {
        console.log('🧹 Cleaning up socket on component unmount');
        // Don't disconnect completely, just remove listeners if needed
        // Or use disconnectSocket() if you want full cleanup
        socket.off(); // Remove all listeners
      };
    }
  }, [user]);

  return (
    <div className="App">
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />
        <Route path="/signup" element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        } />
        <Route path="/projects" element={
          <ProtectedRoute>
            <ProjectList />
          </ProtectedRoute>
        } />
        <Route path="/projects/new" element={
          <ProtectedRoute>
            <ProjectForm />
          </ProtectedRoute>
        } />
        <Route path="/projects/:id" element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/projects" />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppContent />
      </Router>
    </AuthProvider>
  );
}

export default App;