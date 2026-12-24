const { chromium } = require('/home/claude/.npm-global/lib/node_modules/playwright');
module.exports.launch = () => chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
