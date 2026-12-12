import { createApp } from '@backstage/frontend-defaults';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { shellModule } from './modules/shell/Shell';
import { homeModule } from './modules/home';
import { apisModule, catalogModule } from './modules/catalog';

export default createApp({
  features: [catalogPlugin, shellModule, homeModule, catalogModule, apisModule],
});
