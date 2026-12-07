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
        <PlayerProvider>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/library" element={<LibraryPage />} />
                <Route path="/playlists" element={<PlaylistsPage />} />
                <Route path="/playlists/:id" element={<PlaylistDetailPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/library" replace />} />
          </Routes>
        </PlayerProvider>
      </AuthProvider>
    </HashRouter>
  )
}