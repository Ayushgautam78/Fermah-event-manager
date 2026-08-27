import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Check, X, Sparkles } from 'lucide-react';

export default function CoolDatePicker({
  value,
  onChange,
  label = "Select Date (UTC)",
  name = "date"
}) {
  const parseInitialDate = (val) => {
    if (!val) {
      const tomorrow = new Date(Date.now() + 86400000);
      return {
        year: tomorrow.getUTCFullYear(),
        month: tomorrow.getUTCMonth(),
        day: tomorrow.getUTCDate()
      };
    }
    const d = new Date(val);
    if (isNaN(d)) {
      const now = new Date();
      return { year: now.getUTCFullYear(), month: now.getUTCMonth(), day: now.getUTCDate() };
    }
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
      day: d.getUTCDate()
    };
  };

  const initial = parseInitialDate(value);
  const [selectedDate, setSelectedDate] = useState(initial);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month); // 0-11
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (value) {
      const parsed = parseInitialDate(value);
      setSelectedDate(parsed);
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [value]);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const daysOfWeek = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

  const getDaysInMonth = (year, month) => {
    return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(Date.UTC(year, month, 1)).getUTCDay();
  };

  const handlePrevMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = (e) => {
    e.stopPropagation();
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleSelectDay = (day) => {
    const newDate = { year: viewYear, month: viewMonth, day };
    setSelectedDate(newDate);
    const dateStr = formatDateStr(newDate.year, newDate.month, newDate.day);
    if (onChange) {
      onChange(dateStr, new Date(Date.UTC(newDate.year, newDate.month, newDate.day)));
    }
  };

  const handleQuickPreset = (offsetDays) => {
    const target = new Date(Date.now() + offsetDays * 86400000);
    const y = target.getUTCFullYear();
    const m = target.getUTCMonth();
    const d = target.getUTCDate();
    setSelectedDate({ year: y, month: m, day: d });
    setViewYear(y);
    setViewMonth(m);
    const dateStr = formatDateStr(y, m, d);
    if (onChange) {
      onChange(dateStr, new Date(Date.UTC(y, m, d)));
    }
  };

  const formatDateStr = (y, m, d) => {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  };

  const dateValueStr = formatDateStr(selectedDate.year, selectedDate.month, selectedDate.day);

  // Formatted date string for input display
  const displayDateObj = new Date(Date.UTC(selectedDate.year, selectedDate.month, selectedDate.day));
  const formattedDisplay = displayDateObj.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  // Calendar math
  const daysInCurrentMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDayIndex = getFirstDayOfMonth(viewYear, viewMonth);
  const daysInPrevMonth = getDaysInMonth(viewYear, viewMonth - 1 < 0 ? 11 : viewMonth - 1);

  const calendarCells = [];

  // Previous month trailing days
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    calendarCells.push({
      day: daysInPrevMonth - i,
      isCurrentMonth: false,
      isPrev: true
    });
  }

  // Current month days
  for (let i = 1; i <= daysInCurrentMonth; i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: true
    });
  }

  // Next month leading days to complete grid
  const remainingCells = 42 - calendarCells.length;
  for (let i = 1; i <= (remainingCells <= 7 ? remainingCells : remainingCells - 7); i++) {
    calendarCells.push({
      day: i,
      isCurrentMonth: false,
      isNext: true
    });
  }

  // Today reference in UTC
  const now = new Date();
  const todayUtcY = now.getUTCFullYear();
  const todayUtcM = now.getUTCMonth();
  const todayUtcD = now.getUTCDate();

  return (
    <div className="cool-date-picker-wrapper" style={{ width: '100%' }}>
      {label && <label className="form-label">{label}</label>}

      {/* Trigger Button */}
      <div
        onClick={() => setIsOpen(true)}
        className="form-control"
        style={{
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderColor: isOpen ? 'var(--brand-cyan)' : 'rgba(0, 242, 195, 0.25)',
          boxShadow: isOpen ? '0 0 18px rgba(0, 242, 195, 0.25)' : undefined,
          userSelect: 'none',
          padding: '0.75rem 1rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CalendarIcon size={18} color="var(--brand-cyan)" />
          <span style={{ fontWeight: '700', color: '#ffffff', letterSpacing: '0.3px', fontSize: '0.96rem' }}>
            {formattedDisplay}
          </span>
        </div>
        <span style={{ fontSize: '0.76rem', color: 'var(--brand-cyan)', background: 'rgba(0, 242, 195, 0.08)', padding: '3px 8px', borderRadius: '6px', border: '1px solid rgba(0, 242, 195, 0.2)' }}>
          UTC
        </span>
      </div>

      {/* Hidden input for form submission */}
      <input type="hidden" name={name} value={dateValueStr} />

      {/* Cybernetic Calendar Modal Dialog */}
      {isOpen && (
        <div
          className="modal-overlay"
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(2, 5, 12, 0.85)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '1.25rem'
          }}
        >
          <div
            className="card modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '380px',
              padding: '1.75rem',
              background: 'rgba(6, 20, 34, 0.96)',
              border: '1px solid rgba(0, 242, 195, 0.4)',
              boxShadow: '0 30px 80px rgba(0,0,0,0.9), 0 0 50px rgba(0, 242, 195, 0.25)',
              borderRadius: '24px',
              position: 'relative'
            }}
          >
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div className="hero-tag" style={{ margin: 0, padding: '0.25rem 0.75rem', fontSize: '0.72rem' }}>
                <Sparkles size={11} /> PROTOCOL CALENDAR (UTC)
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Month & Year Navigation Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '1.25rem',
              padding: '0.65rem 1rem',
              background: 'rgba(3, 10, 20, 0.7)',
              borderRadius: '14px',
              border: '1px solid rgba(0, 242, 195, 0.2)'
            }}>
              <button
                type="button"
                onClick={handlePrevMonth}
                style={{
                  background: 'rgba(0, 242, 195, 0.08)',
                  border: '1px solid rgba(0, 242, 195, 0.25)',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  color: 'var(--brand-cyan)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ChevronLeft size={18} />
              </button>

              <span style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: '1.1rem',
                fontWeight: '700',
                color: '#ffffff',
                letterSpacing: '0.5px'
              }}>
                {monthNames[viewMonth]} {viewYear}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                style={{
                  background: 'rgba(0, 242, 195, 0.08)',
                  border: '1px solid rgba(0, 242, 195, 0.25)',
                  borderRadius: '8px',
                  width: '32px',
                  height: '32px',
                  color: 'var(--brand-cyan)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Quick Presets */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '1.2rem', overflowX: 'auto', paddingBottom: '4px' }}>
              <button
                type="button"
                onClick={() => handleQuickPreset(0)}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem', borderRadius: '8px', flexShrink: 0 }}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset(1)}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem', borderRadius: '8px', flexShrink: 0 }}
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset(7)}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem', borderRadius: '8px', flexShrink: 0 }}
              >
                +1 Week
              </button>
              <button
                type="button"
                onClick={() => handleQuickPreset(30)}
                className="btn btn-secondary"
                style={{ padding: '0.3rem 0.65rem', fontSize: '0.74rem', borderRadius: '8px', flexShrink: 0 }}
              >
                +1 Month
              </button>
            </div>

            {/* Day of Week Headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center', marginBottom: '8px' }}>
              {daysOfWeek.map(d => (
                <span key={d} style={{ fontSize: '0.76rem', color: 'var(--brand-cyan)', fontWeight: '700', textTransform: 'uppercase' }}>
                  {d}
                </span>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', marginBottom: '1.5rem' }}>
              {calendarCells.map((cell, idx) => {
                if (!cell.isCurrentMonth) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      style={{
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.8rem',
                        color: 'rgba(255, 255, 255, 0.15)',
                        userSelect: 'none'
                      }}
                    >
                      {cell.day}
                    </div>
                  );
                }

                const isSelected = selectedDate.year === viewYear && selectedDate.month === viewMonth && selectedDate.day === cell.day;
                const isToday = todayUtcY === viewYear && todayUtcM === viewMonth && todayUtcD === cell.day;

                return (
                  <button
                    key={`day-${cell.day}`}
                    type="button"
                    onClick={() => handleSelectDay(cell.day)}
                    style={{
                      height: '36px',
                      borderRadius: '10px',
                      border: isSelected
                        ? '1.5px solid var(--brand-mint)'
                        : isToday
                          ? '1px solid rgba(0, 242, 195, 0.5)'
                          : '1px solid transparent',
                      background: isSelected
                        ? 'linear-gradient(135deg, #00ffa3 0%, #00f2c3 100%)'
                        : isToday
                          ? 'rgba(0, 242, 195, 0.12)'
                          : 'rgba(255, 255, 255, 0.03)',
                      color: isSelected ? '#030712' : '#ffffff',
                      fontWeight: isSelected ? '800' : isToday ? '700' : '500',
                      fontSize: '0.9rem',
                      fontFamily: "'Space Grotesk', sans-serif",
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      boxShadow: isSelected ? '0 0 16px rgba(0, 242, 195, 0.6)' : 'none',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    {cell.day}
                    {isToday && !isSelected && (
                      <span
                        style={{
                          position: 'absolute',
                          bottom: '3px',
                          width: '4px',
                          height: '4px',
                          borderRadius: '50%',
                          background: 'var(--brand-mint)'
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Confirm Action Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="btn btn-solid-cyan"
                style={{ width: '100%', padding: '0.55rem' }}
                onClick={() => setIsOpen(false)}
              >
                <Check size={16} /> Confirm Date
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
