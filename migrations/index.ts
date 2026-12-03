import * as migration_20261124_082845_initial from './20261124_082845_initial';
import * as migration_20261125_162029_booking_requests from './20261125_162029_booking_requests';
import * as migration_20261203_092154_blob_object_key from './20261203_092154_blob_object_key';

export const migrations = [
  {
    up: migration_20261124_082845_initial.up,
    down: migration_20261124_082845_initial.down,
    name: '20261124_082845_initial',
  },
  {
    up: migration_20261125_162029_booking_requests.up,
    down: migration_20261125_162029_booking_requests.down,
    name: '20261125_162029_booking_requests',
  },
  {
    up: migration_20261203_092154_blob_object_key.up,
    down: migration_20261203_092154_blob_object_key.down,
    name: '20261203_092154_blob_object_key'
  },
];
