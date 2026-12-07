import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

export default {
  experimental:{serverActions:{bodySizeLimit:'6mb'}},
};

initOpenNextCloudflareForDev();
