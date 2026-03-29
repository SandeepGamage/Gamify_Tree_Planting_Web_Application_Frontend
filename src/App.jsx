import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import PlantTree from './pages/tree-management/PlantTree';
import TreeCollection from './pages/tree-management/TreeCollection';
import TreeAnalytics from './pages/tree-management/TreeAnalytics';
import UserDashboard from './pages/dashboard/UserDashboard';
import AdminDashboard from './pages/dashboard/AdminDashboard';
import ProjectsPage from './pages/projects/ProjectsPage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Redirect root to user dashboard for now */}
            <Route path="/" element={<Navigate to="/dashboard/user" replace />} />
            
            <Route path="/dashboard">
              <Route path="user" element={<UserDashboard />} />
              <Route path="admin" element={<AdminDashboard />} />
            </Route>

            <Route path="/tree-management">
              <Route path="plant" element={<PlantTree />} />
              <Route path="collection" element={<TreeCollection />} />
              <Route path="analytics" element={<TreeAnalytics />} />
            </Route>

            <Route path="/projects" element={<ProjectsPage />} />

            {/* Fallback */}
            <Route path="*" element={
              <div className="flex flex-col items-center justify-center h-full py-20">
                <h1 className="text-4xl font-bold text-gray-900 leading-tight">404</h1>
                <p className="text-gray-500 mt-2">Page not found</p>
              </div>
            } />
          </Routes>
        </main>
        
        <footer className="bg-white border-t border-gray-100 py-8 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="text-sm text-gray-400">© 2026 EcoPlant. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
