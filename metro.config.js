import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getDefaultConfig } from 'expo/metro-config';

const projectRoot = path.dirname(fileURLToPath(import.meta.url));
const config = getDefaultConfig(projectRoot);

export default config;
