import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, Check, X, Trash2, Calendar, Users, Radio, ArrowLeft, Clock, User, Image as ImageIcon, Edit3, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ClockTimePicker from '../components/ClockTimePicker';
import CoolDatePicker from '../components/CoolDatePicker';
import EditEventModal from '../components/EditEventModal';
import { eventsService } from '../services/supabase';
import { processImageFile } from '../utils/image';

function RequestApprovalCard({ req, onApprove, onReject }) {
  const defaultDate = req.event_time 
    ? new Date(req.event_time).toISOString().split('T')[0]
    : new Date(Date.now() + 86400000).toISOString().split('T')[0];

  const defaultHour = req.event_time ? new Date(req.event_time).getUTCHours() % 12 || 12 : 12;
  const defaultMinute = req.event_time ? new Date(req.event_time).getUTCMinutes() : 0;
  const defaultAmpm = req.event_time && new Date(req.event_time).getUTCHours() >= 12 ? 'PM' : 'AM';

  const [timeState, setTimeState] = useState({
    hour: defaultHour,
    minute: defaultMinute,
    ampm: defaultAmpm,
    time24: `${String(req.event_time ? new Date(req.event_time).getUTCHours() : 12).padStart(2, '0')}:${String(defaultMinute).padStart(2, '0')}`
  });

  const [dateVal, setDateVal] = useState(defaultDate);
  const [hostImagePreview, setHostImagePreview] = useState(req.host_image || null);
  const [bannerImagePreview, setBannerImagePreview] = useState(req.banner_image || null);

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

  const handleApproveSubmit = (e) => {
    e.preventDefault();
    const finalDate = dateVal || defaultDate;
    const time24Val = timeState.time24 || '12:00';
    const utcDate = new Date(`${finalDate}T${time24Val}:00Z`).toISOString();

    onApprove(req.id, { 
      eventTime: utcDate,
      bannerImage: bannerImagePreview,
      hostImage: hostImagePreview
    });
  };

  return (
    <div className="card" style={{ marginBottom: '1.25rem' }}>
      <h3 style={{ color: 'var(--brand-cyan)', fontSize: '1.25rem', marginBottom: '0.4rem' }}>{req.title}</h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginBottom: '0.8rem', lineHeight: '1.5' }}>{req.description}</p>
      
      <div style={{ background: 'rgba(0, 242, 195, 0.05)', padding: '0.75rem 1rem', borderRadius: '10px', marginBottom: '1rem', border: '1px solid rgba(0, 242, 195, 0.15)', fontSize: '0.88rem' }}>
        <p style={{ margin: '0 0 4px 0' }}><strong>Host:</strong> {req.host_name}</p>
        <p style={{ margin: 0, color: 'var(--brand-cyan)' }}><strong>Discord Username:</strong> {req.discord_name}</p>
        {req.event_time && (
          <p style={{ margin: '4px 0 0 0', color: 'var(--brand-mint)', fontSize: '0.82rem' }}>
            <strong>Proposed Time (UTC):</strong> {new Date(req.event_time).toUTCString()}
          </p>
        )}
      </div>

      <form onSubmit={handleApproveSubmit}>
        <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <CoolDatePicker 
              label="Date (UTC)"
              value={defaultDate}
              onChange={(d) => setDateVal(d)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <ClockTimePicker 
              label="Time (UTC Round Clock)"
              value={timeState}
              onChange={(t) => setTimeState(t)}
            />
          </div>
        </div>

        {/* Host Avatar & Banner with Preview */}
        <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" style={{ fontSize: '0.82rem' }}>Host Avatar / Logo</label>
            {hostImagePreview ? (
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <img src={hostImagePreview} alt="Host Avatar" style={{ width: '45px', height: '45px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--brand-cyan)' }} />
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
                <img src={bannerImagePreview} alt="Banner" style={{ width: '100%', height: '45px', borderRadius: '6px', objectFit: 'cover', border: '1px solid var(--border-glass)' }} />
                <button type="button" onClick={() => setBannerImagePreview(null)} style={{ position: 'absolute', top: '2px', right: '2px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '18px', height: '18px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={10} />
                </button>
              </div>
            ) : (
              <input type="file" accept="image/*" onChange={handleBannerImageChange} className="form-control" style={{ padding: '0.4rem', fontSize: '0.8rem' }} />
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button type="submit" className="btn btn-solid-cyan" style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem', flex: 1 }}>
            <Check size={14} /> Approve & Schedule
          </button>
          <button 
            type="button" 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem 1.1rem', fontSize: '0.85rem', color: 'var(--danger)', borderColor: 'rgba(244, 63, 94, 0.4)' }} 
            onClick={() => onReject(req.id)}
          >
            <X size={14} /> Reject
          </button>
        </div>
      </form>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createDateVal, setCreateDateVal] = useState(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [createTimeState, setCreateTimeState] = useState({ hour: 12, minute: 0, ampm: 'PM', time24: '12:00' });
  
  const [createHostImage, setCreateHostImage] = useState(null);
  const [createBannerImage, setCreateBannerImage] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  const fetchData = async () => {
    try {
      const [reqsData, evtsData] = await Promise.all([
        eventsService.getHostRequests('pending'),
        eventsService.getEvents()
      ]);
      setRequests(Array.isArray(reqsData) ? reqsData : []);
      setEvents(Array.isArray(evtsData) ? evtsData : []);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    }
  };

  useEffect(() => {
    // Check persistent session
    const session = localStorage.getItem('fermah_admin_session');
    if (!session) {
      navigate('/admin/login', { replace: true });
      return;
    }
    fetchData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('fermah_admin_session');
    navigate('/');
  };

  const handleApprove = async (id, body) => {
    await eventsService.approveHostRequest(id, body);
    fetchData();
  };

  const handleReject = async (id) => {
    await eventsService.rejectHostRequest(id);
    fetchData();
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this event from Fermah schedule?')) {
      await eventsService.deleteEvent(id);
      fetchData();
    }
  };

  const handleHostImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await processImageFile(file, 800, 800, 0.9);
    setCreateHostImage(base64);
  };

  const handleBannerImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await processImageFile(file, 2400, 1400, 0.88);
    setCreateBannerImage(base64);
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const finalDate = createDateVal || new Date(Date.now() + 86400000).toISOString().split('T')[0];
      const time24Val = createTimeState.time24 || '12:00';
      const utcDate = new Date(`${finalDate}T${time24Val}:00Z`).toISOString();

      await eventsService.createEvent({
        title: e.target.title.value,
        description: e.target.description.value,
        hostName: e.target.hostName.value,
        eventTime: utcDate,
        type: e.target.eventType.value,
        bannerImage: createBannerImage,
        hostImage: createHostImage
      });

      e.target.reset();
      setCreateHostImage(null);
      setCreateBannerImage(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error creating event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: '3rem', paddingBottom: '6rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div className="hero-tag" style={{ marginBottom: '0.6rem' }}>
            <ShieldCheck size={13} /> FERMAH GOVERNANCE & OPERATIONS
          </div>
          <h1 style={{ fontSize: '2.6rem', color: '#ffffff' }}>Admin Dashboard</h1>
        </div>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            <ArrowLeft size={15} /> View Public Stream
          </button>
          <button 
            className="btn btn-secondary" 
            style={{ color: 'var(--danger)', borderColor: 'rgba(244, 63, 94, 0.4)', display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={handleLogout}
          >
            <LogOut size={15} /> Log Out
          </button>
        </div>
      </div>

      <div className="admin-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
        {/* Left Column: Pending Requests */}
        <div>
          <div className="section-header">
            <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
              <Users size={20} color="var(--brand-purple)" /> Pending Host Requests
            </h2>
            <span className="badge-fermah badge-regional">{requests.length} Pending</span>
          </div>

          {requests.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--text-secondary)' }}>
              <p>No pending host applications at this time.</p>
            </div>
          )}

          {requests.map(req => (
            <RequestApprovalCard 
              key={req.id}
              req={req}
              onApprove={(id, body) => handleApprove(id, body)}
              onReject={(id) => handleReject(id)}
            />
          ))}
        </div>

        {/* Right Column: Create & Manage Events */}
        <div>
          <div className="section-header">
            <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
              <Plus size={20} color="var(--brand-cyan)" /> Schedule New Event
            </h2>
          </div>

          <form className="card" onSubmit={handleCreateEvent} style={{ marginBottom: '2.5rem' }}>
            <div className="form-group">
              <label className="form-label">Event Type</label>
              <select name="eventType" className="form-control" required>
                <option value="global">Global Protocol Event</option>
                <option value="regional">Regional Community Event</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Event Title</label>
              <input type="text" name="title" className="form-control" placeholder="e.g. Fermah Testnet Launch & AMA" required />
            </div>
            <div className="form-group">
              <label className="form-label">Host Name</label>
              <input type="text" name="hostName" className="form-control" placeholder="e.g. Fermah Core Team" required />
            </div>

            {/* Host Avatar Upload with Preview */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <User size={14} color="var(--brand-cyan)" /> Host Avatar Image (Any resolution)
              </label>
              {createHostImage ? (
                <div style={{ position: 'relative', display: 'inline-block', marginTop: '6px' }}>
                  <img src={createHostImage} alt="Host Avatar" style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--brand-cyan)' }} />
                  <button type="button" onClick={() => setCreateHostImage(null)} style={{ position: 'absolute', top: '-4px', right: '-4px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '20px', height: '20px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={12} />
                  </button>
                </div>
              ) : (
                <input type="file" accept="image/*" onChange={handleHostImageUpload} className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} />
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea name="description" rows="3" className="form-control" placeholder="Event overview, speaker bios, and streaming link details..." required></textarea>
            </div>

            {/* Event Banner Upload with Preview */}
            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <ImageIcon size={14} color="var(--brand-purple)" /> Event Banner Graphic (Any resolution)
              </label>
              {createBannerImage ? (
                <div style={{ position: 'relative', display: 'inline-block', width: '100%', marginTop: '6px' }}>
                  <img src={createBannerImage} alt="Banner" style={{ width: '100%', height: '80px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--border-glass)' }} />
                  <button type="button" onClick={() => setCreateBannerImage(null)} style={{ position: 'absolute', top: '4px', right: '4px', background: 'var(--danger)', border: 'none', borderRadius: '50%', width: '22px', height: '22px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={13} />
                  </button>
                </div>
              ) : (
                <input type="file" accept="image/*" onChange={handleBannerImageUpload} className="form-control" style={{ padding: '0.5rem', fontSize: '0.85rem' }} />
              )}
            </div>

            {/* Date and Round Clock UTC Time Picker */}
            <div className="form-grid-2col" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '1.5rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <CoolDatePicker 
                  label="Date (UTC)"
                  value={createDateVal}
                  onChange={(d) => setCreateDateVal(d)}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <ClockTimePicker 
                  label="Time (UTC Round Clock)"
                  value={createTimeState}
                  onChange={(t) => setCreateTimeState(t)}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-solid-cyan" style={{ width: '100%', padding: '0.8rem' }} disabled={loading}>
              <Radio size={16} /> {loading ? 'Publishing...' : 'Publish Fermah Event'}
            </button>
          </form>

          {/* Manage Published Events */}
          <div className="section-header">
            <h2 className="section-title" style={{ fontSize: '1.5rem' }}>
              <Calendar size={20} color="var(--brand-mint)" /> Published Schedule
            </h2>
            <span className="badge-fermah badge-global">{events.length} Total</span>
          </div>

          {events.length === 0 && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)' }}>
              <p>No events scheduled. Create one using the form above!</p>
            </div>
          )}

          {events.map(evt => (
            <div key={evt.id} className="card" style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h4 style={{ color: '#ffffff', fontSize: '1.05rem', marginBottom: '4px' }}>
                  {evt.title}
                  <span className={`badge-fermah ${evt.type === 'global' ? 'badge-global' : 'badge-regional'}`} style={{ marginLeft: '10px', fontSize: '0.7rem' }}>
                    {evt.type}
                  </span>
                </h4>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                  Time: {new Date(evt.event_time).toUTCString()} • Status: <span style={{ color: evt.status === 'upcoming' ? 'var(--brand-mint)' : 'var(--text-muted)', textTransform: 'capitalize' }}>{evt.status}</span>
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button 
                  className="btn btn-secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '5px' }} 
                  onClick={() => setEditingEvent(evt)}
                >
                  <Edit3 size={13} /> Edit
                </button>
                <button 
                  className="btn btn-secondary" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.82rem', color: 'var(--danger)', borderColor: 'rgba(244, 63, 94, 0.4)' }} 
                  onClick={() => handleDelete(evt.id)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EDIT EVENT MODAL */}
      {editingEvent && (
        <EditEventModal 
          event={editingEvent} 
          onClose={() => setEditingEvent(null)} 
          onSave={fetchData} 
        />
      )}
    </div>
  );
}
