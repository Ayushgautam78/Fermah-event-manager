import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Send, ArrowLeft, Calendar, User, Image as ImageIcon, X } from 'lucide-react';
import ClockTimePicker from '../components/ClockTimePicker';
import CoolDatePicker from '../components/CoolDatePicker';
import { eventsService } from '../services/supabase';
import { processImageFile } from '../utils/image';

export default function HostEvent() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [timeState, setTimeState] = useState({ hour: 12, minute: 0, ampm: 'PM', time24: '12:00' });
  
  // Image previews and processed base64 data
  const [hostImagePreview, setHostImagePreview] = useState(null);
  const [bannerImagePreview, setBannerImagePreview] = useState(null);
  const [processingImage, setProcessingImage] = useState(false);

  const handleHostImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setProcessingImage(true);
      const base64 = await processImageFile(file, 800, 800, 0.9);
      setHostImagePreview(base64);
    } catch (err) {
      console.error('Error processing host avatar:', err);
      alert('Error loading host picture. Please try another image file.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleBannerImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setProcessingImage(true);
      const base64 = await processImageFile(file, 2400, 1400, 0.88);
      setBannerImagePreview(base64);
    } catch (err) {
      console.error('Error processing banner:', err);
      alert('Error loading banner graphic. Please try another image file.');
    } finally {
      setProcessingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const dateVal = e.target.date.value;
    const time24Val = timeState.time24 || '12:00';
    const eventTimeUtc = new Date(`${dateVal}T${time24Val}:00Z`).toISOString();

    const payload = {
      title: e.target.title.value,
      description: e.target.description.value,
      hostName: e.target.hostName.value,
      discordName: e.target.discordName.value,
      eventTime: eventTimeUtc,
      bannerImage: bannerImagePreview,
      hostImage: hostImagePreview
    };

    try {
      await eventsService.createHostRequest(payload);
      alert('Your regional event request has been submitted to Fermah governance with your specified UTC time.');
      navigate('/');
    } catch (err) {
      console.error(err);
      alert('Error submitting request. Please check your data and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '3.5rem', paddingBottom: '6rem', maxWidth: '680px' }}>
      <button 
        onClick={() => navigate('/')} 
        className="btn btn-secondary" 
        style={{ marginBottom: '2rem', padding: '0.45rem 1rem', fontSize: '0.85rem' }}
      >
        <ArrowLeft size={14} /> Back to Events
      </button>

      <div className="card">
        <div style={{ marginBottom: '2rem' }}>
          <div className="hero-tag">
            <Sparkles size={12} /> COMMUNITY COORDINATION
          </div>
          <h1 style={{ fontSize: '2.4rem', color: '#ffffff', marginBottom: '0.5rem' }}>
            Host a <span className="brand-gradient-text">Regional Event</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.96rem', lineHeight: '1.6' }}>
            Schedule your community meetup or developer workshop proposal. Choose your date and time in <strong>UTC</strong> using our round clock picker and upload your host profile picture and banner.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Hostname</label>
            <input type="text" name="hostName" className="form-control" placeholder="e.g. Alex" required />
          </div>

          <div className="form-group">
            <label className="form-label">Discord Username</label>
            <input type="text" name="discordName" className="form-control" placeholder="e.g. alex#1234 or @alex" required />
          </div>

          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input type="text" name="title" className="form-control" placeholder="e.g. Fermah Zero-Knowledge Scaling Workshop" required />
          </div>

          {/* Date & Round Clock UTC Time Picker */}
          <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '1.5rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <CoolDatePicker 
                label="Proposed Date (UTC)"
                value={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                name="date"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <ClockTimePicker 
                label="Proposed Time (UTC Round Clock)"
                value={timeState}
                onChange={(t) => setTimeState(t)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Event Description & Agenda</label>
            <textarea 
              name="description" 
              className="form-control" 
              rows="3" 
              placeholder="Outline what participants will learn, key speakers, venue/links, and prerequisites..." 
              required
            ></textarea>
          </div>

          {/* Image Uploads: Host Profile Picture & Banner Graphic */}
          <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '1.5rem' }}>
            {/* Host Avatar */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={14} color="var(--brand-cyan)" /> Host Profile Picture
              </label>
              {hostImagePreview ? (
                <div style={{ position: 'relative', display: 'inline-block', marginTop: '6px' }}>
                  <img 
                    src={hostImagePreview} 
                    alt="Host Avatar Preview" 
                    style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand-cyan)' }} 
                  />
                  <button 
                    type="button" 
                    onClick={() => setHostImagePreview(null)}
                    style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '20px', height: '20px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleHostImageChange}
                  className="form-control" 
                  style={{ padding: '0.5rem', fontSize: '0.85rem' }} 
                />
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Any resolution or size (Auto-optimized)
              </span>
            </div>

            {/* Event Banner */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ImageIcon size={14} color="var(--brand-purple)" /> Event Banner Graphic
              </label>
              {bannerImagePreview ? (
                <div style={{ position: 'relative', display: 'inline-block', width: '100%', marginTop: '6px' }}>
                  <img 
                    src={bannerImagePreview} 
                    alt="Banner Preview" 
                    style={{ width: '100%', height: '70px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--border-glass)' }} 
                  />
                  <button 
                    type="button" 
                    onClick={() => setBannerImagePreview(null)}
                    style={{ position: 'absolute', top: '4px', right: '4px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  >
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleBannerImageChange}
                  className="form-control" 
                  style={{ padding: '0.5rem', fontSize: '0.85rem' }} 
                />
              )}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                Any resolution, HD, 4K or ultra-wide
              </span>
            </div>
          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-solid-cyan" style={{ flex: 1 }} disabled={submitting || processingImage}>
              <Send size={16} /> {submitting ? 'Submitting...' : 'Submit Host Request'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/')} style={{ flex: 0.6 }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
