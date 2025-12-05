import './App.css'
import { Route, Routes } from "react-router-dom";
import Navigation from './components/Navigation.jsx';
import MainPage from './pages/MainPage.jsx';
import MemberPage from './pages/MemberPage.jsx';
import TeamPage from './pages/TeamPage.jsx';
import TeamMemberPage from './pages/TeamMemberPage.jsx';

function App() {

  return (
    <>
      <Navigation />
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/members" element={<MemberPage />} />
        <Route path="/teams" element={<TeamPage />} />
        <Route path="/team-members" element={<TeamMemberPage />} />
      </Routes>
    </>
  )
}

export default App
