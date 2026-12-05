import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';

type ContrastMode = 'standard' | 'high';
type TextSizeMode = 'normal' | 'large';
type SpacingMode = 'normal' | 'wide';

export const ReadingPreferences: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [contrast, setContrast] = useState<ContrastMode>(() => {
    return (sessionStorage.getItem('sm-v3-contrast') as ContrastMode) || 'standard';
  });
  const [textSize, setTextSize] = useState<TextSizeMode>(() => {
    return (sessionStorage.getItem('sm-v3-text') as TextSizeMode) || 'normal';
  });
  const [textSpacing, setTextSpacing] = useState<SpacingMode>(() => {
    return (sessionStorage.getItem('sm-v4-spacing') as SpacingMode) || 'normal';
  });
  const [highlightLinks, setHighlightLinks] = useState<boolean>(() => {
    return sessionStorage.getItem('sm-v4-links') === 'true';
  });
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    return sessionStorage.getItem('sm-v4-motion') === 'true';
  });
  const [statusMessage, setStatusMessage] = useState<string>('');

  const fabRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const firstOptionRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.dataset.contrast = contrast;
    sessionStorage.setItem('sm-v3-contrast', contrast);
  }, [contrast]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
    sessionStorage.setItem('sm-v3-text', textSize);
  }, [textSize]);

  useEffect(() => {
    document.documentElement.dataset.textSpacing = textSpacing;
    sessionStorage.setItem('sm-v4-spacing', textSpacing);
  }, [textSpacing]);

  useEffect(() => {
    document.documentElement.dataset.highlightLinks = String(highlightLinks);
    sessionStorage.setItem('sm-v4-links', String(highlightLinks));
  }, [highlightLinks]);

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = String(reducedMotion);
    sessionStorage.setItem('sm-v4-motion', String(reducedMotion));
  }, [reducedMotion]);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Focus management when drawer opens/closes
  useEffect(() => {
    if (isOpen) {
      wasOpenRef.current = true;
      closeBtnRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      fabRef.current?.focus();
    }
  }, [isOpen]);

  const closeDrawer = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Global Escape handler while drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDrawer();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  // Handle Escape and Tab trap inside drawer
  const handleDrawerKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }

    if (event.key === 'Tab' && drawerRef.current) {
      const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const toggleContrast = () => {
    const next = contrast === 'high' ? 'standard' : 'high';
    setContrast(next);
    setStatusMessage(
      next === 'high' ? 'Alto contraste activado.' : 'Contraste estándar activado.'
    );
  };

  const toggleTextSize = () => {
    const next = textSize === 'large' ? 'normal' : 'large';
    setTextSize(next);
    setStatusMessage(
      next === 'large' ? 'Texto ampliado activado.' : 'Tamaño de texto estándar activado.'
    );
  };

  const toggleTextSpacing = () => {
    const next = textSpacing === 'wide' ? 'normal' : 'wide';
    setTextSpacing(next);
    setStatusMessage(
      next === 'wide' ? 'Espaciado amplio de lectura activado.' : 'Espaciado de lectura estándar.'
    );
  };

  const toggleHighlightLinks = () => {
    const next = !highlightLinks;
    setHighlightLinks(next);
    setStatusMessage(
      next ? 'Resaltado de enlaces activado.' : 'Resaltado de enlaces desactivado.'
    );
  };

  const toggleReducedMotion = () => {
    const next = !reducedMotion;
    setReducedMotion(next);
    setStatusMessage(
      next ? 'Animaciones reducidas activadas.' : 'Animaciones estándar activadas.'
    );
  };

  const resetPreferences = () => {
    setContrast('standard');
    setTextSize('normal');
    setTextSpacing('normal');
    setHighlightLinks(false);
    setReducedMotion(false);
    setStatusMessage('Preferencias de accesibilidad restablecidas.');
    firstOptionRef.current?.focus();
  };

  const activeCount =
    (contrast === 'high' ? 1 : 0) +
    (textSize === 'large' ? 1 : 0) +
    (textSpacing === 'wide' ? 1 : 0) +
    (highlightLinks ? 1 : 0) +
    (reducedMotion ? 1 : 0);

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        id="accessibilityFab"
        className="a11y-fab"
        aria-label="Abrir opciones de accesibilidad"
        aria-expanded={isOpen}
        aria-controls="a11ySidebar"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="10" />
          <circle cx="12" cy="7.5" r="1.25" fill="currentColor" stroke="none" />
          <path d="M7.5 11.2c1.5-.4 3-.6 4.5-.6s3 .2 4.5.6" />
          <path d="M12 10.6v4.2" />
          <path d="M9.8 18.2 12 14.5l2.2 3.7" />
        </svg>
        {activeCount > 0 && (
          <span className="a11y-fab-badge" aria-hidden="true">
            {activeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="a11y-backdrop"
          aria-hidden="true"
          onClick={closeDrawer}
        />
      )}

      <aside
        ref={drawerRef}
        id="a11ySidebar"
        className={`a11y-drawer ${isOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="a11ySidebarTitle"
        hidden={!isOpen}
        onKeyDown={handleDrawerKeyDown}
      >
        <div className="a11y-drawer-header">
          <div>
            <span className="a11y-drawer-eyebrow">Configuración visual y motora</span>
            <h2 id="a11ySidebarTitle">Accesibilidad</h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="a11y-drawer-close"
            aria-label="Cerrar panel de accesibilidad"
            onClick={closeDrawer}
          >
            ✕
          </button>
        </div>

        <p className="a11y-drawer-intro">
          Personaliza la lectura y navegación del portal según tus necesidades.
        </p>

        <div className="a11y-drawer-options" role="group" aria-label="Opciones de accesibilidad">
          <button
            ref={firstOptionRef}
            type="button"
            id="contrastPreference"
            className="a11y-option-btn"
            aria-pressed={contrast === 'high'}
            onClick={toggleContrast}
          >
            <span className="a11y-option-title">Alto contraste</span>
            <span className="a11y-option-desc">
              Fondo negro con texto blanco y acentos en amarillo
            </span>
          </button>

          <button
            type="button"
            id="textPreference"
            className="a11y-option-btn"
            aria-pressed={textSize === 'large'}
            onClick={toggleTextSize}
          >
            <span className="a11y-option-title">Texto ampliado</span>
            <span className="a11y-option-desc">
              Aumenta el tamaño tipográfico y adapta el diseño a una columna
            </span>
          </button>

          <button
            type="button"
            id="spacingPreference"
            className="a11y-option-btn"
            aria-pressed={textSpacing === 'wide'}
            onClick={toggleTextSpacing}
          >
            <span className="a11y-option-title">Espaciado de lectura</span>
            <span className="a11y-option-desc">
              Amplía interlineado y separación entre letras y palabras
            </span>
          </button>

          <button
            type="button"
            id="linksPreference"
            className="a11y-option-btn"
            aria-pressed={highlightLinks}
            onClick={toggleHighlightLinks}
          >
            <span className="a11y-option-title">Resaltar enlaces</span>
            <span className="a11y-option-desc">
              Subraya y destaca todos los enlaces interactivos
            </span>
          </button>

          <button
            type="button"
            id="motionPreference"
            className="a11y-option-btn"
            aria-pressed={reducedMotion}
            onClick={toggleReducedMotion}
          >
            <span className="a11y-option-title">Reducir animaciones</span>
            <span className="a11y-option-desc">
              Desactiva transiciones y desplazamientos animados
            </span>
          </button>
        </div>

        <div className="a11y-drawer-actions">
          <button
            type="button"
            className="a11y-reset-btn"
            onClick={resetPreferences}
            disabled={activeCount === 0}
          >
            Restablecer valores
          </button>

          <Link
            to="/accesibilidad"
            className="a11y-declaration-link"
            onClick={closeDrawer}
          >
            Declaración de accesibilidad y privacidad →
          </Link>
        </div>

        <span
          id="preferenceStatus"
          className="a11y-drawer-status"
          role="status"
          aria-live="polite"
        >
          {statusMessage}
        </span>
      </aside>
    </>
  );
};
