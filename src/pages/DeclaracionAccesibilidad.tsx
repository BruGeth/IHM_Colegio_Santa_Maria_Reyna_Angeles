import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';

export const DeclaracionAccesibilidad: React.FC = () => {
  useEffect(() => {
    document.title = 'Accesibilidad y privacidad | Santa María';
    const h1 = document.querySelector('h1');
    if (h1) {
      h1.tabIndex = -1;
      h1.focus();
    }
  }, []);

  return (
    <article className="a11y-declaration">
      <h1>Accesibilidad y privacidad</h1>
      <p>
        Santa María Reyna de los Ángeles. Prototipo académico v4.0 del Grupo 5.
      </p>

      <h2>Alcance</h2>
      <p>
        Inicio, Primaria, Galería, Contacto en ambos formatos y acceso a la intranet. El objetivo
        técnico es WCAG 2.1 nivel AA.
      </p>

      <h2>Estado de conformidad</h2>
      <p>
        Parcialmente conforme. La evaluación combina inspección del código y
        recorridos técnicos en navegador. El formulario completo ofrece las
        mismas acciones que la consulta guiada. Los botones Atrás y Continuar
        permiten recorrerla con teclado y pantalla táctil.
      </p>

      <h2>Limitaciones conocidas</h2>
      <p>
        Quedan por realizar las verificaciones con lector de pantalla y con
        personas que usan tecnologías de apoyo. Las áreas académicas posteriores
        al ingreso quedan fuera del alcance de esta evaluación.
      </p>

      <h2>Privacidad de la demostración</h2>
      <p>
        Usa datos ficticios en el formulario. El nombre, correo, teléfono
        opcional, motivo y mensaje se guardan al confirmar en {isSupabaseConfigured ? 'el piloto de Supabase' : 'el almacenamiento de este navegador'}.
        Las preferencias de lectura se conservan durante la sesión de la pestaña.
        Los mapas y enlaces institucionales llevan a sitios externos.
      </p>

      <h2>Reportar una barrera</h2>
      <p>
        Indica la página y la tarea. Utiliza un alias y un correo ficticio.
        {isSupabaseConfigured ? ' El registro llega al piloto del grupo.' : ' En este modo el registro se conserva en el mismo navegador.'}
      </p>

      <p style={{ marginTop: '24px' }}>
        <Link to="/contacto?motivo=Otro" className="inlineLink">
          Reportar una barrera al equipo del prototipo →
        </Link>
      </p>
      <p>
        <Link to="/" className="inlineLink">
          ← Volver al portal
        </Link>
      </p>
    </article>
  );
};
