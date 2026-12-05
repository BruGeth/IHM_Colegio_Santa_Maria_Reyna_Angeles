import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { isSupabaseConfigured } from '../lib/supabase';
import { createContact, newContactReference } from '../services/dataService';

const topics = ['Inicial', 'Primaria', 'Secundaria', 'Información institucional', 'Otro'];
const emptyForm = { name: '', email: '', phone: '', topic: '', message: '', consent: false };
type Form = typeof emptyForm;
type Field = keyof Form;
type Errors = Partial<Record<Field, string>>;

const steps: { title: string; fields: Field[] }[] = [
  { title: 'Elige el motivo', fields: ['topic'] },
  { title: 'Escribe tu consulta', fields: ['message'] },
  { title: 'Añade tus datos de contacto', fields: ['name', 'email', 'phone', 'consent'] },
];
const standardOrder: Field[] = ['name', 'email', 'phone', 'topic', 'message', 'consent'];
const fieldIds: Record<Field, string> = { name: 'name', email: 'email', phone: 'phone', topic: 'topic', message: 'message', consent: 'terms' };

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (form.name.trim().length < 3) errors.name = 'Nombre: escribe al menos 3 caracteres.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Correo: usa un formato como familia@example.com.';
  }
  if (form.phone.trim() && !/^[0-9 +()\-]{6,14}$/.test(form.phone.trim())) {
    errors.phone = 'Teléfono: usa entre 6 y 14 caracteres, solo números y signos de teléfono.';
  }
  if (!topics.includes(form.topic)) errors.topic = 'Motivo: selecciona una opción de la lista.';
  const length = form.message.trim().length;
  if (length < 12 || length > 1000) errors.message = 'Consulta: escribe entre 12 y 1000 caracteres.';
  if (!form.consent) errors.consent = 'Confirma que utilizarás datos ficticios en el piloto.';
  return errors;
}

