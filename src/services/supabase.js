import { createClient } from '@supabase/supabase-js';

// 1. Supabase Client Configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;
let isConfigured = false;

if (supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('https://')) {
  try {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
    isConfigured = true;
    console.log('[Fermah] Connected directly to Supabase Database.');
  } catch (err) {
    console.warn('[Fermah] Supabase client init notice:', err.message);
  }
} else {
  console.log('[Fermah] Running with Local Storage store. (Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env for live cloud database).');
}

export const isSupabaseActive = () => isConfigured;

// ====================================================================
// LocalStorage Fallback Store (Ensures 100% functionality before setup)
// ====================================================================
const LOCAL_STORAGE_EVENTS_KEY = 'fermah_events_store_v1';
const LOCAL_STORAGE_REQS_KEY = 'fermah_host_requests_store_v1';

const getLocalEvents = () => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_EVENTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalEvents = (events) => {
  localStorage.setItem(LOCAL_STORAGE_EVENTS_KEY, JSON.stringify(events));
};

const getLocalRequests = () => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_REQS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

const saveLocalRequests = (reqs) => {
  localStorage.setItem(LOCAL_STORAGE_REQS_KEY, JSON.stringify(reqs));
};

// ====================================================================
// Core Event & Host Management Operations
// ====================================================================

