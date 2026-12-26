import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard/:view?" element={<Dashboard />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
