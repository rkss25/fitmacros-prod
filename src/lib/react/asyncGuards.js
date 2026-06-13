export function createAsyncGuard() {
  let active = true;

  return {
    isActive() {
      return active;
    },

    run(callback) {
      if (!active || typeof callback !== 'function') {
        return undefined;
      }

      return callback();
    },

    dispose() {
      active = false;
    },
  };
}
