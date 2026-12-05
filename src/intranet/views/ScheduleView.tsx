import React, { useState } from 'react';
import {
  AppState,
  saveSchedule,
  removeSchedule,
} from '../../services/dataService';
import { Modal } from '../../components/Modal';
import { ScheduleBlock } from '../../types';

const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const shortDays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];

function initialDay() {
  const weekday = new Date().getDay();
  return weekday >= 1 && weekday <= 5 ? weekday - 1 : 0;
}

interface ScheduleViewProps {
  state: AppState;
  onRefresh: () => void;
  onToast: (msg: string, isError?: boolean) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  state,
  onRefresh,
  onToast,
}) => {
  const isAdmin = state.user.role === 'admin';
  const classrooms = ['5.º A · Primaria', '1.º A · Secundaria'];
  const [selectedClassroom, setSelectedClassroom] = useState(
    isAdmin ? classrooms[0] : state.classroom || classrooms[0]
  );

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [blockToDelete, setBlockToDelete] = useState<number | null>(null);
  const [activeDay, setActiveDay] = useState(initialDay);

  // Form states
  const [course, setCourse] = useState(
    state.courses[0]?.id || ''
  );
  const [day, setDay] = useState(0);
  const [startTime, setStartTime] = useState('11:00');
  const [endTime, setEndTime] = useState('12:00');
  const [room, setRoom] = useState('Aula 5A');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Enrolled courses for selected classroom
  const enrolledCourses = state.courses
    .filter((c) => c.classroom === selectedClassroom)
    .map((c) => c.id);

  // Filter schedule for this classroom
  const classroomSchedule = state.schedule.filter((s) =>
    enrolledCourses.includes(s.course)
  );

  // Unique hours
  const hours = [
    ...new Set(classroomSchedule.map((s) => `${s.start}|${s.end}`)),
  ].sort();
  const dayBlocks = classroomSchedule
    .filter((block) => block.day === activeDay)
    .sort((a, b) => a.start.localeCompare(b.start) || a.end.localeCompare(b.end));

  const renderClass = (block: ScheduleBlock) => {
    const course = state.courses.find((item) => item.id === block.course);
    return (
      <div className={`classBlock ${course?.color || 'blue'}`}>
        <b>{course?.name || block.course}</b>
        {course?.teacher && <small>{course.teacher}</small>}
        <small>{block.room}</small>
        {isAdmin && (
          <button
            type="button"
            className="textbtn danger schedule-remove"
            onClick={() => setBlockToDelete(block.id)}
          >
            Eliminar bloque
          </button>
        )}
      </div>
    );
  };

  const handleOpenAdd = () => {
    const defaultCourse = state.courses.find(
      (c) => c.classroom === selectedClassroom
    );
    setCourse(defaultCourse?.id || state.courses[0]?.id || '');
    setDay(0);
    setStartTime('11:00');
    setEndTime('12:00');
    setRoom(selectedClassroom.includes('Primaria') ? 'Aula 5A' : 'Aula 1A');
    setError(null);
    setIsAddModalOpen(true);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await saveSchedule({
        course,
        day,
        start: startTime,
        end: endTime,
        room,
      });
      setIsAddModalOpen(false);
      onToast('Bloque de horario agregado.');
      onRefresh();
    } catch (err: any) {
      setError(err?.message || 'Error al agregar bloque.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmRemove = async () => {
    if (!blockToDelete) return;
    try {
      await removeSchedule(blockToDelete);
      setBlockToDelete(null);
      onToast('Bloque eliminado.');
      onRefresh();
    } catch (err: any) {
      onToast(err?.message || 'Error al eliminar bloque.', true);
    }
  };

  return (
    <>
      <div className="viewHead">
        <div>
          <h1 id="viewTitle">Horario semanal</h1>
          <p>{selectedClassroom} · Lunes a viernes</p>
        </div>
        {isAdmin && (
          <button type="button" className="btn" onClick={handleOpenAdd}>
            + Agregar bloque
          </button>
        )}
      </div>

      <section className="panel schedule-panel" aria-labelledby="viewTitle">
        {isAdmin && (
          <div className="toolbar">
            <label htmlFor="scheduleClass">Aula</label>
            <select
              id="scheduleClass"
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
            >
              {classrooms.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}

        {!!hours.length && <div className="schedule-day-view">
          <div className="schedule-days" role="group" aria-label="Día del horario">
            {days.map((label, i) => (
              <button key={label} type="button" aria-label={label} aria-pressed={activeDay === i}
                onClick={() => setActiveDay(i)}>
                {shortDays[i]}
              </button>
            ))}
          </div>
          <section className="schedule-day" aria-labelledby="schedule-day-title" aria-live="polite">
            <h2 id="schedule-day-title">{days[activeDay]}</h2>
            {dayBlocks.length > 0 ? (
              <ul className="schedule-agenda">
                {dayBlocks.map((block) => (
                  <li key={block.id}>
                    <span className="schedule-hours">{block.start} a {block.end}</span>
                    {renderClass(block)}
                  </li>
                ))}
              </ul>
            ) : <p className="schedule-empty">No hay clases registradas para este día.</p>}
          </section>
        </div>}

        {!!hours.length && <div className="tablewrap schedule-table-view">
          <table className="schedule">
            <thead>
              <tr>
                <th className="timecol" scope="col">Hora</th>
                {days.map((d) => (
                  <th key={d} scope="col">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hours.map((h) => {
                const [start, end] = h.split('|');
                return (
                  <tr key={h}>
                    <th className="timecol" scope="row">
                      {start}
                      <br />
                      {end}
                    </th>
                    {days.map((_, dayIdx) => {
                      const blocks = classroomSchedule.filter(
                        (s) =>
                          s.day === dayIdx &&
                          s.start === start &&
                          s.end === end
                      );
                      return (
                        <td key={dayIdx}>
                          {blocks.length ? (
                            blocks.map((block) => (
                              <div key={block.id}>{renderClass(block)}</div>
                            ))
                          ) : (
                            <span className="hint">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>}

        {!hours.length && (
          <div className="empty" style={{ marginTop: '20px' }}>
            <p>Todavía no se han registrado bloques de clase para esta aula.</p>
          </div>
        )}

      </section>

      {/* MODAL AGREGAR BLOQUE */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Agregar bloque de clase"
      >
        <h2 id="dialogTitle" className="dialogTitle">
          Agregar bloque de clase
        </h2>
        <p className="dialogIntro">
          El sistema valida que el aula y el salón no tengan un bloque
          coincidente.
        </p>

        <form onSubmit={handleAddSubmit}>
          <div className="formgrid">
            <div className="field">
              <label htmlFor="schedCourse">Curso</label>
              <select
                id="schedCourse"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.classroom}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="schedDay">Día</label>
              <select
                id="schedDay"
                value={day}
                onChange={(e) => setDay(Number(e.target.value))}
              >
                {days.map((d, i) => (
                  <option key={i} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="schedStart">Hora de inicio</label>
              <input
                id="schedStart"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="schedEnd">Hora final</label>
              <input
                id="schedEnd"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="schedRoom">Salón</label>
              <input
                id="schedRoom"
                type="text"
                required
                minLength={2}
                maxLength={40}
                value={room}
                onChange={(e) => setRoom(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="formerror" role="alert">
              {error}
            </div>
          )}

          <div className="formActions">
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Agregando…' : 'Agregar bloque'}
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={() => setIsAddModalOpen(false)}
            >
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL CONFIRMAR ELIMINAR */}
      <Modal
        isOpen={Boolean(blockToDelete)}
        onClose={() => setBlockToDelete(null)}
        title="Eliminar bloque"
      >
        <h2 id="dialogTitle" className="dialogTitle">
          Eliminar bloque de clase
        </h2>
        <p className="dialogIntro">
          Se eliminará únicamente este bloque del horario. El curso y las notas
          se conservan.
        </p>
        <div className="formActions">
          <button
            type="button"
            className="btn"
            style={{ backgroundColor: '#a62e3d', borderColor: '#a62e3d' }}
            onClick={handleConfirmRemove}
          >
            Eliminar bloque
          </button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => setBlockToDelete(null)}
          >
            Cancelar
          </button>
        </div>
      </Modal>
    </>
  );
};

