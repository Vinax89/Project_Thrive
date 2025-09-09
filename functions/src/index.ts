// This file is the entrypoint for all Firebase Functions.
// It should export all functions that are to be deployed.

// Example:
// export { yourFunction } from './your-function';
import { setGlobalOptions } from 'firebase-functions/v2';

setGlobalOptions({
  region: 'us-central1',
  maxInstances: 2,
});

export * from './transactions';
export * from './paystubs';
export * from './schedules';
export * from './reconcile';
export * from './budget/allocate';
