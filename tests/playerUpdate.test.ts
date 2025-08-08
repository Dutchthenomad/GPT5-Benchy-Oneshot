import { EventRegistry } from '../src/lib/EventRegistry';

describe('EventRegistry', () => {
  test('infer schema from object', () => {
    const er = new EventRegistry();
    const schema = er.inferSchema({ a: 1, b: null, c: 'x' });
    expect(schema.a.type).toBe('number');
    expect(schema.b.nullable).toBe(true);
    expect(schema.c.example).toBe('x');
  });
});
