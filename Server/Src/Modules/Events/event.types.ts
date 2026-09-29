export type EventPriority =
  | "negligible"
  | "low"
  | "moderate"
  | "high"
  | "critical";

export type Event = {
  id: string;
  title: string;
  description: string;
  initiator: string;
  priority: EventPriority;
  event_date: string;
  created_at: string;
  updated_at: string | null;
};

export type createEventDTO = Pick<
  Event,
  "title" | "description" | "priority" | "event_date"
>;
export type updateEventDTO = Partial<createEventDTO>;

export type EventFilters = {
  from?: string;
  to?: string;
  priority?: EventPriority;
};

export interface EventRepository {
  createEvent: (
    details: createEventDTO & { initiator: string },
  ) => Promise<Event>;
  editEvent: (eventId: string, details: updateEventDTO) => Promise<Event>;
  getEvent: (eventId: string) => Promise<Event | null>;
  getAllEvents: (filters?: EventFilters) => Promise<Event[]>;
  deleteEvent: (eventId: string) => Promise<void>;
}
export interface EventService {
  createEvent: (
    details: createEventDTO,
    actingUserId: string,
  ) => Promise<Event>;
  editEvent: (
    eventId: string,
    details: updateEventDTO,
    actingUserId: string,
  ) => Promise<Event>;
  getEvent: (eventId: string) => Promise<Event>;
  getAllEvents: (filters?: EventFilters) => Promise<Event[]>;
  deleteEvent: (eventId: string, actingUserId: string) => Promise<void>;
}