export const Contacto: React.FC = () => {
  const [searchParams] = useSearchParams();
  const topicParam = searchParams.get('motivo') || '';
  const modeParam = searchParams.get('modo');
  const [form, setForm] = useState({ ...emptyForm, topic: topics.includes(topicParam) ? topicParam : '' });
  const [guided, setGuided] = useState(modeParam === 'guiado');
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [savedId, setSavedId] = useState('');
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const h1Ref = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const stepRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const reviewRef = useRef<HTMLDialogElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ id: number; x: number; y: number }>();
  const attempt = useRef<{ snapshot: string; id: string }>();
  const inFlight = useRef(false);
  const focusOnChange = useRef(false);

  const currentStep = steps[step];
  const lastStep = step === steps.length - 1;
  const visibleFields = guided ? currentStep.fields : standardOrder;
  const errorEntries = visibleFields.flatMap(field => errors[field] ? [[fieldIds[field], errors[field]]] : []);

  useEffect(() => {
    document.title = 'Contacto | Santa María';
    h1Ref.current?.focus();
  }, []);

  useEffect(() => {
    if (topics.includes(topicParam)) setForm(previous => ({ ...previous, topic: topicParam }));
  }, [topicParam]);

  useEffect(() => {
    setGuided(modeParam === 'guiado');
  }, [modeParam]);

  useEffect(() => {
    if (errors && Object.keys(errors).length) summaryRef.current?.focus();
  }, [errors]);

  useEffect(() => {
    if (focusOnChange.current) {
      focusOnChange.current = false;
      (guided ? stepRef : introRef).current?.focus();
    }
  }, [guided, step, savedId]);

  useEffect(() => {
    if (savedId) resultRef.current?.focus();
  }, [savedId]);

  function change(field: Field, value: string | boolean) {
    setForm(previous => ({ ...previous, [field]: value }));
  }

  function chooseMode(useGuide: boolean) {
    if (guided === useGuide) return;
    setErrors({});
    focusOnChange.current = true;
    setGuided(useGuide);
  }

  function move(direction: -1 | 1) {
    const next = step + direction;
    if (next < 0 || next >= steps.length) return;
    if (direction === 1) {
      const allErrors = validate(form);
      const stepErrors: Errors = {};
      for (const field of currentStep.fields) {
        if (allErrors[field]) stepErrors[field] = allErrors[field];
      }
      if (Object.keys(stepErrors).length) {
        setErrors(stepErrors);
        return;
      }
    }
    setErrors({});
    focusOnChange.current = true;
    setStep(next);
  }

  function startReview(event: React.FormEvent) {
    event.preventDefault();
    if (guided && !lastStep) {
      move(1);
      return;
    }
    const allErrors = validate(form);
    if (Object.keys(allErrors).length) {
      if (guided) setStep(steps.findIndex(item => item.fields.some(field => allErrors[field])));
      setErrors(allErrors);
      return;
    }
    setErrors({});
    setServerError('');
    reviewRef.current?.showModal();
    editRef.current?.focus();
  }

  async function confirm() {
    if (inFlight.current) return;
    inFlight.current = true;
    setIsSubmitting(true);
    setServerError('');
    try {
      const snapshot = JSON.stringify(form);
      if (attempt.current?.snapshot !== snapshot) {
        attempt.current = { snapshot, id: newContactReference() };
      }
      const result = await createContact(form, attempt.current.id);
      reviewRef.current?.close();
      setSavedId(result.id);
    } catch {
      setServerError('No se recibió confirmación. Tus datos siguen disponibles para reintentar.');
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  }

  function reset() {
    setForm({ ...emptyForm, topic: topics.includes(topicParam) ? topicParam : '' });
    setStep(0);
    setSavedId('');
    attempt.current = undefined;
    focusOnChange.current = true;
  }

  function endSwipe(event: React.PointerEvent) {
    const start = swipe.current;
    swipe.current = undefined;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
  }

  function renderField(field: Field) {
    const id = fieldIds[field];
    const error = errors[field];
    const hint = field === 'message' ? 'messageHelp' : '';
    const describedBy = [hint, error ? id + 'Err' : ''].filter(Boolean).join(' ') || undefined;
    const attributes = { id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy };
    const correction = error && <span className="a11y-error" id={id + 'Err'}>{error}</span>;

    if (field === 'consent') {
      return (
        <div key={field} className="field full">
          <div className="checkfield">
            <input {...attributes} type="checkbox" required checked={form.consent} onChange={e => change(field, e.target.checked)} />
            <label htmlFor={id}>
              {'Entiendo que son datos de prueba y que la consulta se guarda en el entorno académico.\u00A0*'}
            </label>
          </div>
          {correction}
        </div>
      );
    }
    if (field === 'message') {
      return (
        <div key={field} className="field full">
          <label htmlFor={id}>{'Tu consulta\u00A0*'}</label>
          <textarea {...attributes} required minLength={12} maxLength={1000} value={form[field]} onChange={e => change(field, e.target.value)} />
          <span className="help" id="messageHelp">Entre 12 y 1000 caracteres. Usa información ficticia.</span>
          {correction}
        </div>
      );
    }
    if (field === 'topic') {
      return (
        <div key={field} className="field">
          <label htmlFor={id}>{'Motivo de consulta\u00A0*'}</label>
          <select {...attributes} required value={form[field]} onChange={e => change(field, e.target.value)}>
            <option value="">Selecciona un motivo</option>
            {topics.map(topic => <option key={topic}>{topic}</option>)}
          </select>
          {correction}
        </div>
      );
    }

    const configs = {
      name: { label: 'Nombre completo\u00A0*', type: 'text', autoComplete: 'name', maxLength: 80 },
      email: { label: 'Correo electrónico\u00A0*', type: 'email', autoComplete: 'email', maxLength: 120 },
      phone: { label: 'Teléfono (opcional)', type: 'tel', autoComplete: 'tel', maxLength: 14 },
    };
    const { label, ...config } = configs[field];
    return (
      <div key={field} className="field">
        <label htmlFor={id}>{label}</label>
        <input {...attributes} {...config} required={field !== 'phone'} value={form[field]} onChange={e => change(field, e.target.value)} />
        {correction}
      </div>
    );
  }

  return (
    <>
      <section className="pageHero">
        <div className="container">
          <div className="breadcrumb"><Link to="/">Inicio</Link> / Contacto</div>
          <h1 ref={h1Ref} tabIndex={-1}>Conversemos</h1>
          <p className="lead">
            Encuentra el canal adecuado para conocer la propuesta educativa o resolver tus dudas.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container formWrap">
          <article className="panel">
            <div className="eyebrow">Información para familias</div>
            <h2>¿Cómo podemos orientarte?</h2>
            <p>Usa datos ficticios. La consulta se registra en el piloto académico.</p>

            {savedId ? (
              <>
                <div className="a11y-status" role="status" tabIndex={-1} ref={resultRef}>
                  <strong>Tu consulta quedó registrada.</strong>
                  <p>Código de seguimiento: <b>{savedId}</b>.</p>
                  <p>{isSupabaseConfigured ? 'La consulta se guardó en la bandeja del piloto.' : 'La consulta se guardó en este navegador.'}</p>
                </div>
                <button type="button" className="btn secondary" onClick={reset}>Registrar otra consulta</button>
              </>
            ) : (
              <>
                <section className="contact-mode" aria-labelledby="contact-mode-title">
                  <h2 id="contact-mode-title">¿Cómo prefieres hacer la consulta?</h2>
                  <div className="contact-actions" role="group" aria-label="Formatos de consulta">
                    <button type="button" aria-pressed={guided} onClick={() => chooseMode(true)}>Consulta guiada</button>
                    <button type="button" aria-pressed={!guided} onClick={() => chooseMode(false)}>Formulario completo</button>
                  </div>
                </section>

                <p className="a11y-help" id="contactSteps" tabIndex={-1} ref={introRef}>
                  Los campos con asterisco son obligatorios. Podrás revisar los datos antes de registrar la consulta.
                </p>
                {errorEntries.length > 0 && (
                  <div
                    className="a11y-summary"
                    tabIndex={-1}
                    ref={summaryRef}
                    role="alert"
                    aria-labelledby="summaryTitle"
                    onKeyDown={event => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        event.stopPropagation();
                        const targetId =
                          event.target instanceof HTMLAnchorElement
                            ? event.target.getAttribute('href')?.replace(/^#/, '')
                            : errorEntries[0]?.[0];
                        if (targetId) document.getElementById(targetId)?.focus();
                      }
                    }}
                  >
                    <h3 id="summaryTitle">
                      Revisa {errorEntries.length} {errorEntries.length === 1 ? 'campo' : 'campos'} antes de continuar
                    </h3>
                    <ul>
                      {errorEntries.map(([id, message]) => (
                        <li key={id}>
                          <a href={'#' + id} onClick={event => {
                            event.preventDefault();
                            document.getElementById(id || '')?.focus();
                          }}>{message}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <form onSubmit={startReview} noValidate aria-describedby="contactSteps">
                  {guided && (
                    <div className="contact-progress"
                      onPointerDown={event => {
                        if (event.pointerType === 'touch' && event.isPrimary) {
                          swipe.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                        }
                      }}
                      onPointerCancel={() => { swipe.current = undefined; }}
                      onPointerUp={endSwipe}>
                      <p id="contact-progress-label">Paso {step + 1} de {steps.length}</p>
                      <h3 id="contact-step-title" ref={stepRef} tabIndex={-1}>{currentStep.title}</h3>
                      <p className="contact-swipe-hint">Puedes deslizar aquí o usar los botones después de los campos.</p>
                    </div>
                  )}

                  <div className={guided ? 'formGrid contact-guided-grid' : 'formGrid'}>
                    {visibleFields.map(renderField)}
                  </div>
                  <div className="contact-actions contact-step-actions">
                    {guided && step > 0 && <button type="button" onClick={() => move(-1)}>Atrás</button>}
                    <button className="btn" type="submit">{guided && !lastStep ? 'Continuar' : 'Revisar consulta'}</button>
                  </div>
                </form>
              </>
            )}
          </article>


          <aside>
            <div className="eyebrow">Visítanos</div>
            <h2>Estamos en La Perla.</h2>
            <div className="contactItem">
              <small>Dirección publicada por el colegio</small>
              <strong>
                Urb. Santa Luisa, Calle Ucayali 195
                <br />
                La Perla, Callao, Perú
              </strong>
            </div>
            <div className="contactItem">
              <small>Referencia de ubicación</small>
              <strong>
                Entre Av. Haya de la Torre y Av. Pacífico, cuadra 4
              </strong>
            </div>
            <div className="contactItem">
              <small>Contacto oficial</small>
              <a
                className="inlineLink"
                href="https://www.santamra.edu.pe/contactenos.html"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver teléfonos y correo vigentes ↗
              </a>
            </div>
            <div className="mapCard">
              <div>
                <strong>Santa María Reyna de los Ángeles</strong>
                <p>Calle Ucayali 195 · La Perla</p>
                <a
                  href="https://www.google.com/maps/search/?api=1&query=Colegio+Santa+Maria+Reyna+de+los+Angeles+Ucayali+195+La+Perla+Callao"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buscar ubicación en Google Maps ↗
                </a>
              </div>
            </div>
            <p className="source">
              Ubicación basada en el sitio público del colegio. Para matrícula,
              costos y vacantes, consulta directamente con la institución.
            </p>
          </aside>
        </div>
      </section>


      <dialog
        className="a11y-review"
        ref={reviewRef}
        aria-labelledby="reviewTitle"
        onCancel={event => { if (inFlight.current) event.preventDefault(); }}
        onKeyDown={event => {
          if (event.key === 'Tab' &&
            ((event.shiftKey && event.target === confirmRef.current) ||
             (!event.shiftKey && event.target === editRef.current))) {
            event.preventDefault();
            (event.shiftKey ? editRef : confirmRef).current?.focus();
          }
        }}
      >
        <h2 id="reviewTitle">Revisa tu consulta</h2>
        <p>Verifica los datos ficticios antes de registrar la consulta.</p>
        <dl>
          <dt>Motivo</dt><dd>{form.topic}</dd>
          <dt>Consulta</dt><dd>{form.message}</dd>
          <dt>Nombre</dt><dd>{form.name}</dd>
          <dt>Correo</dt><dd>{form.email}</dd>
          <dt>Teléfono</dt><dd>{form.phone || 'Sin indicar'}</dd>
        </dl>
        <p role="status">{isSubmitting ? 'Registrando la consulta. Espera la confirmación.' : ''}</p>
        {serverError && <p className="a11y-error" role="alert">{serverError}</p>}
        <div className="actions">
          <button type="button" className="primary" ref={confirmRef} aria-disabled={isSubmitting} onClick={confirm}>
            Confirmar registro
          </button>
          <button type="button" ref={editRef} aria-disabled={isSubmitting} onClick={() => {
            if (!inFlight.current) reviewRef.current?.close();
          }}>
            Volver a editar
          </button>
        </div>
      </dialog>
    </>
  );
};
