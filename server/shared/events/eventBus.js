// simple event bus implementing the observer pattern
// any module can emit events and any module can listen
// this keeps modules decoupled from each other

class EventBus {
  constructor() {
    this.listeners = {};
  }

  // subscribe to an event
  on(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
    console.log(`event bus: new listener registered for "${event}"`);
  }

  // emit an event to all listeners
  emit(event, data) {
    const handlers = this.listeners[event];
    if (!handlers || handlers.length === 0) {
      return;
    }

    console.log(`event bus: emitting "${event}" to ${handlers.length} listener(s)`);

    // run all handlers async so one slow handler doesnt block others
    handlers.forEach((handler) => {
      try {
        handler(data);
      } catch (err) {
        console.error(`event bus: error in handler for "${event}":`, err);
      }
    });
  }

  // remove a listener (useful for cleanup)
  off(event, callback) {
    if (!this.listeners[event]) return;
    this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback);
  }
}

// single instance shared across the app
const eventBus = new EventBus();

module.exports = eventBus;
