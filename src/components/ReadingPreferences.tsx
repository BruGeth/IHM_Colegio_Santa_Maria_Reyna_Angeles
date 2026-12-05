import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

export const ReadingPreferences: React.FC = () => {
  const [contrast, setContrast] = useState<'standard' | 'high'>(() => {
    return (sessionStorage.getItem('sm-v3-contrast') as 'standard' | 'high') || 'standard';
  });

  const [textSize, setTextSize] = useState<'normal' | 'large'>(() => {
    return (sessionStorage.getItem('sm-v3-text') as 'normal' | 'large') || 'normal';
  });

  const [statusMessage, setStatusMessage] = useState<string>('');
  const triggerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    document.documentElement.dataset.contrast = contrast;
    sessionStorage.setItem('sm-v3-contrast', contrast);
  }, [contrast]);

  useEffect(() => {
    document.documentElement.dataset.textSize = textSize;
    sessionStorage.setItem('sm-v3-text', textSize);
  }, [textSize]);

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

  return (
    <details className="reading-controls" id="readingPrefs"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && event.currentTarget.open) {
          event.stopPropagation();
          event.currentTarget.open = false;
          triggerRef.current?.focus();
        }
      }}
    >
      <summary ref={triggerRef} className="reading-trigger" aria-label="Preferencias de lectura" title="Preferencias de lectura">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
          <path d="M3 17l4.5-10L12 17M5 13h5m5 4v-6m-3 3h6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Lectura</span>
      </summary>
      <fieldset className="reading-options">
        <legend>Preferencias de lectura</legend>
        <button type="button" id="contrastPreference" aria-pressed={contrast === 'high'} onClick={toggleContrast}>
          Alto contraste
        </button>
        <button type="button" id="textPreference" aria-pressed={textSize === 'large'} onClick={toggleTextSize}>
          Texto ampliado
        </button>
        <Link to="/accesibilidad" onClick={(event) => event.currentTarget.closest('details')?.removeAttribute('open')}>
          Declaración de accesibilidad
        </Link>
        <span id="preferenceStatus" role="status" aria-live="polite">{statusMessage}</span>
      </fieldset>
    </details>
  );
};
