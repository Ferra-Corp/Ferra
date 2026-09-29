import { QueryResult } from "pg";
import { Database } from "../../Config/Database";
import {
  createEventDTO,
  Event,
  EventFilters,
  EventRepository,
  updateEventDTO,
} from "./event.types";

export class EventRepo implements EventRepository {
  constructor(private db: Database) {}

  async createEvent(
    details: createEventDTO & { initiator: string },
  ): Promise<Event> {
    try {
      const sqlString: string =
          "INSERT INTO events(title,description,initiator,priority,event_date) VALUES($1,$2,$3,$4,$5) RETURNING *",
        sqlQuery = await this.db.query(sqlString, [
          details.title,
          details.description,
          details.initiator,
          details.priority,
          details.event_date,
        ]);

      if (!sqlQuery) throw new Error("SQL Query creating error");

      const newEventSQL = sqlQuery as QueryResult<Event>,
        eventRecord = newEventSQL.rows[0];

      return eventRecord;
    } catch (error) {
      throw error;
    }
  }

  async editEvent(eventId: string, details: updateEventDTO): Promise<Event> {
    try {
      let keys: string[] = [],
        values: any[] = [],
        paramIndex: number = 2;

      for (let [key, value] of Object.entries(details)) {
        keys.push(`${key}=$${paramIndex++}`);
        values.push(value);
      }

      keys.push("updated_at=CURRENT_TIMESTAMP");

      const editSQL = `UPDATE events SET ${keys.join(",")} WHERE id=$1 RETURNING *`,
        editQuery = await this.db.query(editSQL, [eventId, ...values]);

      if (!editQuery) throw new Error("SQL Query editing error");

      const resultSQL = editQuery as QueryResult<Event>,
        resultRecord = resultSQL.rows[0];

      return resultRecord;
    } catch (error) {
      throw error;
    }
  }

  async getAllEvents(filters?: EventFilters): Promise<Event[]> {
    try {
      let conditions: string[] = [],
        values: any[] = [],
        paramIndex: number = 1;

      if (filters?.from) {
        conditions.push(`event_date>=$${paramIndex++}`);
        values.push(filters.from);
      }

      if (filters?.to) {
        conditions.push(`event_date<=$${paramIndex++}`);
        values.push(filters.to);
      }

      if (filters?.priority) {
        conditions.push(`priority=$${paramIndex++}`);
        values.push(filters.priority);
      }

      const whereClause =
          conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
        sqlString = `SELECT * FROM events ${whereClause} ORDER BY event_date DESC`,
        sqlQuery = await this.db.query(sqlString, values);

      if (!sqlQuery) throw new Error("Retrieving all events");

      const recordsSQL = sqlQuery as QueryResult<Event>,
        records = recordsSQL.rows;

      return records;
    } catch (error) {
      throw error;
    }
  }

  async getEvent(eventId: string): Promise<Event | null> {
    try {
      const sqlString = "SELECT * FROM events WHERE id=$1",
        sqlQuery = await this.db.query(sqlString, [eventId]);

      if (!sqlQuery) throw new Error("Retrieving event error");

      const recordsSQL = sqlQuery as QueryResult<Event>,
        record = recordsSQL.rows[0];

      return record ?? null;
    } catch (error) {
      throw error;
    }
  }

  async deleteEvent(eventId: string): Promise<void> {
    try {
      const sqlString: string = "DELETE FROM events WHERE id=$1",
        sqlQuery = await this.db.query(sqlString, [eventId]);

      if (!sqlQuery) throw new Error("Deleting an event");
    } catch (error) {
      throw error;
    }
  }
}
