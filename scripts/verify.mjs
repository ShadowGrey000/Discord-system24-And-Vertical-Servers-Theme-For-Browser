import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'extension');
const read = name => fs.readFileSync(path.join(dir, name), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
assert.deepEqual(manifest.permissions, ['storage']);
assert.deepEqual(manifest.content_scripts[0].matches, ['https://discord.com/*']);
assert(!manifest.background && !manifest.host_permissions);
for (const name of [...manifest.content_scripts[0].js, ...manifest.content_scripts[0].css, manifest.action.default_popup, 'popup.js', 'popup.css']) assert(fs.existsSync(path.join(dir,name)), name);
for (const name of ['settings.js','theme.js','nav.js','hud.js','popup.js']) {
  new vm.Script(read(name));
  assert(!/\b(?:fetch|XMLHttpRequest|WebSocket)\s*\(/.test(read(name)), 'No extension network requests');
}
const attrs = new Map(), properties = new Map();
let onChanged, resolveInitial, checkRoute;
const location = { pathname: '/channels/@me' };
const context = vm.createContext({
  location,
  document: { documentElement: {
    toggleAttribute: (key,value) => value ? attrs.set(key,'') : attrs.delete(key),
    setAttribute: (key,value) => attrs.set(key,value),
    style: { setProperty: (key,value) => properties.set(key,value) }
  } },
  chrome: { storage: {
    onChanged: { addListener: fn => { onChanged = fn; } },
    local: { get: () => new Promise(resolve => { resolveInitial = resolve; }) }
  } },
  setInterval: fn => { checkRoute = fn; }
});
vm.runInContext(read('settings.js'),context);
const normalized = context.D24.normalize({fontSize:99,spacing:'invalid',borderWidth:-5,accent:'invalid'});
assert.equal(normalized.fontSize,18);
assert.equal(normalized.spacing,12);
assert.equal(normalized.borderWidth,1);
assert.equal(normalized.accent,'purple');
assert.equal(context.D24.normalize(null).enabled,true);
// Existing installs have no style saved and must keep the classic look.
assert.equal(context.D24.normalize({accent:'green'}).style,'classic');
for (const style of ['invalid','toString',null]) assert.equal(context.D24.normalize({style}).style,'classic');
const hud = context.D24.withStyle(context.D24.normalize({}),'hud');
assert.deepEqual([hud.style,hud.accent,hud.borderWidth],['hud','cyan',1]);
const back = context.D24.withStyle(hud,'classic');
assert.deepEqual([back.style,back.accent,back.borderWidth],['classic','purple',2]);
const custom = context.D24.withStyle(context.D24.normalize({accent:'red',borderWidth:3}),'hud');
assert.deepEqual([custom.accent,custom.borderWidth],['red',3],'Switching style must keep custom choices');
vm.runInContext(read('theme.js'),context);
assert(attrs.has('data-d24') && attrs.has('data-d24-horizontal'));
onChanged({discordSystem24:{newValue:{enabled:false,accent:'cyan',fontSize:16}}},'local');
assert(!attrs.has('data-d24'));
assert.equal(attrs.get('data-d24-accent'),'cyan');
assert.equal(properties.get('--d24-font-size'),'16px');
resolveInitial({discordSystem24:{enabled:true}});
await new Promise(resolve => setImmediate(resolve));
assert(!attrs.has('data-d24'), 'Delayed initial read must not overwrite a newer preference');
onChanged({discordSystem24:{newValue:{enabled:true,horizontal:false,labels:false}}},'local');
assert(attrs.has('data-d24') && !attrs.has('data-d24-horizontal') && !attrs.has('data-d24-labels'));
assert.equal(attrs.get('data-d24-style'),'classic');
onChanged({discordSystem24:{newValue:{style:'hud',motion:false,pause:true}}},'local');
assert.equal(attrs.get('data-d24-style'),'hud');
assert(!attrs.has('data-d24-motion') && attrs.has('data-d24-pause') && attrs.has('data-d24-cursor'));
assert.equal(context.D24.normalize({}).pause, false);
// Colors are a known name or '#rrggbb'; anything else falls back, so no other text reaches the page's CSS.
onChanged({discordSystem24:{newValue:{style:'hud',accent:'#FF66CC',lightColor:'green',lightSpeed:200}}},'local');
assert.deepEqual([attrs.get('data-d24-accent'),properties.get('--d24-custom'),properties.get('--d24-light-color'),properties.get('--d24-light-speed')],['custom','#ff66cc','#50c878','200%']);
onChanged({discordSystem24:{newValue:{style:'hud',accent:'#fff;}',lightColor:'toString'}}},'local');
assert.deepEqual([attrs.get('data-d24-accent'),properties.get('--d24-custom'),properties.get('--d24-light-color')],['purple','','']);
assert.equal(context.D24.withStyle(context.D24.normalize({accent:'#ff66cc'}),'hud').accent,'#ff66cc');
onChanged({discordSystem24:{newValue:{enabled:false}}},'sync');
assert(attrs.has('data-d24'), 'Other storage areas must be ignored');
for (const pathname of ['/login','/register','/','/developers/applications']) {
  location.pathname=pathname; checkRoute(); assert(!attrs.has('data-d24'), pathname);
}
location.pathname='/channels/123/456'; checkRoute(); assert(attrs.has('data-d24'));
onChanged({discordSystem24:{newValue:undefined}},'local');
assert(attrs.has('data-d24-horizontal') && attrs.has('data-d24-labels'));
for (const name of manifest.content_scripts[0].css) {
  const css = read(name);
  assert(!/@import\b|url\(\s*['"]?https?:/i.test(css), name+' must not load remote resources');
  assert(!/@property\s+--(?!d24-)/.test(css), 'Registered properties must be namespaced');
}
// The only files Discord's page may load are the bundled HUD wallpapers.
assert.deepEqual(manifest.web_accessible_resources,[{resources:['hud/*.webp'],matches:['https://discord.com/*']}]);
const wallpapers = [...read('hud.css').matchAll(/__MSG_@@extension_id__\/([\w/.]+)/g)].map(match => match[1]);
assert.equal(new Set(wallpapers).size,5);
for (const name of wallpapers) assert(fs.existsSync(path.join(dir,name)), name);
const popup = read('popup.html');
for (const id of ['enabled','horizontal','labels','glow','style','motion','pause','cursor','accent','accentColor','lightColor','lightColorColor',...Object.keys(context.D24.controls)]) assert(popup.includes(`id="${id}"`), id);
// Navigation regression: Home is outside the native scroll tree, survives rail
// replacement, and leaves native scrolling alone when the theme is disabled.
class Element {
  constructor(tag) { this.tag = tag; this.attrs = new Map(); this.children = []; this.listeners = {}; }
  setAttribute(key,value) { this.attrs.set(key,value); }
  append(child) { child.parent = this; this.children.push(child); }
  prepend(child) { child.parent = this; this.children.unshift(child); }
  remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
  querySelector(selector) { return selector === '[data-d24-home]' ? this.children.find(child => child.attrs.has('data-d24-home')) : selector === '.scroller_5dqHTG' ? this.scroller : null; }
  addEventListener(name,fn) { this.listeners[name] = fn; }
}
let nav = new Element('nav'); nav.scroller = { scrollHeight:2000,clientHeight:800,scrollTop:0 };
let friendsLink = null;
const rootAttrs = new Set(['data-d24','data-d24-horizontal']), callbacks = [], frames = [];
const navContext = vm.createContext({
  document: { documentElement:{hasAttribute:key=>rootAttrs.has(key)}, querySelector:selector=>selector === '.guilds_pog62O' ? nav : friendsLink,
    createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag) },
  MutationObserver:class { constructor(callback) { callbacks.push(callback); } observe() {} },
  requestAnimationFrame:fn=>frames.push(fn)
});
vm.runInContext(read('nav.js'),navContext);
const getHome = () => nav.querySelector('[data-d24-home]');
assert.equal(getHome().attrs.get('href'),'/channels/@me');
assert.equal(getHome().attrs.get('aria-label'),'Discord Home — Friends');
assert.equal(nav.children[0],getHome(), 'Pinned Home must not be inside the scrolling list');
let nativeNavigations = 0, homePrevented = 0;
friendsLink = { click:()=>nativeNavigations++ };
getHome().listeners.click({button:0,preventDefault:()=>homePrevented++});
assert.equal(nativeNavigations,1,'Use the native Friends router when available');
getHome().listeners.click({button:0,ctrlKey:true,preventDefault:()=>homePrevented++});
assert.equal(homePrevented,1,'Modified clicks must retain normal new-tab behavior');
friendsLink = null;
const refreshNav = () => { callbacks.forEach(fn=>fn()); while(frames.length) frames.shift()(); };
refreshNav(); assert.equal(nav.children.length,1,'Repeated updates must not duplicate Home');
let prevented = 0;
const wheel = values => nav.listeners.wheel({deltaX:0,deltaY:100,deltaMode:0,ctrlKey:false,preventDefault:()=>prevented++,stopPropagation:()=>{},...values});
wheel({}); assert.equal(nav.scroller.scrollTop,100);
wheel({deltaX:150,deltaY:0}); assert.equal(nav.scroller.scrollTop,250);
wheel({deltaY:2,deltaMode:1}); assert.equal(nav.scroller.scrollTop,330);
wheel({ctrlKey:true}); assert.equal(nav.scroller.scrollTop,330); assert.equal(prevented,3);
rootAttrs.delete('data-d24'); refreshNav(); assert(!getHome());
wheel({}); assert.equal(nav.scroller.scrollTop,330,'Disabled theme must preserve normal wheel handling');
rootAttrs.add('data-d24'); nav=new Element('nav'); nav.scroller={scrollHeight:50,clientHeight:80,scrollTop:0}; refreshNav();
assert(getHome(),'A replaced Discord rail must receive Home');
wheel({}); assert.equal(prevented,3,'Do not consume scrolling when all servers fit');
rootAttrs.delete('data-d24-horizontal'); refreshNav(); assert(!getHome(),'Vertical mode must use native Home');
// Desktop theme: metadata BetterDiscord and Vencord read, the one allowed remote
// import, and the same Discord classes for the top bar as the extension.
const theme = fs.readFileSync(path.join(dir,'..','theme','system24-shadow-hub.theme.css'),'utf8');
for (const key of ['name','description','author','version','source']) assert(new RegExp(`^ \\* @${key} \\S`,'m').test(theme.split('*/')[0]), 'theme @'+key);
assert.equal(/@version (\S+)/.exec(theme)[1],manifest.version,'Theme and extension versions must match');
assert(popup.includes('v'+manifest.version),'Popup version must match the manifest');
assert.deepEqual([...theme.matchAll(/https?:\/\/[^\s'")]+\.css/g)].map(match=>match[0]).filter(url=>!url.startsWith('https://github.com/')),['https://refact0r.github.io/system24/build/system24.css']);
const plain = theme.replace(/\/\*[\s\S]*?\*\//g,'').replace(/url\("[^"]*"\)/g,'');
assert.equal(plain.split('{').length,plain.split('}').length,'Theme braces must balance');
const classes = css => new Set(css.match(/\.[a-z][A-Za-z]*_[\w-]{6}(?![\w-])/g));
const barCss = theme.slice(theme.indexOf('@property --horizontal-servers'),theme.indexOf('window buttons sit on the channel header'));
const known = classes(read('horizontal.css'));
for (const name of classes(barCss)) assert(known.has(name), name+' is not in extension/horizontal.css');
// The plugin's settings must drive options that exist in the theme, and build the same cursors.
const controls = await import(new URL('../plugins/shadowHubCursor/controls.js', import.meta.url));
for (const [name] of controls.themeCss({ lightColor:'#123456' }).matchAll(/--[\w-]+(?=:)/g)) assert(theme.includes(name+':'), name+' is not a theme option');
for (const color of Object.values(controls.swatches)) for (const [name,value] of Object.entries(controls.accentVariables(color)))
  if (name !== '--hub-accent-bg') assert(theme.includes(`${name}: ${value};`), `${name} for ${color} must match the theme`);
const defaultCss = controls.themeCss({});
for (const [,name,value] of defaultCss.matchAll(/(--[\w-]+): (.+);/g)) assert(theme.includes(`${name}: ${value};`), `Default ${name} must match the theme`);
assert.equal(controls.themeCss({ accent:'red;}', lightColor:'x', lightSpeed:NaN, panelOpacity:'1' }), defaultCss, 'Bad values must fall back to defaults');
// The BetterDiscord plugin must be a single file, so it carries a copy of the shared effects.
const plugins = path.join(dir,'..','plugins');
const effects = fs.readFileSync(path.join(plugins,'shadowHubCursor','effects.js'),'utf8').replace(/\r/g,'');
const bdPlugin = fs.readFileSync(path.join(plugins,'ShadowHubCursor.plugin.js'),'utf8').replace(/\r/g,'');
new vm.Script(bdPlugin);
assert(bdPlugin.includes(effects.slice(effects.indexOf('export function')+7)),'BetterDiscord plugin must match shadowHubCursor/effects.js');
console.log('PASS: resources, permissions, scripts, preferences, live updates, disable, startup race, route exclusions, offline assets, pinned Home lifecycle, mouse/trackpad scrolling, the desktop theme file, and the cursor plugins.');
