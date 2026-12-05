import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { ReadingPreferences } from './ReadingPreferences';

export const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  const toggleMenu = () => setIsOpen((prev) => !prev);

  return (
    <>
      <a className="skip" href="#main">
        Saltar al contenido
      </a>

      <header className="sitehead" onKeyDown={(event) => {
        if (event.key === 'Escape' && isOpen) {
          setIsOpen(false);
          toggleRef.current?.focus();
        }
      }}>
        <div className="container headinner">
          <Link to="/" className="brand">
            <img
              src="/assets/logo.png"
              width="50"
              height="52"
              alt="Escudo de Santa María"
            />
            <span>
              <strong>Santa María</strong>
              <small>Reyna de los Ángeles</small>
            </span>
          </Link>

          <button
            id="menuToggle"
            className="menuToggle portal-menu-toggle"
            ref={toggleRef}
            type="button"
            aria-expanded={isOpen}
            aria-controls="siteNav"
            onClick={toggleMenu}
            aria-label={isOpen ? 'Cerrar menú principal' : 'Abrir menú principal'}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d={isOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 6h16M4 12h16M4 18h16'} strokeLinecap="round" />
            </svg>
            <span>Menú</span>
          </button>

          <nav
            id="siteNav"
            className={isOpen ? 'open' : ''}
            aria-label="Navegación principal"
          >
            <NavLink
              to="/"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Inicio
            </NavLink>
            <NavLink
              to="/institucion"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Nosotros
            </NavLink>
            <NavLink
              to="/inicial"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Inicial
            </NavLink>
            <NavLink
              to="/primaria"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Primaria
            </NavLink>
            <NavLink
              to="/secundaria"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Secundaria
            </NavLink>
            <NavLink
              to="/galeria"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Galería
            </NavLink>
            <NavLink
              to="/contacto"
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              Contacto
            </NavLink>
            <Link to="/intranet" className="navcta">Intranet</Link>
          </nav>
          <ReadingPreferences />
        </div>
      </header>
    </>
  );
};

