import * as migration_20261124_082845_initial from './20261124_082845_initial';
import * as migration_20261125_162029_booking_requests from './20261125_162029_booking_requests';

export const migrations = [
  {
    up: migration_20261124_082845_initial.up,
    down: migration_20261124_082845_initial.down,
    name: '20261124_082845_initial',
  },
  {
    up: migration_20261125_162029_booking_requests.up,
    down: migration_20261125_162029_booking_requests.down,
    name: '20261125_162029_booking_requests'
  },
];
