import { runAll } from './harness';

import './router.test';
import './validation.test';
import './loader.test';
import './sidecar.test';
import './plugin.test';
import './diagnostics.test';
import './startup.test';
import './errors.test';

runAll();
