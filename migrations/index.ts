import * as migration_20261124_082845_initial from './20261124_082845_initial';
import * as migration_20261125_162029_booking_requests from './20261125_162029_booking_requests';
import * as migration_20261203_092154_blob_object_key from './20261203_092154_blob_object_key';
import * as migration_20261216_113450_site_notice from './20261216_113450_site_notice';
import * as migration_20261216_140145_booking_cas from './20261216_140145_booking_cas';
import * as migration_20261217_104009_services_booking_only from './20261217_104009_services_booking_only';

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
    name: '20261203_092154_blob_object_key',
  },
  {
    up: migration_20261216_113450_site_notice.up,
    down: migration_20261216_113450_site_notice.down,
    name: '20261216_113450_site_notice',
  },
  {
    up: migration_20261216_140145_booking_cas.up,
    down: migration_20261216_140145_booking_cas.down,
    name: '20261216_140145_booking_cas',
  },
  {
    up: migration_20261217_104009_services_booking_only.up,
    down: migration_20261217_104009_services_booking_only.down,
    name: '20261217_104009_services_booking_only'
  },
];
