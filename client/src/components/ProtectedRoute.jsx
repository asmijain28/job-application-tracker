import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from './Spinner.jsx';

/** Only renders its child pages for logged-in users; others go to /login. */
export default function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Checking your session…" />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}

/** The opposite: logged-in users don't need the login/register pages. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner label="Checking your session…" />;
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
