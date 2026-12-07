import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import AppLayout from "./components/AppLayout";
import ProtectedRoute from './components/ProtectedRoute'
import { PlayerProvider } from './player/PlayerContext'
import AuthPage from './pages/AuthPage'
import LibraryPage from './pages/LibraryPage'
import PlaylistDetailPage from './pages/PlaylistDetailPage'
import PlaylistsPage from './pages/PlaylistsPage'
import './App.css'

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          {/* suas rotas existentes */}
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}
