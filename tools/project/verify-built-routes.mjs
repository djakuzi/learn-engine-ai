import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {collectRoutes,validateRoutes,missingBuiltRoutes} from './routes.mjs';
const root=fileURLToPath(new URL('../../',import.meta.url));
const pages=collectRoutes(root);
const errors=[...validateRoutes(pages),...missingBuiltRoutes(pages,join(root,'apps/documentation/build')).map(p=>`Missing generated page: ${p}`)];
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log(`Verified ${pages.length} documentation routes + 3 application routes.`);