export const eventsService = {
  // Fetch All Events
  async getEvents() {
    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('events')
          .select('*')
          .order('event_time', { ascending: true });

        if (!error && Array.isArray(data)) {
          return data;
        }
        console.warn('Supabase getEvents notice:', error?.message);
      } catch (err) {
        console.error('Supabase fetch error, fallback to local store:', err);
      }
    }
    return getLocalEvents().sort((a, b) => new Date(a.event_time) - new Date(b.event_time));
  },

  // Create an Event (Global or Regional)
  async createEvent(eventData) {
    const newEvent = {
      title: eventData.title || '',
      description: eventData.description || '',
      event_time: eventData.eventTime || eventData.event_time,
      type: eventData.type || 'global',
      status: eventData.status || 'upcoming',
      host_name: eventData.hostName || eventData.host_name || '',
      banner_image: eventData.bannerImage || eventData.banner_image || null,
      host_image: eventData.hostImage || eventData.host_image || null,
      created_at: new Date().toISOString()
    };

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('events')
          .insert([newEvent])
          .select();

        if (!error && data && data.length > 0) {
          return data[0];
        }
        console.warn('Supabase createEvent notice:', error?.message);
      } catch (err) {
        console.error('Supabase createEvent error:', err);
      }
    }

    const local = getLocalEvents();
    const eventWithId = { id: 'evt_' + Math.random().toString(36).substr(2, 9), ...newEvent };
    local.push(eventWithId);
    saveLocalEvents(local);
    return eventWithId;
  },

  // Update an Existing Event
  async updateEvent(id, eventData) {
    const updatePayload = {
      title: eventData.title,
      description: eventData.description,
      event_time: eventData.eventTime || eventData.event_time,
      type: eventData.type || 'global',
      host_name: eventData.hostName || eventData.host_name,
      banner_image: eventData.bannerImage !== undefined ? eventData.bannerImage : eventData.banner_image,
      host_image: eventData.hostImage !== undefined ? eventData.hostImage : eventData.host_image
    };

    // Remove undefined keys
    Object.keys(updatePayload).forEach(key => updatePayload[key] === undefined && delete updatePayload[key]);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('events')
          .update(updatePayload)
          .eq('id', id)
          .select();

        if (!error && data && data.length > 0) {
          return data[0];
        }
        console.warn('Supabase updateEvent notice:', error?.message);
      } catch (err) {
        console.error('Supabase updateEvent error:', err);
      }
    }

    const local = getLocalEvents();
    const idx = local.findIndex(e => String(e.id) === String(id));
    if (idx !== -1) {
      local[idx] = { ...local[idx], ...updatePayload };
      saveLocalEvents(local);
      return local[idx];
    }
    return null;
  },

  // Delete an Event
  async deleteEvent(id) {
    if (isConfigured && supabase) {
      try {
        const { error } = await supabase
          .from('events')
          .delete()
          .eq('id', id);

        if (!error) return true;
        console.warn('Supabase deleteEvent notice:', error?.message);
      } catch (err) {
        console.error('Supabase deleteEvent error:', err);
      }
    }

    const local = getLocalEvents().filter(e => String(e.id) !== String(id));
    saveLocalEvents(local);
    return true;
  },

  // Get Host Requests (Filtered by status or all)
  async getHostRequests(status = null) {
    if (isConfigured && supabase) {
      try {
        let queryBuilder = supabase
          .from('host_requests')
          .select('*')
          .order('created_at', { ascending: false });

        if (status) {
          queryBuilder = queryBuilder.eq('status', status);
        }

        const { data, error } = await queryBuilder;

        if (!error && Array.isArray(data)) {
          return data;
        }
        console.warn('Supabase getHostRequests notice:', error?.message);
      } catch (err) {
        console.error('Supabase getHostRequests error:', err);
      }
    }

    const local = getLocalRequests();
    return status ? local.filter(r => r.status === status) : local;
  },

  // Create a Host Request
  async createHostRequest(reqData) {
    const newReq = {
      title: reqData.title || '',
      description: reqData.description || '',
      host_name: reqData.hostName || reqData.host_name || '',
      discord_name: reqData.discordName || reqData.discord_name || '',
      event_time: reqData.eventTime || reqData.event_time || null,
      banner_image: reqData.bannerImage || reqData.banner_image || null,
      host_image: reqData.hostImage || reqData.host_image || null,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('host_requests')
          .insert([newReq])
          .select();

        if (!error && data && data.length > 0) {
          return data[0];
        }
        console.warn('Supabase createHostRequest notice:', error?.message);
      } catch (err) {
        console.error('Supabase createHostRequest error:', err);
      }
    }

    const local = getLocalRequests();
    const reqWithId = { id: 'req_' + Math.random().toString(36).substr(2, 9), ...newReq };
    local.push(reqWithId);
    saveLocalRequests(local);
    return reqWithId;
  },

  // Update a Host Request (Allows Host to edit before approval)
  async updateHostRequest(id, reqData) {
    const updatePayload = {
      title: reqData.title,
      description: reqData.description,
      host_name: reqData.hostName || reqData.host_name,
      discord_name: reqData.discordName || reqData.discord_name,
      event_time: reqData.eventTime || reqData.event_time,
      banner_image: reqData.bannerImage !== undefined ? reqData.bannerImage : reqData.banner_image,
      host_image: reqData.hostImage !== undefined ? reqData.hostImage : reqData.host_image
    };

    // Clean undefined keys
    Object.keys(updatePayload).forEach(key => updatePayload[key] === undefined && delete updatePayload[key]);

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('host_requests')
          .update(updatePayload)
          .eq('id', id)
          .select();

        if (!error && data && data.length > 0) {
          return data[0];
        }
        console.warn('Supabase updateHostRequest notice:', error?.message);
      } catch (err) {
        console.error('Supabase updateHostRequest error:', err);
      }
    }

    const local = getLocalRequests();
    const idx = local.findIndex(r => String(r.id) === String(id));
    if (idx !== -1) {
      local[idx] = { ...local[idx], ...updatePayload };
      saveLocalRequests(local);
      return local[idx];
    }
    return null;
  },

  // Approve a Host Request
  async approveHostRequest(id, approvalData) {
    let requestObj = null;

    if (isConfigured && supabase) {
      try {
        const { data, error } = await supabase
          .from('host_requests')
          .update({ status: 'approved' })
          .eq('id', id)
          .select();

        if (!error && data && data.length > 0) {
          requestObj = data[0];
        }
      } catch (err) {
        console.error('Supabase approve error:', err);
      }
    } else {
      const local = getLocalRequests();
      const target = local.find(r => String(r.id) === String(id));
      if (target) {
        target.status = 'approved';
        requestObj = target;
        saveLocalRequests(local);
      }
    }

    if (requestObj) {
      await this.createEvent({
        title: requestObj.title,
        description: requestObj.description,
        eventTime: approvalData.eventTime || requestObj.event_time,
        type: 'regional',
        hostName: requestObj.host_name,
        bannerImage: approvalData.bannerImage || requestObj.banner_image || null,
        hostImage: approvalData.hostImage || requestObj.host_image || null
      });
      return true;
    }
    return false;
  },

  // Reject a Host Request
  async rejectHostRequest(id) {
    if (isConfigured && supabase) {
      try {
        await supabase
          .from('host_requests')
          .update({ status: 'rejected' })
          .eq('id', id);
        return true;
      } catch (err) {
        console.error('Supabase reject error:', err);
      }
    }

    const local = getLocalRequests();
    const target = local.find(r => String(r.id) === String(id));
    if (target) {
      target.status = 'rejected';
      saveLocalRequests(local);
    }
    return true;
  }
};
