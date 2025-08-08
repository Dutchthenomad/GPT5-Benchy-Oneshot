export type Handler = (data: any) => Promise<void> | void;

export class EventRegistry {
  private registered = new Map<string, {schema?: any, handler: Handler, version?: string, firstSeen: number, processedCount: number}>();

  register(eventName: string, handler: Handler, schema?: any, version='1.0') {
    this.registered.set(eventName, { schema, handler, version, firstSeen: Date.now(), processedCount: 0 });
  }

  async process(eventName: string, data: any) {
    const r = this.registered.get(eventName);
    if (r) {
      r.processedCount++;
      await r.handler(data);
    } else {
      this.handleUnknown(eventName, data);
    }
  }

  handleUnknown(eventName: string, data: any) {
    console.warn(`Unknown event: ${eventName}`);
    // store raw event (service will persist)
  }

  inferSchema(data: any) {
    const schema: Record<string, any> = {};
    Object.entries(data || {}).forEach(([k, v]) => schema[k] = { type: typeof v, example: v, nullable: v === null });
    return schema;
  }
}
