import { recordAudit } from "../Audit/audit.instance";
import { ServiceError } from "../../Utilities/Http";
import {
  createEventDTO,
  Event,
  EventFilters,
  EventRepository,
  EventService,
  updateEventDTO,
} from "./event.types";

const requiredCreateFields: (keyof createEventDTO)[] = [
  "title",
  "description",
  "priority",
  "event_date",
];
const editableFields: (keyof updateEventDTO)[] = [
  "description",
  "priority",
  "title",
  "event_date",
];

export class EventServ implements EventService {
  constructor(private repo: EventRepository) {}

  async createEvent(
    details: createEventDTO,
    actingUserId: string,
  ): Promise<Event> {
    try {
      if (!details)
        throw new ServiceError("Event details must be provided", 400);

      for (let key of requiredCreateFields) {
        const value = details[key];

        if (value === undefined || value === null)
          throw new ServiceError(`${key} has an invalid value`, 400);
      }

      const newEvent = await this.repo.createEvent({
        ...details,
        initiator: actingUserId,
      });

      await recordAudit({
        entity_type: "event",
        entity_id: newEvent.id,
        action: "create",
        user_id: actingUserId,
        new_values: newEvent,
      });

      return newEvent;
    } catch (error) {
      throw error;
    }
  }

  async editEvent(
    eventId: string,
    details: updateEventDTO,
    actingUserId: string,
  ): Promise<Event> {
    try {
      if (!eventId || !details)
        throw new ServiceError(
          "Event id and updatable fields must be provided",
          400,
        );

      let filteredPairs: Record<string, any> = {};

      for (let key of editableFields) {
        const value = details[key];

        if (value == undefined || value == null) continue;

        filteredPairs[key] = value;
      }

      if (Object.keys(filteredPairs).length <= 0)
        return await this.getEvent(eventId);

      const currentEvent = await this.repo.getEvent(eventId);

      if (!currentEvent) throw new ServiceError("Event not found", 404);

      const editedEvent = await this.repo.editEvent(
        eventId,
        filteredPairs as updateEventDTO,
      );

      await recordAudit({
        entity_type: "event",
        entity_id: eventId,
        action: "update",
        user_id: actingUserId,
        old_values: currentEvent,
        new_values: filteredPairs,
      });

      return editedEvent;
    } catch (error) {
      throw error;
    }
  }

  async getEvent(eventId: string): Promise<Event> {
    try {
      if (!eventId) throw new ServiceError("Event id must be provided", 400);

      const event = await this.repo.getEvent(eventId);

      if (!event) throw new ServiceError("Event not found", 404);

      return event;
    } catch (error) {
      throw error;
    }
  }

  async getAllEvents(filters?: EventFilters): Promise<Event[]> {
    try {
      return await this.repo.getAllEvents(filters);
    } catch (error) {
      throw error;
    }
  }

  async deleteEvent(eventId: string, actingUserId: string): Promise<void> {
    try {
      if (!eventId) throw new ServiceError("Event id must be provided", 400);

      const currentEvent = await this.repo.getEvent(eventId);

      if (!currentEvent) throw new ServiceError("Event not found", 404);

      await this.repo.deleteEvent(eventId);

      await recordAudit({
        entity_type: "event",
        entity_id: eventId,
        action: "delete",
        user_id: actingUserId,
        old_values: currentEvent,
      });
    } catch (error) {
      throw error;
    }
  }
}
