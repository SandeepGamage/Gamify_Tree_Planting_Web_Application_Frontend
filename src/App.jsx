import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import UserDashboard from './pages/dashboard/UserDashboard';
import TreeAction from './pages/tree-management/TreeAction';
import TreeTracking from './pages/tree-management/TreeTracking';
import './App.css';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <main className="flex-1">
          <Routes>
            {/* Direct all traffic to the consolidated User Dashboard */}
            <Route path="/" element={<UserDashboard />} />
            <Route path="/dashboard/user" element={<UserDashboard />} />
            
            <Route path="/tree-management">
              <Route path="action" element={<TreeAction />} />
              <Route path="tracking" element={<TreeTracking />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
