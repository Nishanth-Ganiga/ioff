import { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import Clubs from "./components/Clubs";
import AdminLogins from "./components/AdminLogins";
import AdminClubs from "./components/AdminClubs";
import Stadium from "./components/Stadium";
import RulesHub from "./components/RulesHub";
import BasicRules from "./components/BasicRules";
import AdminPlayers from "./components/AdminPlayers";
import PlayerRegistration from "./components/PlayerRegistration";
import { initAuth, getSession } from "./lib/auth";
import { supabaseReady } from "./lib/supabase";

export default function App() {
  const [route, setRoute] = useState(window.location.hash);
  const [ready, setReady] = useState(!supabaseReady);

  useEffect(() => {
    const on = () => setRoute(window.location.hash);
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  useEffect(() => { if (supabaseReady) initAuth().catch(() => {}).finally(() => setReady(true)); }, []);
  useEffect(() => { document.querySelector(".page")?.scrollTo(0, 0); }, [route]);

  const session = ready ? getSession() : null;
  const isAdminPlayers = route.startsWith("#/admin/players");
  const isAdminClubs = route.startsWith("#/admin/clubs");
  const isAdminLogins = route === "#/admin/logins";
  const needsLogin = isAdminLogins || ["#/dashboard", "#/players", "#/stadium"].includes(route) || isAdminPlayers || isAdminClubs;

  let view;
  if (!supabaseReady) view = <div className="login-page"><div className="login-card"><h1>Setup needed</h1><p className="form-sub">Supabase keys are missing. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (see supabase/SETUP.md).</p></div></div>;
  else if (!ready) view = <p className="status-note" style={{ paddingTop: 140 }}>Loading…</p>;
  else if (route === "#/clubs") view = <Clubs />;
  else if (route === "#/rules") view = <RulesHub />;
  else if (route === "#/rules/basic") view = <BasicRules />;
  else if (route === "#/login" || (needsLogin && !session)) view = <Login />;
  else if (route === "#/dashboard") view = <Dashboard />;
  else if (route === "#/players" && session.role === "club") view = <PlayerRegistration />;
  else if (route === "#/stadium" && session.role === "club") view = <Stadium />;
  else if (isAdminPlayers && session.role === "admin") view = <AdminPlayers clubId={route.split("/")[3]} />;
  else if (isAdminLogins && session.role === "admin") view = <AdminLogins />;
  else if (isAdminClubs && session.role === "admin") view = <AdminClubs clubId={route.split("/")[3]} />;
  else if (needsLogin) view = <Dashboard />;
  else view = <Hero />;

  return (
    <div className="app">
      <div className="site-bg">
        <div className="pitch-lines" />
        <div className="glow glow-green" />
        <div className="glow glow-gold" />
        <div className="grain" />
      </div>
      <Navbar />
      <main className="page">{view}</main>
    </div>
  );
}
