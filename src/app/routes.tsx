import { createBrowserRouter } from "react-router";
import { lazy, Suspense } from "react";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home"; // eager: the landing page must not swap in under an already-rendered footer

const About = lazy(() => import("./pages/About").then(m => ({ default: m.About })));
const Services = lazy(() => import("./pages/Services").then(m => ({ default: m.Services })));
const ServiceDetail = lazy(() => import("./pages/ServiceDetail").then(m => ({ default: m.ServiceDetail })));
const Compliance = lazy(() => import("./pages/Compliance").then(m => ({ default: m.Compliance })));
const Careers = lazy(() => import("./pages/Careers").then(m => ({ default: m.Careers })));
const Contact = lazy(() => import("./pages/Contact").then(m => ({ default: m.Contact })));
const Privacy = lazy(() => import("./pages/Privacy").then(m => ({ default: m.Privacy })));
const Terms = lazy(() => import("./pages/Terms").then(m => ({ default: m.Terms })));
const LabourLawAssist = lazy(() => import("./pages/LabourLawAssist").then(m => ({ default: m.LabourLawAssist })));
const Industries = lazy(() => import("./pages/Industries").then(m => ({ default: m.Industries })));
const Clients = lazy(() => import("./pages/Clients").then(m => ({ default: m.Clients })));
const OurStory = lazy(() => import("./pages/OurStory").then(m => ({ default: m.OurStory })));
const Achievements = lazy(() => import("./pages/Achievements").then(m => ({ default: m.Achievements })));
const Faq = lazy(() => import("./pages/Faq").then(m => ({ default: m.Faq })));
const Login = lazy(() => import("./pages/Login").then(m => ({ default: m.Login })));
const Admin = lazy(() => import("./pages/Admin").then(m => ({ default: m.Admin })));
const NotFound = lazy(() => import("./pages/NotFound").then(m => ({ default: m.NotFound })));

function Wrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen" role="status" aria-label="Loading" />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  { path: "login", element: <Wrap><Login /></Wrap> },
  { path: "admin", element: <Wrap><Admin /></Wrap> },
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, element: <Wrap><Home /></Wrap> },
      { path: "about", element: <Wrap><About /></Wrap> },
      { path: "services", element: <Wrap><Services /></Wrap> },
      { path: "services/:slug", element: <Wrap><ServiceDetail /></Wrap> },
      { path: "industries", element: <Wrap><Industries /></Wrap> },
      { path: "clients", element: <Wrap><Clients /></Wrap> },
      { path: "our-story", element: <Wrap><OurStory /></Wrap> },
      { path: "achievements", element: <Wrap><Achievements /></Wrap> },
      { path: "faq", element: <Wrap><Faq /></Wrap> },
      { path: "compliance", element: <Wrap><Compliance /></Wrap> },
      { path: "careers", element: <Wrap><Careers /></Wrap> },
      { path: "assist", element: <Wrap><LabourLawAssist /></Wrap> },
      { path: "contact", element: <Wrap><Contact /></Wrap> },
      { path: "privacy", element: <Wrap><Privacy /></Wrap> },
      { path: "terms", element: <Wrap><Terms /></Wrap> },
      { path: "*", element: <Wrap><NotFound /></Wrap> },
    ],
  },
]);
