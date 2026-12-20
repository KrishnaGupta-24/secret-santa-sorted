import api from "../config/api";

// 1. Create an event
export const createEvent = async (eventData) => {
  const response = await api.post("/events", eventData);
  return response.data;
};

// 2. Join an event
export const joinEvent = async (inviteCode, displayName) => {
  const response = await api.post("/events/join", {
    invite_code: inviteCode,
    display_name: displayName,
  });

  return response.data;
};

// 3. Get event details
export const getEvent = async (eventId) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data;
};

// 4. Get event participants
export const getParticipants = async (eventId) => {
  const response = await api.get(
    `/events/${eventId}/participants`
  );

  return response.data;
};

// 5. Get personal wishlist
export const getWishlist = async (eventId) => {
  const response = await api.get(
    `/events/${eventId}/wishlist`
  );

  return response.data;
};

// 6. Update personal wishlist
export const updateWishlist = async (eventId, wishlist) => {
  const response = await api.put(
    `/events/${eventId}/wishlist`,
    { wishlist }
  );

  return response.data;
};

// 7. Update pairing restrictions
export const updateRestrictions = async (
  eventId,
  restrictions
) => {
  const response = await api.put(
    `/events/${eventId}/restrictions`,
    { restrictions }
  );

  return response.data;
};

// 8. Draw Secret Santa assignments
export const drawSecretSanta = async (eventId) => {
  const response = await api.post(
    `/events/${eventId}/draw`
  );

  return response.data;
};

// 9. Reveal assigned recipient
export const getAssignment = async (eventId) => {
  const response = await api.get(
    `/events/${eventId}/assignment`
  );

  return response.data;
};

// 10. Leave event and repair assignments
export const leaveEvent = async (eventId) => {
  const response = await api.post(
    `/events/${eventId}/dropout`
  );

  return response.data;
};
export async function getUserEvents() {
  const response = await api.get("/events");
  return response.data;
}
export const cancelEvent = async (eventId) => {
    const response = await api.post(`/events/${eventId}/cancel`);
    return response.data;
};