import React, { useState } from 'react';
import { X, Check, Calendar, Clock, User, Image as ImageIcon, Sparkles } from 'lucide-react';
import CoolDatePicker from './CoolDatePicker';
import ClockTimePicker from './ClockTimePicker';
import { processImageFile } from '../utils/image';
import { eventsService } from '../services/supabase';

export default function EditEventModal({ event, onClose, onSave }) {
  const [submitting, setSubmitting] = useState(false);

  const initialDate = event.event_time
    ? new Date(event.event_time).toISOString().split('T')[0]
    : new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const initialHour = event.event_time ? new Date(event.event_time).getUTCHours() % 12 || 12 : 12;
  const initialMinute = event.event_time ? new Date(event.event_time).getUTCMinutes() : 0;
  const initialAmpm = event.event_time && new Date(event.event_time).getUTCHours() >= 12 ? 'PM' : 'AM';

  const [dateVal, setDateVal] = useState(initialDate);
  const [timeState, setTimeState] = useState({
    hour: initialHour,
    minute: initialMinute,
    ampm: initialAmpm,
    time24: `${String(event.event_time ? new Date(event.event_time).getUTCHours() : 12).padStart(2, '0')}:${String(initialMinute).padStart(2, '0')}`
  });

  const [hostImagePreview, setHostImagePreview] = useState(event.host_image || null);
  const [bannerImagePreview, setBannerImagePreview] = useState(event.banner_image || null);

  const handleHostImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await processImageFile(file, 800, 800, 0.9);
    setHostImagePreview(base64);
  };

  const handleBannerImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await processImageFile(file, 2400, 1400, 0.88);
    setBannerImagePreview(base64);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const time24Val = timeState.time24 || '12:00';
      const eventTimeUtc = new Date(`${dateVal}T${time24Val}:00Z`).toISOString();

      const updatedData = {
        title: e.target.title.value,
        hostName: e.target.hostName.value,
        type: e.target.eventType.value,
        description: e.target.description.value,
        eventTime: eventTimeUtc,
        hostImage: hostImagePreview,
        bannerImage: bannerImagePreview
      };

      await eventsService.updateEvent(event.id, updatedData);
      onSave();
      onClose();
    } catch (err) {
      console.error('Error updating event:', err);
      alert('Failed to update event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div className="hero-tag" style={{ margin: 0 }}>
            <Sparkles size={12} /> EDIT SCHEDULED EVENT
          </div>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <X size={20} />
          </button>
        </div>

        <h2 style={{ fontSize: '1.6rem', color: '#ffffff', marginBottom: '0.5rem' }}>Edit Event Details</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
          Modify the event title, description, time in UTC, host avatar, and banner graphic.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Event Type</label>
            <select name="eventType" className="form-control" defaultValue={event.type || 'global'} required>
              <option value="global">Global Protocol Event</option>
              <option value="regional">Regional Community Event</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input type="text" name="title" className="form-control" defaultValue={event.title} required />
          </div>

          <div className="form-group">
            <label className="form-label">Host Name</label>
            <input type="text" name="hostName" className="form-control" defaultValue={event.host_name} required />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" rows="3" className="form-control" defaultValue={event.description} required></textarea>
          </div>

          {/* Date & Time */}
          <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1.25rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <CoolDatePicker 
                label="Date (UTC)"
                value={dateVal}
                onChange={(d) => setDateVal(d)}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <ClockTimePicker 
                label="Time (UTC)"
                value={timeState}
                onChange={(t) => setTimeState(t)}
              />
            </div>
          </div>

          {/* Image Uploads */}
          <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>Host Avatar / Logo</label>
              {hostImagePreview ? (
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <img src={hostImagePreview} alt="Host Avatar" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--brand-cyan)' }} />
                  <button type="button" onClick={() => setHostImagePreview(null)} style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '18px', height: '18px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <input type="file" accept="image/*" onChange={handleHostImageChange} className="form-control" style={{ padding: '0.4rem', fontSize: '0.8rem' }} />
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ fontSize: '0.82rem' }}>Event Banner Graphic</label>
              {bannerImagePreview ? (
                <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
                  <img src={bannerImagePreview} alt="Banner" style={{ width: '100%', height: '50px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-glass)' }} />
                  <button type="button" onClick={() => setBannerImagePreview(null)} style={{ position: 'absolute', top: '2px', right: '2px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '18px', height: '18px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={10} />
                  </button>
                </div>
              ) : (
                <input type="file" accept="image/*" onChange={handleBannerImageChange} className="form-control" style={{ padding: '0.4rem', fontSize: '0.8rem' }} />
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="submit" className="btn btn-solid-cyan" style={{ flex: 1, padding: '0.7rem' }} disabled={submitting}>
              <Check size={16} /> {submitting ? 'Saving...' : 'Update Event'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 0.6, padding: '0.7rem' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
