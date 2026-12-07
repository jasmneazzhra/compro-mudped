import * as migration_20261206_082641_initial from './20261206_082641_initial';
import * as migration_20261206_175110_floating_wa from './20261206_175110_floating_wa';
import * as migration_20261206_180314_consultations from './20261206_180314_consultations';
import * as migration_20261206_181354_intern_registration from './20261206_181354_intern_registration';
import * as migration_20261206_183232_blog from './20261206_183232_blog';
import * as migration_20261207_040900_rubi_wardrobe from './20261207_040900_rubi_wardrobe';
import * as migration_20261207_045459_rubi_hint from './20261207_045459_rubi_hint';
import * as migration_20261207_074400_rubi_hero_lines from './20261207_074400_rubi_hero_lines';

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
    name: '20261206_183232_blog',
  },
  {
    up: migration_20261207_040900_rubi_wardrobe.up,
    down: migration_20261207_040900_rubi_wardrobe.down,
    name: '20261207_040900_rubi_wardrobe',
  },
  {
    up: migration_20261207_045459_rubi_hint.up,
    down: migration_20261207_045459_rubi_hint.down,
    name: '20261207_045459_rubi_hint',
  },
  {
    up: migration_20261207_074400_rubi_hero_lines.up,
    down: migration_20261207_074400_rubi_hero_lines.down,
    name: '20261207_074400_rubi_hero_lines'
  },
];
