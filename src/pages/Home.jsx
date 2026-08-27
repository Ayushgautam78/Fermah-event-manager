import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatEventTime } from '../utils/time';
import { eventsService } from '../services/supabase';
import { CalendarPlus, Radio, Globe, MapPin, Clock, ArrowRight, User, Edit3, Sparkles, MessageSquare, Layers } from 'lucide-react';
import EditProposalModal from '../components/EditProposalModal';
import EditEventModal from '../components/EditEventModal';

function EventCard({ event, onEdit }) {
  const { dateStr, localTime, utcTime } = formatEventTime(event.event_time);
  const isEnded = event.status === 'ended';
  const isGlobal = event.type === 'global';

  return (
    <div className={`card ${isEnded ? 'ended' : ''}`} style={{ marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div style={{ flex: 1, minWidth: '280px' }}>
          {/* Tag & Type */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.85rem' }}>
            <span className={`badge-fermah ${isGlobal ? 'badge-global' : 'badge-regional'}`}>
              {isGlobal ? <Globe size={12} style={{ marginRight: '5px' }} /> : <MapPin size={12} style={{ marginRight: '5px' }} />}
              {event.type} Event
            </span>
            {isEnded && <span className="badge-fermah badge-ended">Concluded</span>}
          </div>

          {/* Title */}
          <h3 style={{ fontSize: '1.55rem', marginBottom: '0.65rem', color: '#ffffff' }}>
            {event.title}
          </h3>

          {/* Host info */}
          {event.host_name && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
              {event.host_image ? (
                <img 
                  src={event.host_image} 
                  alt={event.host_name} 
                  style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--brand-cyan)' }} 
                />
              ) : (
                <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(0, 242, 195, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-glass)' }}>
                  <User size={16} color="var(--brand-cyan)" />
                </div>
              )}
              <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem', fontWeight: '500' }}>
                Hosted by <span style={{ color: 'var(--brand-cyan)', fontWeight: '600' }}>{event.host_name}</span>
              </p>
            </div>
          )}

          {/* Description */}
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.96rem', lineHeight: '1.6' }}>
            {event.description}
          </p>

          {/* Event Banner Image if available */}
          {event.banner_image && (
            <div style={{ marginBottom: '1.25rem', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
              <img 
                src={event.banner_image} 
                alt="Event Banner" 
                style={{ width: '100%', maxHeight: '380px', objectFit: 'cover', display: 'block' }} 
              />
            </div>
          )}

          {/* Time and Metadata: Dynamic Local Time + UTC */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', color: '#e2e8f0', fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--brand-cyan)' }}>
              <Clock size={16} />
              <span style={{ fontWeight: '600' }}>{dateStr}</span>
            </div>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ color: 'var(--brand-mint)', fontWeight: '600' }}>{localTime}</span>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({utcTime})</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end' }}>
          <span className={`badge-fermah ${isEnded ? 'badge-ended' : 'badge-global'}`} style={{ padding: '0.45rem 0.9rem', fontSize: '0.78rem' }}>
            {isEnded ? 'Concluded' : 'Scheduled'}
          </span>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '5px' }}
            onClick={() => onEdit(event)}
          >
            <Edit3 size={13} /> Edit Event
          </button>
        </div>
      </div>
    </div>
  );
}

