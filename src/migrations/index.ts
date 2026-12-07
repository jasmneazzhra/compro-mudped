import * as migration_20261206_082641_initial from './20261206_082641_initial';
import * as migration_20261206_175110_floating_wa from './20261206_175110_floating_wa';
import * as migration_20261206_180314_consultations from './20261206_180314_consultations';
import * as migration_20261206_181354_intern_registration from './20261206_181354_intern_registration';
import * as migration_20261206_183232_blog from './20261206_183232_blog';

export const migrations = [
  {
    up: migration_20261206_082641_initial.up,
    down: migration_20261206_082641_initial.down,
    name: '20261206_082641_initial',
  },
  {
    up: migration_20261206_175110_floating_wa.up,
    down: migration_20261206_175110_floating_wa.down,
    name: '20261206_175110_floating_wa',
  },
  {
    up: migration_20261206_180314_consultations.up,
    down: migration_20261206_180314_consultations.down,
    name: '20261206_180314_consultations',
  },
  {
    up: migration_20261206_181354_intern_registration.up,
    down: migration_20261206_181354_intern_registration.down,
    name: '20261206_181354_intern_registration',
  },
  {
    up: migration_20261206_183232_blog.up,
    down: migration_20261206_183232_blog.down,
    name: '20261206_183232_blog'
  },
];
