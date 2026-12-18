import Navbar from "./components/Navbar";
import { useEffect, useState } from "react";
import Hero from "./components/Hero";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import AdminPlayers from "./components/AdminPlayers";
import Clubs from "./components/Clubs";
import AdminClubs from "./components/AdminClubs";
import Stadium from "./components/Stadium";
import RulesHub from "./components/RulesHub";
import BasicRules from "./components/BasicRules";
import PlayerRegistration from "./components/PlayerRegistration";
import { getSession } from "./lib/auth";

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  useEffect(() => {
    const on = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => { document.querySelector(".page")?.scrollTo(0, 0); }, [route]);
  const isLogin = route === "#/login";
  const session = getSession();
  const isDash = route === "#/dashboard";
  const isPlayers = route === "#/players";
  const isAdminClubs = route.startsWith("#/admin/clubs");
  const isAdminPlayers = route.startsWith("#/admin/players");
  const view =
    isDash && session ? <Dashboard /> :
    isPlayers && session?.role === "club" ? <PlayerRegistration /> :
    route === "#/stadium" && session?.role === "club" ? <Stadium /> :
    route === "#/clubs" ? <Clubs /> :
    isAdminClubs && session?.role === "admin" ? <AdminClubs clubId={route.split("/")[3]} /> :
    route === "#/rules" ? <RulesHub /> :
    route === "#/rules/basic" ? <BasicRules /> :
    isAdminPlayers && session?.role === "admin" ? <AdminPlayers clubId={route.split("/")[3]} /> :
    isLogin || isDash || isPlayers || route === "#/stadium" || isAdminPlayers || isAdminClubs ? <Login /> : <Hero />;

  return (
    <div className="app">
      <div className="site-bg">
        <div className="pitch-lines" />
        <div className="glow glow-green" />
        <div className="glow glow-gold" />
        <div className="grain" />
      </div>
      <Navbar />
      <main className="page">
        {view}
      </main>
    </div>
  );
}
