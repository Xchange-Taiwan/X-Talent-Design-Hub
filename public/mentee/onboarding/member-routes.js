// Product roots may be mounted together in the Design Hub or served on separate Sites
export function productRoot(role) {
  const {origin, hostname, pathname} = location;
  const local = ['127.0.0.1','localhost'].includes(hostname);
  const config = window.XTalentProductRoutes;
  if (config?.[role]) return new URL(config[role], origin).href;
  const hub = hostname.startsWith('xtalent-design-hub') || (local && location.port === '48923');
  if (hub) return new URL(role === 'mentor' ? '/identity/' : '/mentee/', origin).href;
  if (role === 'mentee') return new URL(pathname.startsWith('/mentee/') ? '/mentee/' : '/',origin).href;
  if(hostname.startsWith('xtalent-mentee-growth') || (local&&location.port==='48922'))return new URL('/identity/',origin).href;
  if (local) return location.protocol+'//'+hostname+':48921/';
  return 'https://xtalent-mentor-742.bonny80.chatgpt.site/';
}
export const memberUrl = (role,path='') => new URL(path.replace(/^\//,''),productRoot(role)).href;
