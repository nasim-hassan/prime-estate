/**
 * Data Service Layer - Production Ready
 * 
 * Access layer for reading data from Supabase.
 * Filters and sorting are applied server-side.
 */

import { supabase } from './supabaseClient';
import { Property, PropertyFilters, MeetingRequest, SiteVisitRequest } from './types';

// --- Properties ---

/**
 * Fetch a single property by ID with agent details and images
 */
export async function getPropertyById(id: string) {
  try {
    const { data, error } = await supabase
      .from('properties')
      .select(`
        *,
        agent:agents(
          id,
          name,
          email,
          phone,
          profile_image,
          bio
        ),
        images:property_images(
          image_url,
          display_order,
          is_primary
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) return { data: null, error: null };

    // Format for frontend
    const formattedData: Property = {
      ...data,
      priceNumeric: data.price_numeric,
      squareFeet: data.square_feet,
      propertyType: data.property_type,
      agentId: data.agent_id,
      createdAt: data.created_at,
      images: data.images
              ?.sort((a: any, b: any) => (a.display_order || 0) - (b.display_order || 0))
              .map((img: any) => img.image_url) || []
    };

    return { data: formattedData, error: null };
  } catch (err: any) {
    console.error('Error in getPropertyById:', err.message);
    return { data: null, error: err.message };
  }
}

/**
 * Fetch all properties with optional server-side filtering and sorting
 */
export async function getAllProperties(
  filters?: PropertyFilters, 
  sortBy: string = 'created_at', 
  sortOrder: 'asc' | 'desc' = 'desc'
) {
  try {
    // 1. Base Query
    let query = supabase
      .from('properties')
      .select(`
        id,
        title,
        price,
        price_numeric,
        city,
        area,
        bedrooms,
        bathrooms,
        square_feet,
        property_type,
        status,
        description,
        features,
        created_at,
        agent_id,
        images:property_images(image_url, is_primary)
      `);

    // 2. Apply Filters (Server-Side)
    if (filters) {
      // Status
      if (filters.status && filters.status.length > 0) {
        query = query.in('status', filters.status);
      }
      
      // Price Range
      if (filters.priceMin !== null) query = query.gte('price_numeric', filters.priceMin);
      if (filters.priceMax !== null) query = query.lte('price_numeric', filters.priceMax);

      // Cities & Areas
      if (filters.cities && filters.cities.length > 0) query = query.in('city', filters.cities);
      if (filters.areas && filters.areas.length > 0) query = query.in('area', filters.areas);

      // Property Type
      if (filters.propertyTypes && filters.propertyTypes.length > 0) {
        query = query.in('property_type', filters.propertyTypes);
      }

      // Specs
      if (filters.bedrooms !== null) query = query.gte('bedrooms', filters.bedrooms);
      if (filters.bathrooms !== null) query = query.gte('bathrooms', filters.bathrooms);
      if (filters.squareFeetMin !== null) query = query.gte('square_feet', filters.squareFeetMin);
      if (filters.squareFeetMax !== null) query = query.lte('square_feet', filters.squareFeetMax);
      
      // Search Query (title or description or city or area)
      if (filters.searchQuery) {
        const term = `%${filters.searchQuery}%`;
        query = query.or(`title.ilike.${term},description.ilike.${term},city.ilike.${term},area.ilike.${term}`);
      }
    }

    // 3. Apply Sorting
    // Map frontend sort fields to DB columns if necessary
    const dbSortField = sortBy === 'squareFeet' ? 'square_feet' :
                        sortBy === 'priceNumeric' ? 'price_numeric' :
                        sortBy === 'createdAt' ? 'created_at' :
                        sortBy;

    query = query.order(dbSortField, { ascending: sortOrder === 'asc' });

    // 4. Execute
    const { data, error } = await query;

    if (error) throw error;
    
    // 5. Format Data
    const formattedData: Property[] = (data || []).map((p: any) => ({
      ...p,
      priceNumeric: p.price_numeric,
      squareFeet: p.square_feet,
      propertyType: p.property_type,
      agentId: p.agent_id,
      createdAt: p.created_at,
      images: p.images?.map((img: any) => img.image_url) || []
    }));

    return { data: formattedData, error: null };

  } catch (err: any) {
    console.error('Error in getAllProperties:', err.message);
    return { data: [], error: err.message };
  }
}

// --- Buyer Requests (Admin) ---

export async function getAllMeetingRequests() {
  try {
    const { data, error } = await supabase
      .from('meeting_requests')
      .select('*, property:properties(title)')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Transform to match frontend type
    const formatted: MeetingRequest[] = (data || []).map((item: any) => ({
      id: item.id,
      propertyId: item.property_id,
      propertyTitle: item.property?.title,
      buyerName: item.buyer_name,
      buyerEmail: item.buyer_email,
      buyerPhone: item.buyer_phone,
      preferredDate: item.preferred_date,
      preferredTime: item.preferred_time,
      message: item.message,
      status: item.status,
      createdAt: item.created_at
    }));

    return { data: formatted, error: null };
  } catch (err: any) {
    console.error('Error fetching meeting requests:', err);
    return { data: [], error: err.message };
  }
}

export async function getAllSiteVisitRequests() {
  try {
    const { data, error } = await supabase
      .from('site_visit_requests')
      .select('*, property:properties(title)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    const formatted: SiteVisitRequest[] = (data || []).map((item: any) => ({
      id: item.id,
      propertyId: item.property_id,
      propertyTitle: item.property?.title,
      buyerName: item.buyer_name,
      buyerEmail: item.buyer_email,
      buyerPhone: item.buyer_phone,
      preferredDate: item.preferred_date,
      preferredTime: item.preferred_time,
      attendees: item.attendees,
      message: item.message,
      status: item.status,
      createdAt: item.created_at
    }));

    return { data: formatted, error: null };
  } catch (err: any) {
    console.error('Error fetching site visit requests:', err);
    return { data: [], error: err.message };
  }
}

export async function updateRequestStatus(
  id: string, 
  type: 'meeting' | 'site-visit', 
  status: 'New' | 'In Progress' | 'Completed' | 'Cancelled'
) {
  const table = type === 'meeting' ? 'meeting_requests' : 'site_visit_requests';
  const { error } = await supabase
    .from(table)
    .update({ status })
    .eq('id', id);
  
  if (error) throw error;
  return true;
}

// --- Notifications ---

export async function getNotifications(): Promise<{ data: Array<{
  id: string;
  type: string;
  title: string;
  message: string;
  reference_id: string;
  is_read: boolean;
  created_at: string;
}> }> {
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
      
    if (error) {
      console.error('Failed to fetch notifications:', error.message || error);
      return { data: [] };
    }
    
    return { data: data || [] };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error fetching notifications';
    console.error('Notifications fetch error:', errorMessage);
    return { data: [] };
  }
}

export async function markNotificationRead(id: string) {
  await supabase.from('notifications').update({ is_read: true }).eq('id', id);
}

export async function markAllNotificationsRead() {
  await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
}

// --- Agents ---

export async function getAllAgents() {
  const { data, error } = await supabase
    .from('agents')
    .select('*')
    .eq('is_active', true)
    .order('name');

  if (error) {
    console.error('Error fetching agents:', error);
    return { data: [], error: error.message };
  }
  
  return { data: data || [], error: null };
}

// --- Public Requests ---

export async function createMeetingRequest(data: any) {
  const { error } = await supabase
    .from('meeting_requests')
    .insert([{
      property_id: data.propertyId,
      buyer_name: data.buyerName,
      buyer_email: data.buyerEmail,
      buyer_phone: data.buyerPhone,
      preferred_date: data.preferredDate,
      preferred_time: data.preferredTime,
      message: data.message,
      status: 'New'
    }]);

  if (error) {
    console.error('Error creating meeting request:', error);
    throw new Error(error.message);
  }
  return { success: true, error: null };
}

export async function createSiteVisitRequest(data: any) {
  const { error } = await supabase
    .from('site_visit_requests')
    .insert([{
      property_id: data.propertyId,
      buyer_name: data.buyerName,
      buyer_email: data.buyerEmail,
      buyer_phone: data.buyerPhone,
      preferred_date: data.preferredDate,
      preferred_time: data.preferredTime,
      attendees: data.attendees,
      message: data.message,
      status: 'New'
    }]);

  if (error) {
    console.error('Error creating site visit request:', error);
    throw new Error(error.message);
  }
  return { success: true, error: null };
}

// --- Master Data (Cities, Types) ---

export async function getAllCities() {
  const { data, error } = await supabase.from('cities').select('*').order('name');
  if (error) throw error;
  return { data };
}

export async function createCity(name: string) {
  const { data, error } = await supabase.from('cities').insert([{ name }]).select().single();
  if (error) throw error;
  return { data };
}

export async function updateCity(id: string, name: string) {
  const { data, error } = await supabase.from('cities').update({ name }).eq('id', id).select().single();
  if (error) throw error;
  return { data };
}

export async function deleteCity(id: string) {
  const { error } = await supabase.from('cities').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function getAreasList() {
  const { data, error } = await supabase
    .from('areas')
    .select('*, city:cities(name)')
    .order('name');
    
  if (error) throw error;
  return {
    data: data.map((a: any) => ({
      ...a,
      city: a.city?.name // flatten city name
    }))
  };
}

export async function createArea(name: string, cityId: string) {
  const { data, error } = await supabase
    .from('areas')
    .insert([{ name, city_id: cityId }])
    .select()
    .single();
  if (error) throw error;
  return { data };
}

export async function deleteArea(id: string) {
  const { error } = await supabase.from('areas').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function getAllPropertyTypes() {
  const { data, error } = await supabase.from('property_types').select('*').order('name');
  if (error) throw error;
  return { data };
}

export async function createPropertyType(name: string) {
  const { data, error } = await supabase.from('property_types').insert([{ name }]).select().single();
  if (error) throw error;
  return { data };
}

export async function deletePropertyType(id: string) {
  const { error } = await supabase.from('property_types').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function getAllProjects() {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      *,
      area:areas(id, name, city:cities(name))
    `)
    .order('name');
    
  if (error) throw error;

  return {
    data: data.map((p: any) => ({
      ...p,
      areaName: p.area?.name,
      cityName: p.area?.city?.name
    }))
  };
}

export async function createProject(data: { name: string; developer: string; areaId: string; isActive: boolean }) {
  const { data: result, error } = await supabase
    .from('projects')
    .insert([{
      name: data.name,
      developer: data.developer,
      area_id: data.areaId,
      is_active: data.isActive
    }])
    .select()
    .single();
    
  if (error) throw error;
  return { data: result };
}

export async function deleteProject(id: string) {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
  return true;
}