function ProposalCard({ proposal, onEdit }) {
  const { dateStr, localTime, utcTime } = formatEventTime(proposal.event_time);

  return (
    <div className="card" style={{ marginBottom: '1.5rem', borderColor: 'rgba(139, 92, 246, 0.35)', background: 'rgba(6, 16, 30, 0.85)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div style={{ flex: 1, minWidth: '280px' }}>
          {/* Header Tag */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '0.85rem' }}>
            <span className="badge-fermah badge-regional">
              <Sparkles size={12} style={{ marginRight: '5px' }} /> Proposal Under Review
            </span>
          </div>

          <h3 style={{ fontSize: '1.45rem', marginBottom: '0.65rem', color: '#ffffff' }}>
            {proposal.title}
          </h3>

          {/* Host & Discord Details */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {proposal.host_image ? (
              <img 
                src={proposal.host_image} 
                alt={proposal.host_name} 
                style={{ width: '34px', height: '34px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--brand-purple)' }} 
              />
            ) : (
              <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-glass)' }}>
                <User size={16} color="var(--brand-purple)" />
              </div>
            )}
            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.9rem' }}>
              Host: <strong style={{ color: '#ffffff' }}>{proposal.host_name}</strong>
            </p>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <p style={{ color: 'var(--brand-cyan)', margin: 0, fontSize: '0.88rem' }}>
              Discord: <strong>{proposal.discord_name}</strong>
            </p>
          </div>

          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem', fontSize: '0.94rem', lineHeight: '1.5' }}>
            {proposal.description}
          </p>

          {proposal.banner_image && (
            <div style={{ marginBottom: '1.25rem', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
              <img 
                src={proposal.banner_image} 
                alt="Proposal Banner" 
                style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' }} 
              />
            </div>
          )}

          {proposal.event_time && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', color: '#e2e8f0', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--brand-purple)' }}>
                <Clock size={15} />
                <span>Proposed Time: <strong>{dateStr}</strong></span>
              </div>
              <span style={{ color: 'var(--text-muted)' }}>•</span>
              <div>
                <span style={{ color: 'var(--brand-mint)' }}>{localTime}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginLeft: '4px' }}>({utcTime})</span>
              </div>
            </div>
          )}
        </div>

        <div>
          <button 
            className="btn btn-solid-cyan" 
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={() => onEdit(proposal)}
          >
            <Edit3 size={14} /> Edit Proposal
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'proposals'
  const [loading, setLoading] = useState(true);

  // Edit Modals State
  const [editingProposal, setEditingProposal] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);

  const loadData = async () => {
    try {
      const [eventsData, reqsData] = await Promise.all([
        eventsService.getEvents(),
        eventsService.getHostRequests('pending')
      ]);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setProposals(Array.isArray(reqsData) ? reqsData : []);
    } catch (err) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const safeEvents = Array.isArray(events) ? events : [];
  const globalEvents = safeEvents.filter(e => e.type === 'global');
  const regionalEvents = safeEvents.filter(e => e.type === 'regional');

  const scrollToSection = () => {
    document.getElementById('content-tabs-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="container" style={{ paddingBottom: '5rem' }}>
      {/* Hero Section */}
      <section className="hero-wrapper">
        <div>
          <div className="hero-tag">
            <Radio size={13} style={{ animation: 'pulseDot 1.5s infinite' }} /> FERMAH • EVENT HUB
          </div>
          <h1 className="hero-title">
            Events that <span className="brand-gradient-text">act.</span>
          </h1>
          <p className="hero-subtitle">
            Autonomous coordination and global scheduling for Fermah community calls, developer workshops, and protocol launches.
          </p>
          <div className="hero-actions">
            <button className="btn btn-solid-cyan" onClick={scrollToSection}>
              Explore Events <ArrowRight size={16} />
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/host-event')}>
              Host an Event
            </button>
          </div>
        </div>

        <div className="hero-mascot-wrapper">
          <img 
            src="/mascot.png" 
            alt="Fermah Mascot" 
            className="hero-mascot-img"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </div>
      </section>

      {/* Navigation Tabs for Events & Community Proposals */}
      <div id="content-tabs-section" style={{ marginBottom: '2.5rem' }}>
        <div style={{
          display: 'flex',
          gap: '10px',
          background: 'rgba(3, 10, 20, 0.7)',
          padding: '6px',
          borderRadius: '16px',
          border: '1px solid rgba(0, 242, 195, 0.15)',
          maxWidth: '520px'
        }}>
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            style={{
              flex: 1,
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.92rem',
              fontFamily: "'Space Grotesk', sans-serif",
              background: activeTab === 'events' ? 'linear-gradient(135deg, #00ffa3 0%, #00f2c3 100%)' : 'transparent',
              color: activeTab === 'events' ? '#030712' : 'var(--text-secondary)',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Globe size={16} /> Scheduled Events ({safeEvents.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('proposals')}
            style={{
              flex: 1,
              padding: '0.65rem 1rem',
              borderRadius: '12px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.92rem',
              fontFamily: "'Space Grotesk', sans-serif",
              background: activeTab === 'proposals' ? 'linear-gradient(135deg, #8b5cf6 0%, #00f2c3 100%)' : 'transparent',
              color: activeTab === 'proposals' ? '#ffffff' : 'var(--text-secondary)',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <Layers size={16} /> Host Proposals ({proposals.length})
          </button>
        </div>
      </div>

      {/* TAB 1: SCHEDULED EVENTS */}
      {activeTab === 'events' && (
        <div>
          {/* Global Events */}
          <section style={{ marginBottom: '4.5rem' }}>
            <div className="section-header">
              <h2 className="section-title">
                <Globe size={24} color="var(--brand-cyan)" /> Global Protocol Events
              </h2>
              <span className="badge-fermah badge-global">{globalEvents.length} Active</span>
            </div>

            {loading ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
                <p>Loading Fermah event stream...</p>
              </div>
            ) : globalEvents.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
                <p>No upcoming global events scheduled yet.</p>
              </div>
            ) : null}

            {globalEvents.map(e => (
              <EventCard key={e.id} event={e} onEdit={(evt) => setEditingEvent(evt)} />
            ))}
          </section>

          {/* Regional Events */}
          <section>
            <div className="section-header">
              <h2 className="section-title">
                <MapPin size={24} color="var(--brand-purple)" /> Regional & Community Events
              </h2>
              <button className="btn btn-primary" onClick={() => navigate('/host-event')}>
                <CalendarPlus size={16} /> Request Event Host
              </button>
            </div>

            {loading ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
                <p>Loading community events...</p>
              </div>
            ) : regionalEvents.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
                <p>No upcoming regional events. Be the first to host one!</p>
              </div>
            ) : null}

            {regionalEvents.map(e => (
              <EventCard key={e.id} event={e} onEdit={(evt) => setEditingEvent(evt)} />
            ))}
          </section>
        </div>
      )}

      {/* TAB 2: COMMUNITY HOST PROPOSALS */}
      {activeTab === 'proposals' && (
        <section>
          <div className="section-header">
            <div>
              <h2 className="section-title">
                <Layers size={24} color="var(--brand-purple)" /> Community Host Proposals
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: '4px 0 0 0' }}>
                All submitted community event proposals. Hosts can edit their proposals anytime before governance approval.
              </p>
            </div>
            <button className="btn btn-solid-cyan" onClick={() => navigate('/host-event')}>
              <CalendarPlus size={16} /> Submit New Proposal
            </button>
          </div>

          {loading ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem 1.5rem', color: 'var(--text-secondary)' }}>
              <p>Loading submitted proposals...</p>
            </div>
          ) : proposals.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '1.05rem', marginBottom: '1rem' }}>No pending host proposals at the moment.</p>
              <button className="btn btn-solid-cyan" onClick={() => navigate('/host-event')}>
                Submit a Proposal Now
              </button>
            </div>
          ) : null}

          {proposals.map(p => (
            <ProposalCard key={p.id} proposal={p} onEdit={(prop) => setEditingProposal(prop)} />
          ))}
        </section>
      )}

      {/* EDIT PROPOSAL MODAL */}
      {editingProposal && (
        <EditProposalModal 
          proposal={editingProposal} 
          onClose={() => setEditingProposal(null)} 
          onSave={loadData} 
        />
      )}

      {/* EDIT EVENT MODAL */}
      {editingEvent && (
        <EditEventModal 
          event={editingEvent} 
          onClose={() => setEditingEvent(null)} 
          onSave={loadData} 
        />
      )}
    </div>
  );
}
