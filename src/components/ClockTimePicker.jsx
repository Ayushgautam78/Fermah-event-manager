import React, { useState, useRef, useEffect } from 'react';
import { Clock, Check, X, Sparkles } from 'lucide-react';

export default function ClockTimePicker({ 
  value = { hour: 12, minute: 0, ampm: 'PM' }, 
  onChange,
  label = "Select Time (UTC)"
}) {
  const [hour, setHour] = useState(value?.hour ?? 12);
  const [minute, setMinute] = useState(value?.minute ?? 0);
  const [ampm, setAmpm] = useState(value?.ampm ?? 'PM');
  const [mode, setMode] = useState('hours'); // 'hours' | 'minutes'
  const [isOpen, setIsOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const clockRef = useRef(null);

  // Sync state only if parent values are distinct primitives
  useEffect(() => {
    if (value && typeof value === 'object') {
      if (value.hour !== undefined && value.hour !== hour) setHour(value.hour);
      if (value.minute !== undefined && value.minute !== minute) setMinute(value.minute);
      if (value.ampm !== undefined && value.ampm !== ampm) setAmpm(value.ampm);
    }
  }, [value?.hour, value?.minute, value?.ampm]);

  const notifyChange = (newH, newM, newA) => {
    let h24 = newH;
    if (newA === 'PM' && newH < 12) h24 += 12;
    if (newA === 'AM' && newH === 12) h24 = 0;

    const time24 = `${String(h24).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
    const time12 = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')} ${newA}`;

    if (onChange) {
      onChange({ hour: newH, minute: newM, ampm: newA, time24, time12 });
    }
  };

  const handleHourSelect = (selectedHour) => {
    setHour(selectedHour);
    notifyChange(selectedHour, minute, ampm);
    // Smoothly transition to minute mode after picking an hour
    setTimeout(() => {
      setMode('minutes');
    }, 180);
  };

  const handleMinuteSelect = (selectedMinute) => {
    setMinute(selectedMinute);
    notifyChange(hour, selectedMinute, ampm);
  };

  const handleAmpmToggle = (newAmpm) => {
    setAmpm(newAmpm);
    notifyChange(hour, minute, newAmpm);
  };

  // Convert click/touch coordinates on circular clock face to hour or minute
  const handleDialInteraction = (e) => {
    if (!clockRef.current) return;
    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const clickX = clientX - centerX;
    const clickY = clientY - centerY;

    // Angle in degrees from 12 o'clock clockwise (0° at top, 90° at 3, 180° at 6, 270° at 9)
    let angleRad = Math.atan2(clickY, clickX) + Math.PI / 2;
    if (angleRad < 0) angleRad += 2 * Math.PI;
    const angleDeg = (angleRad * 180) / Math.PI;

    if (mode === 'hours') {
      let selectedHour = Math.round(angleDeg / 30);
      if (selectedHour === 0) selectedHour = 12;
      handleHourSelect(selectedHour);
    } else {
      let selectedMinute = Math.round(angleDeg / 6) % 60;
      handleMinuteSelect(selectedMinute);
    }
  };

  // Calculate hand rotation angle (0 deg at 12 o'clock)
  const handAngle = mode === 'hours' 
    ? (hour % 12) * 30 
    : minute * 6;

  // Format 24-hour time for preview
  let h24 = hour;
  if (ampm === 'PM' && hour < 12) h24 += 12;
  if (ampm === 'AM' && hour === 12) h24 = 0;
  const time24Str = `${String(h24).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const formattedDisplay = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${ampm} UTC`;

  // Local Time preview dynamically according to user browser timezone
  let localPreview = '';
  try {
    const today = new Date().toISOString().split('T')[0];
    const utcIso = `${today}T${time24Str}:00Z`;
    const localDate = new Date(utcIso);
    localPreview = new Intl.DateTimeFormat(undefined, { 
      hour: 'numeric', 
      minute: '2-digit',
      timeZoneName: 'short'
    }).format(localDate);
  } catch (err) {
    localPreview = '';
  }

  // Hours numbers (12 at top, then 1, 2, ..., 11)
  const hoursList = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  // Minutes numbers (00 at top, then 05, 10, ..., 55)
  const minutesList = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  const dialRadius = 105; // radius in px for number labels inside clock

  return (
    <div className="clock-picker-wrapper" style={{ width: '100%' }}>
      {label && <label className="form-label">{label}</label>}
      
      {/* Trigger Button Input */}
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
          <Clock size={18} color="var(--brand-cyan)" />
          <span style={{ fontWeight: '700', color: '#ffffff', letterSpacing: '0.5px', fontSize: '0.98rem' }}>
            {formattedDisplay}
          </span>
        </div>
        <span style={{ fontSize: '0.76rem', color: 'var(--brand-mint)', background: 'rgba(0, 242, 195, 0.08)', padding: '3px 8px', borderRadius: '6px', border: '1px solid rgba(0, 242, 195, 0.2)' }}>
          Local: {localPreview}
        </span>
      </div>

      {/* Hidden inputs for form submissions */}
      <input type="hidden" name="timeString" value={`${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`} />
      <input type="hidden" name="ampm" value={ampm} />
      <input type="hidden" name="time24" value={time24Str} />

      {/* Full Modal Dialog Overlay: Guarantees 100% visibility on all screens without any clipping */}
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
            padding: '1.5rem'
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
            {/* Header / Close Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <div className="hero-tag" style={{ margin: 0, padding: '0.25rem 0.75rem', fontSize: '0.72rem' }}>
                <Sparkles size={11} /> SELECT UTC TIME
              </div>
              <button 
                type="button" 
                onClick={() => setIsOpen(false)} 
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Big Digital Display: [ 09 ] : [ 30 ]  [ AM / PM ] */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              marginBottom: '1.25rem', 
              padding: '0.75rem 1rem', 
              background: 'rgba(3, 10, 20, 0.7)',
              borderRadius: '16px',
              border: '1px solid rgba(0, 242, 195, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => setMode('hours')}
                  style={{
                    background: mode === 'hours' ? 'rgba(0, 242, 195, 0.25)' : 'transparent',
                    border: mode === 'hours' ? '1.5px solid var(--brand-cyan)' : '1.5px solid transparent',
                    color: mode === 'hours' ? '#ffffff' : 'var(--text-secondary)',
                    fontSize: '2rem',
                    fontWeight: '800',
                    padding: '2px 10px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontFamily: "'Space Grotesk', sans-serif",
                    boxShadow: mode === 'hours' ? '0 0 15px rgba(0, 242, 195, 0.4)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {String(hour).padStart(2, '0')}
                </button>
                <span style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--brand-cyan)' }}>:</span>
                <button
                  type="button"
                  onClick={() => setMode('minutes')}
                  style={{
                    background: mode === 'minutes' ? 'rgba(0, 242, 195, 0.25)' : 'transparent',
                    border: mode === 'minutes' ? '1.5px solid var(--brand-cyan)' : '1.5px solid transparent',
                    color: mode === 'minutes' ? '#ffffff' : 'var(--text-secondary)',
                    fontSize: '2rem',
                    fontWeight: '800',
                    padding: '2px 10px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    fontFamily: "'Space Grotesk', sans-serif",
                    boxShadow: mode === 'minutes' ? '0 0 15px rgba(0, 242, 195, 0.4)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {String(minute).padStart(2, '0')}
                </button>
                <span style={{ fontSize: '0.85rem', color: 'var(--brand-mint)', marginLeft: '6px', fontWeight: '700' }}>
                  UTC
                </span>
              </div>

              {/* AM / PM Toggle */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <button
                  type="button"
                  onClick={() => handleAmpmToggle('AM')}
                  style={{
                    background: ampm === 'AM' ? 'var(--brand-gradient)' : 'rgba(255, 255, 255, 0.05)',
                    color: ampm === 'AM' ? '#030712' : 'var(--text-secondary)',
                    border: 'none',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontWeight: '800',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  AM
                </button>
                <button
                  type="button"
                  onClick={() => handleAmpmToggle('PM')}
                  style={{
                    background: ampm === 'PM' ? 'var(--brand-gradient)' : 'rgba(255, 255, 255, 0.05)',
                    color: ampm === 'PM' ? '#030712' : 'var(--text-secondary)',
                    border: 'none',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontWeight: '800',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                >
                  PM
                </button>
              </div>
            </div>

            {/* Mode Switcher Pill */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '1.25rem' }}>
              <button
                type="button"
                onClick={() => setMode('hours')}
                className={`btn ${mode === 'hours' ? 'btn-solid-cyan' : 'btn-secondary'}`}
                style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
              >
                Hours (1-12)
              </button>
              <button
                type="button"
                onClick={() => setMode('minutes')}
                className={`btn ${mode === 'minutes' ? 'btn-solid-cyan' : 'btn-secondary'}`}
                style={{ padding: '0.35rem 0.9rem', fontSize: '0.8rem' }}
              >
                Minutes (00-59)
              </button>
            </div>

            {/* Circular Analog Clock Face (Fully responsive and centered) */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
              <div 
                ref={clockRef}
                onClick={handleDialInteraction}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onMouseMove={(e) => { if (isDragging) handleDialInteraction(e); }}
                onTouchStart={() => setIsDragging(true)}
                onTouchEnd={() => setIsDragging(false)}
                onTouchMove={(e) => { if (isDragging) handleDialInteraction(e); }}
                style={{
                  width: '270px',
                  height: '270px',
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, rgba(4, 16, 28, 0.95) 0%, rgba(2, 6, 14, 0.98) 100%)',
                  border: '2px solid rgba(0, 242, 195, 0.35)',
                  boxShadow: 'inset 0 0 30px rgba(0, 242, 195, 0.12), 0 10px 30px rgba(0, 0, 0, 0.8)',
                  position: 'relative',
                  cursor: 'pointer',
                  userSelect: 'none',
                  touchAction: 'none'
                }}
              >
                {/* Center Hub */}
                <div 
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: 'var(--brand-mint)',
                    boxShadow: '0 0 12px var(--brand-mint)',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 15,
                    pointerEvents: 'none'
                  }} 
                />

                {/* Animated Glowing Clock Hand */}
                <div 
                  style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    width: '2px',
                    height: `${dialRadius}px`,
                    background: 'linear-gradient(to top, var(--brand-cyan), var(--brand-mint))',
                    boxShadow: '0 0 10px rgba(0, 242, 195, 0.8)',
                    transformOrigin: 'top center',
                    transform: `translate(-50%, 0) rotate(${handAngle + 180}deg)`,
                    transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
                    zIndex: 5,
                    pointerEvents: 'none'
                  }}
                >
                  {/* Selector Circle at the Hand's tip */}
                  <div 
                    style={{
                      position: 'absolute',
                      bottom: '-18px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: 'rgba(0, 242, 195, 0.35)',
                      border: '2px solid var(--brand-cyan)',
                      boxShadow: '0 0 16px rgba(0, 242, 195, 0.8)',
                      zIndex: 6
                    }} 
                  />
                </div>

                {/* Direct Clickable Numbers on Clock Face */}
                {mode === 'hours' ? (
                  hoursList.map((h, i) => {
                    const angle = (i * 30 - 90) * (Math.PI / 180);
                    const x = 135 + dialRadius * Math.cos(angle) - 18;
                    const y = 135 + dialRadius * Math.sin(angle) - 18;
                    const isSelected = hour === h;

                    return (
                      <button
                        key={`hour-${h}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleHourSelect(h);
                        }}
                        style={{
                          position: 'absolute',
                          left: `${x}px`,
                          top: `${y}px`,
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.98rem',
                          fontWeight: isSelected ? '800' : '600',
                          color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                          background: isSelected ? 'rgba(0, 242, 195, 0.25)' : 'transparent',
                          border: isSelected ? '1px solid var(--brand-cyan)' : 'none',
                          cursor: 'pointer',
                          zIndex: 10,
                          fontFamily: "'Space Grotesk', sans-serif",
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {h}
                      </button>
                    );
                  })
                ) : (
                  minutesList.map((m, i) => {
                    const angle = (i * 30 - 90) * (Math.PI / 180);
                    const x = 135 + dialRadius * Math.cos(angle) - 18;
                    const y = 135 + dialRadius * Math.sin(angle) - 18;
                    const isSelected = Math.round(minute / 5) * 5 % 60 === m;

                    return (
                      <button
                        key={`min-${m}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMinuteSelect(m);
                        }}
                        style={{
                          position: 'absolute',
                          left: `${x}px`,
                          top: `${y}px`,
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '0.88rem',
                          fontWeight: isSelected ? '800' : '500',
                          color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                          background: isSelected ? 'rgba(0, 242, 195, 0.25)' : 'transparent',
                          border: isSelected ? '1px solid var(--brand-cyan)' : 'none',
                          cursor: 'pointer',
                          zIndex: 10,
                          fontFamily: "'Space Grotesk', sans-serif",
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {String(m).padStart(2, '0')}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Quick Presets & Confirm Action */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', borderRadius: '8px' }}
                  onClick={() => {
                    setHour(12);
                    setMinute(0);
                    setAmpm('PM');
                    notifyChange(12, 0, 'PM');
                  }}
                >
                  12:00 PM
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', borderRadius: '8px' }}
                  onClick={() => {
                    setHour(6);
                    setMinute(30);
                    setAmpm('PM');
                    notifyChange(6, 30, 'PM');
                  }}
                >
                  06:30 PM
                </button>
              </div>

              <button
                type="button"
                className="btn btn-solid-cyan"
                style={{ padding: '0.45rem 1.25rem', fontSize: '0.88rem' }}
                onClick={() => setIsOpen(false)}
              >
                <Check size={15} /> Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
