import React from 'react';import{BrowserRouter,NavLink,Navigate,Route,Routes,useNavigate}from'react-router-dom';
import{useAuth}from'./Auth';
import{Login,Register,Profile}from'./pages/Accounts';
import{Spaces,Book,ManageSpaces}from'./pages/Spaces';
import{Mine,Approvals}from'./pages/Reservations';
import{Pay,PendingPayments,Receipt}from'./pages/Payments';
import{Reports}from'./pages/Reports';
import{OccupancyDay}from'./pages/OccupancyDay';
function Guard({children,role}){const{user}=useAuth();if(!user)return<Navigate to="/login" replace/>;if(role&&user.role!==role)return<Navigate to="/" replace/>;return children;}
function Layout(){const{user,logout}=useAuth();const navigate=useNavigate();return <>
  <header className="site-header"><div className="container d-flex align-items-center justify-content-between flex-wrap gap-2"><NavLink to="/" className="brand">WORK<span>HUB</span></NavLink><nav aria-label="Navegación principal" className="d-flex align-items-center flex-wrap gap-3">
  {user&&<><NavLink to="/spaces">Espacios</NavLink>{user.role==='member'&&<NavLink to="/mine">Mis reservas</NavLink>}{user.role==='admin'&&<><NavLink to="/admin/spaces">Administrar espacios</NavLink><NavLink to="/admin/approvals">Solicitudes</NavLink><NavLink to="/admin/payments">Pagos</NavLink><NavLink to="/admin/occupancy">Ocupación diaria</NavLink><NavLink to="/admin/reports">Reportes</NavLink></>}<NavLink to="/profile">Mi perfil</NavLink><button onClick={()=>{logout();navigate('/login')}} className="btn btn-sm btn-outline-light">Salir</button></>}
  {!user&&<><NavLink to="/login">Ingresar</NavLink><NavLink to="/register">Registrarme</NavLink></>}</nav></div></header>
  <main className="container py-4"><Routes><Route path="/" element={<Navigate to={user?'/spaces':'/login'} replace/>}/><Route path="/login" element={<Login/>}/><Route path="/register" element={<Register/>}/><Route path="/profile" element={<Guard><Profile/></Guard>}/><Route path="/spaces" element={<Guard><Spaces/></Guard>}/><Route path="/book/:id" element={<Guard role="member"><Book/></Guard>}/><Route path="/mine" element={<Guard role="member"><Mine/></Guard>}/><Route path="/pay/:id" element={<Guard role="member"><Pay/></Guard>}/><Route path="/receipt/:id" element={<Guard><Receipt/></Guard>}/><Route path="/admin/spaces" element={<Guard role="admin"><ManageSpaces/></Guard>}/><Route path="/admin/approvals" element={<Guard role="admin"><Approvals/></Guard>}/><Route path="/admin/payments" element={<Guard role="admin"><PendingPayments/></Guard>}/><Route path="/admin/reports" element={<Guard role="admin"><Reports/></Guard>}/><Route path="/admin/occupancy" element={<Guard role="admin"><OccupancyDay/></Guard>}/><Route path="*" element={<div className="alert alert-warning">Página no encontrada.</div>}/></Routes></main>
  <footer className="container text-secondary text-center small py-4">WORKHUB · Análisis y Diseño de Sistemas 1 · EVD 2026</footer>
  </>}
export default function App(){return<BrowserRouter><Layout/></BrowserRouter>}
