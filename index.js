/**
* @name ElainaV4
* @author Elaina Da Catto
* @description Elaina theme for Pengu Loader
* @link https://github.com/Elaina69
* @Nyan Meow~~~
*/
const ElainaData$1 = {
  /**
   * Gets a value from the datastore.
   * @param key The key to retrieve.
   * @param fallback The fallback value if the key doesn't exist.
   * @returns The value associated with the key or the fallback.
   */
  get(key, fallback = null) {
    const data = window.DataStore.get("ElainaTheme", {});
    return data.hasOwnProperty(key) ? data[key] : fallback;
  },
  /**
   * Sets a value in the datastore.
   * @param key The key to set.
   * @param value The value to associate with the key.
   * @returns True if the key was set successfully, false otherwise.
   */
  set(key, value) {
    const data = window.DataStore.get("ElainaTheme", {});
    data[key] = value;
    window.DataStore.set("ElainaTheme", data);
    if (data.hasOwnProperty(key)) {
      return true;
    }
    return false;
  },
  /**
   * Checks if a key exists in the datastore.
   * @param key The key to check for existence.

   * @returns True if the key exists, false otherwise.
   */
  has(key) {
    const data = window.DataStore.get("ElainaTheme", {});
    return data.hasOwnProperty(key);
  },
  /**
   * Removes a key from the datastore.
   * @param key The key to remove.
   * @returns True if the key was removed, false otherwise.
   */
  remove(key) {
    const data = window.DataStore.get("ElainaTheme", {});
    if (data.hasOwnProperty(key)) {
      delete data[key];
      window.DataStore.set("ElainaTheme", data);
      return true;
    }
    return false;
  },
  /**
   * Restores the default values of the theme in the datastore.
   */
  restoreDefaults() {
    window.DataStore.set("ElainaTheme", {});
    window.reloadClient();
  }
};
window.ElainaData = ElainaData$1;

const CONSOLE_STYLE$1 = {
  prefix: "%c Elaina ",
  css: "color: #ffffff; background-color: #f77fbe"
};
const createLogger = (type) => {
  return (message, ...args) => {
    console[type](CONSOLE_STYLE$1.prefix + "%c " + message, CONSOLE_STYLE$1.css, "", ...args);
  };
};
const log$1 = createLogger("log");
const warn = createLogger("warn");
const error = createLogger("error");
window.log = log$1;
window.warn = warn;
window.error = error;

let cdnServer$2 = (await import(`//plugins/${getThemeName()}/config/cdnServer.js`)).default;
async function cdnImport(url, errorMsg) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5e3);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 200) {
      const serverModule = await import(url);
      return serverModule;
    } else {
      throw new Error();
    }
  } catch (err) {
    clearTimeout(timeoutId);
    error(errorMsg, err);
    window.Toast.error(errorMsg);
  }
}
log$1(cdnServer$2["cdn-url"]);
if (ElainaData.get("Dev-mode")) {
  `//plugins/${getThemeName()}/elaina-theme-data/cdninit.js`;
  await cdnImport(`//plugins/${getThemeName()}/elaina-theme-data/index.js`, "Failed to load local data");
} else {
  await cdnImport(`${cdnServer$2["cdn-url"]}elaina-theme-data@${cdnServer$2["version"]}/index.js`, "Failed to load CDN data");
}

function getThemeName() {
  const error = new Error();
  const stackTrace = error.stack;
  const scriptPath = stackTrace?.match(/(?:http|https):\/\/[^\s]+\.js/g)?.[0];
  const match = scriptPath?.match(/\/([^/]+)\/index\.js$/);
  return match ? match[1] : null;
}
window.getThemeName = getThemeName;
window.cdnImport = cdnImport;

async function importLocale(langCode) {
  const module = await import(`//plugins/${getThemeName()}/locales/${langCode}.js`);
  return module.default;
}
function getClientLocale() {
  const lang = document.querySelector("html")?.lang;
  return lang;
}
async function haveLocaleFile(langCode) {
  try {
    await importLocale(langCode);
    return true;
  } catch {
    return false;
  }
}
async function checkTranslationKey(lang, key) {
  let localeModule;
  if (await haveLocaleFile(lang)) {
    localeModule = await importLocale(lang);
    if (!localeModule[key]) {
      warn(`Missing translation for key: ${key} in locale: ${lang}`);
      localeModule = await importLocale("default");
      if (!localeModule[key]) {
        warn(`Missing translation for key: ${key} in default locale.`);
        return key;
      }
    }
  } else
    localeModule = await importLocale("default");
  return localeModule[key];
}
async function getString$1(key) {
  let result = await checkTranslationKey(getClientLocale(), key);
  return result;
}
window.getString = getString$1;

ElainaData.set("start-time", Date.now());

let datastore_list = (await import(`//plugins/${getThemeName()}/config/datastoreDefault.js`)).default;
class BackupRestoreData {
  async importData(url) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 7e3);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 200) {
        let Data = await import(url);
        return Data.default;
      } else
        throw new Error();
    } catch (err) {
      let errorMsg = "Can't load default datastore from local: ";
      clearTimeout(timeoutId);
      error(errorMsg, err);
      window.Toast.error(errorMsg);
    }
  }
  setDefaultData(list, restore = false) {
    for (const [key, value] of Object.entries(list)) {
      if (!ElainaData.has(key)) {
        ElainaData.set(key, value);
        log$1(`${key} data restored`);
      } else if (ElainaData.has(key) && restore) {
        ElainaData.set(key, value);
        log$1(`${key} data restored`);
      }
    }
  }
  restore = async (force = false) => {
    if (ElainaData.get("Elaina-Plugins")) {
      this.setDefaultData(datastore_list);
    } else if (!ElainaData.get("Elaina-Plugins") || !ElainaData.has("Elaina-Plugins") || force) {
      let restoreData = new Promise((resolve, reject) => {
        this.setDefaultData(datastore_list);
        setTimeout(async () => {
          resolve();
          window.restartClient();
        }, 5e3);
      });
      window.Toast.promise(restoreData, {
        loading: "Restoring Datastore...",
        success: "Restore complete!",
        error: ""
      });
    }
  };
}
const backupRestoreData = new BackupRestoreData();
const restoreDefaultDataStore = backupRestoreData.restore;
const setDefaultData = backupRestoreData.setDefaultData;
try {
  await restoreDefaultDataStore();
} catch (err) {
  error("Can not restore datastore", err);
}

class UPLCore {
  constructor(context) {
    this.Context = context;
  }
}
let Core;
function initCore(context) {
  if (Core != void 0) {
    throw new Error("UPL is already initialized!");
  }
  Core = new UPLCore(context);
}
class Once {
  constructor(callback) {
    this._callback = callback;
  }
  trigger() {
    if (this._callback !== void 0) {
      this._callback();
      this._callback = void 0;
    }
  }
}
let _observer;
const _initOnce$3 = new Once(init$4);
const _entriesCreation = [];
const _entriesDeletion = [];
function matches(element, selector) {
  return Element.prototype.matches.call(element, selector);
}
function observerHandleElement(element, isNew) {
  if (isNew) {
    for (const entry of _entriesCreation) {
      if (matches(element, entry.selector)) {
        entry.callback(element);
      }
    }
  } else {
    for (const entry of _entriesDeletion) {
      if (matches(element, entry.selector)) {
        entry.callback(element);
      }
    }
  }
  for (const child of element.children) {
    observerHandleElement(child, isNew);
  }
  if (element.shadowRoot != null) {
    for (const child of element.shadowRoot.children) {
      observerHandleElement(child, isNew);
    }
    if (isNew) {
      _observer.observe(element.shadowRoot, { attributes: false, childList: true, subtree: true });
    }
  }
}
function observerCallback$1(mutationsList) {
  for (const mutation of mutationsList) {
    for (const node of mutation.addedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        observerHandleElement(node, true);
      }
    }
    for (const node of mutation.removedNodes) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        observerHandleElement(node, false);
      }
    }
  }
}
function init$4() {
  _observer = new MutationObserver(observerCallback$1);
  _observer.observe(document, { attributes: false, childList: true, subtree: true });
}
function subscribeToElementCreation$1(selector, callback) {
  _initOnce$3.trigger();
  _entriesCreation.push({ selector, callback });
}
function subscribeToElementDeletion$1(selector, callback) {
  _initOnce$3.trigger();
  _entriesDeletion.push({ selector, callback });
}
let loadCallbacks = [];
let loadInitialized = false;
let loadedOnce = false;
function subscribeToLoad(callback) {
  if (!loadInitialized) {
    loadInitialized = true;
    subscribeToElementDeletion$1(".lol-loading-screen-container", () => {
      if (loadedOnce) {
        return;
      }
      loadedOnce = true;
      for (let callback2 of loadCallbacks) {
        callback2();
      }
    });
  }
  loadCallbacks.push(callback);
}
const observer = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  subscribeToElementCreation: subscribeToElementCreation$1,
  subscribeToElementDeletion: subscribeToElementDeletion$1,
  subscribeToLoad
}, Symbol.toStringTag, { value: "Module" }));
let _xhrHookMap = {};
const _initOnce$2 = new Once(init$3);
function hookPre(path, callback) {
  _initOnce$2.trigger();
  var entry = _xhrHookMap[path];
  if (entry === void 0) {
    _xhrHookMap[path] = { pre_callback: callback, post_callback: void 0 };
  } else {
    _xhrHookMap[path].pre_callback = callback;
  }
}
function hookPost(path, callback) {
  _initOnce$2.trigger();
  var entry = _xhrHookMap[path];
  if (entry === void 0) {
    _xhrHookMap[path] = { pre_callback: void 0, post_callback: callback };
  } else {
    _xhrHookMap[path].post_callback = callback;
  }
}
function hookTextPre(path, callback) {
  hookPre(path, (_, body, original) => {
    if (typeof body !== "string") {
      console.error("UPL: Tried to hook text XHR request but body is not a string!");
      return original(body);
    }
    const _original = (newBody) => {
      original(newBody);
    };
    callback(body, _original);
  });
}
function hookTextPost(path, callback) {
  hookPost(path, (request, original) => {
    if (request.responseType !== "" && request.responseType !== "text") {
      console.error("UPL: Tried to hook text XHR request but response is not a string!");
      return original();
    }
    const _original = (response) => {
      if (request.responseText != response) {
        Object.defineProperty(request, "responseText", {
          writable: true,
          value: response
        });
      }
      original();
    };
    callback(this.responseText, _original);
  });
}
const _xhrOriginalOpen = XMLHttpRequest.prototype.open;
function hookedOpen(_, url) {
  var entry = _xhrHookMap[url.toString()];
  if (entry !== void 0) {
    let originalSend = this.send;
    this.send = function(body) {
      if (body instanceof Document) {
        return originalSend.apply(this, [body]);
      }
      if (entry.pre_callback !== void 0) {
        let original = (content) => {
          body = content;
        };
        entry.pre_callback(this, body || null, original);
      }
      if (entry.post_callback !== void 0) {
        let originalOnReadyStateChanged = this.onreadystatechange;
        this.onreadystatechange = function(ev) {
          if (this.readyState === 4 && entry.post_callback !== void 0) {
            let original = () => {
              originalOnReadyStateChanged.apply(this, [ev]);
            };
            entry.post_callback(this, original);
            return;
          }
          return originalOnReadyStateChanged.apply(this, arguments);
        };
      }
      originalSend.apply(this, [body]);
    };
  }
  _xhrOriginalOpen.apply(this, arguments);
}
function init$3() {
  XMLHttpRequest.prototype.open = hookedOpen;
}
const xhr = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  hookPost,
  hookPre,
  hookTextPost,
  hookTextPre
}, Symbol.toStringTag, { value: "Module" }));
let _wsHookMap = {};
const _initOnce$1 = new Once(init$2);
function hook(endpoint, callback) {
  _initOnce$1.trigger();
  _wsHookMap[endpoint] = callback;
}
function hookText(endpoint, callback) {
  hook(endpoint, (content, original) => {
    if (typeof content !== "string") {
      console.error("UPL: Tried to hook text websocket endpoint but content is not a string!");
      return original(content);
    }
    const _original = (newContent) => {
      original(newContent);
    };
    callback(content, _original);
  });
}
function init$2() {
  let context = Core == null ? void 0 : Core.Context;
  if (context == null) {
    throw new Error("UPL is not initialized!");
  }
  context.rcp.postInit("rcp-fe-common-libs", async (api) => {
    let originalGetDataBinding = api.getDataBinding;
    api.getDataBinding = async function(rcp_name) {
      let originalDataBinding = await originalGetDataBinding.apply(this, arguments);
      let hookedDataBinding = function(basePath, socket) {
        let dataBinding = originalDataBinding.apply(this, arguments);
        let cache = dataBinding.cache;
        let originalTriggerObservers = cache._triggerResourceObservers;
        cache._triggerResourceObservers = function(endpoint, content, error) {
          const callback = _wsHookMap[endpoint];
          if (callback == void 0) {
            return originalTriggerObservers.apply(this, [endpoint, content, error]);
          }
          let original = (content2) => {
            originalTriggerObservers.apply(this, [endpoint, content2, error]);
          };
          return callback(content, original);
        };
        return dataBinding;
      };
      hookedDataBinding.bindTo = function(socket) {
        let result = originalDataBinding.bindTo.apply(this, arguments);
        result.dataBinding = hookedDataBinding;
        return result;
      };
      return Promise.resolve(hookedDataBinding);
    };
  });
}
const ws = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  hook,
  hookText
}, Symbol.toStringTag, { value: "Module" }));
const _entriesName = /* @__PURE__ */ new Map();
const _entriesMatching = [];
const _initOnce = new Once(init$1);
function hookComponentMethodByName(className, methodName, callback) {
  _initOnce.trigger();
  var hookEntry = { method: methodName, callback };
  var entry = _entriesName.get(className);
  if (entry === void 0) {
    _entriesName.set(className, { hooks: [hookEntry], mixins: [] });
  } else {
    entry.hooks.push(hookEntry);
  }
}
function hookComponentMethodByMatching(matcher, methodName, callback) {
  _initOnce.trigger();
  var hookEntry = { method: methodName, callback };
  _entriesMatching.push({ matcher, entry: { hooks: [hookEntry], mixins: [] } });
}
function extendClassByName(className, callback) {
  _initOnce.trigger();
  var entry = _entriesName.get(className);
  if (entry === void 0) {
    _entriesName.set(className, { hooks: [], mixins: [callback] });
  } else {
    entry.mixins.push(callback);
  }
}
function extendClassByMatching(matcher, callback) {
  _initOnce.trigger();
  _entriesMatching.push({ matcher, entry: { hooks: [], mixins: [callback] } });
}
function init$1() {
  let context = Core == null ? void 0 : Core.Context;
  if (context == null) {
    throw new Error("UPL is not initialized!");
  }
  context.rcp.postInit("rcp-fe-ember-libs", async (api) => {
    const originalGetEmber = api.getEmber;
    api.getEmber = function(...args) {
      const result = originalGetEmber.apply(this, args);
      result.then((Ember) => {
        const originalExtend = Ember.Component.extend;
        Ember.Component.extend = function(...args2) {
          let result2 = originalExtend.apply(this, arguments);
          const potentialObjects = args2.filter((x) => typeof x === "object");
          for (const obj of potentialObjects) {
            for (const entry of _entriesMatching) {
              if (entry.matcher(obj)) {
                result2 = handleComponent(Ember, entry.entry, result2);
              }
            }
          }
          const classNames = potentialObjects.filter((x) => x.classNames && Array.isArray(x.classNames)).map((x) => x.classNames.join(" "));
          for (const className of classNames) {
            const entry = _entriesName.get(className);
            if (entry === void 0) {
              continue;
            }
            result2 = handleComponent(Ember, entry, result2);
          }
          return result2;
        };
        return Ember;
      });
      return result;
    };
  });
}
function handleComponent(Ember, entry, result) {
  const proto = result.proto();
  if (proto.__UPL_IS_HOOKED) {
    return result;
  }
  proto.__UPL_IS_HOOKED = true;
  for (const mixin of entry.mixins) {
    result = result.extend(mixin(Ember));
  }
  for (const hook2 of entry.hooks) {
    const original = proto[hook2.method];
    proto[hook2.method] = function(...args) {
      const proxyOriginal = (...args2) => {
        if (original != void 0) {
          return original.apply(this, args2);
        }
      };
      return hook2.callback.call(this, Ember, proxyOriginal, ...args);
    };
  }
  return result;
}
const ember = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  extendClassByMatching,
  extendClassByName,
  hookComponentMethodByMatching,
  hookComponentMethodByName
}, Symbol.toStringTag, { value: "Module" }));
const index = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  ember,
  ws,
  xhr
}, Symbol.toStringTag, { value: "Module" }));
function init$5(penguContext) {
  if (penguContext.rcp === void 0 || typeof penguContext.rcp.preInit != "function" || typeof penguContext.rcp.postInit != "function") {
    throw new Error("context is not a valid Pengu Context!");
  }
  initCore(penguContext);
}

const upl = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
    __proto__: null,
    hooks: index,
    init: init$5,
    observer
}, Symbol.toStringTag, { value: 'Module' }));

const structure = [
  {
    "groupName": "elaina-v4",
    "titleKey": "el_title",
    "titleName": "Elaina theme",
    "capitalTitleKey": "el_title_capital",
    "capitalTitleName": "ELAINA THEME",
    "element": [
      {
        "name": "el-theme-settings",
        "title": "el_theme-settings",
        "titleName": "THEME SETTINGS",
        "class": "theme_settings",
        "id": "ElainaThemeSettings"
      },
      {
        "name": "el-plugins-settings",
        "title": "el_plugins-settings",
        "titleName": "PLUGINS SETTINGS",
        "class": "plugins_settings",
        "id": "ElainaPluginsSettings"
      },
      {
        "name": "el-backup-restore-settings",
        "title": "el_backup-restore-settings",
        "titleName": "BACKUP & RESTORE",
        "class": "backup_restore_settings",
        "id": "ElainaBackupRestoreSettings"
      },
      {
        "name": "el-aboutus-settings",
        "title": "el_aboutus-settings",
        "titleName": "ABOUT US",
        "class": "aboutus_settings",
        "id": "ElainaAboutUsSettings"
      }
    ]
  }
];

function settingsUtils(context, groupDataArray) {
  log$1("Loaded settings utils");
  context.rcp.postInit("rcp-fe-lol-settings", async (api) => {
    log$1("Loaded rcp-fe-lol-settings for Elaina's settings");
    window.__RCP_SETTINGS_API = api;
    const emberApi = window.__RCP_EMBER_API;
    const ember = await emberApi.getEmber();
    groupDataArray.forEach((groupData) => {
      const newGroup = {
        name: groupData.groupName,
        titleKey: groupData.titleKey,
        capitalTitleKey: groupData.capitalTitleKey,
        categories: []
      };
      const addCategoryToGroup = (name, title) => {
        newGroup.categories.push({
          name,
          titleKey: title,
          routeName: name,
          group: newGroup,
          loginStatus: true,
          requireLogin: false,
          forceDisabled: false,
          computeds: ember.Object.create({
            disabled: false
          }),
          isEnabled: () => true
        });
      };
      groupData.element.forEach((element) => {
        addCategoryToGroup(element.name, element.title);
      });
      api._modalManager._registeredCategoryGroups.splice(1, 0, newGroup);
      api._modalManager._refreshCategoryGroups();
    });
  });
  context.rcp.postInit("rcp-fe-ember-libs", async (api) => {
    log$1("Loaded rcp-fe-ember-libs for Elaina's settings");
    window.__RCP_EMBER_API = api;
    const ember = await api.getEmber();
    const originalExtend = ember.Router.extend;
    ember.Router.extend = function() {
      const result = originalExtend.apply(this, arguments);
      result.map(function() {
        groupDataArray.forEach((groupData) => {
          groupData.element.forEach((element) => {
            this.route(element.name);
          });
        });
      });
      return result;
    };
  });
  context.rcp.postInit("rcp-fe-lol-l10n", async (api) => {
    log$1("Loaded rcp-fe-lol-l10n for Elaina's settings");
    const tra = api.tra();
    const originalGet = tra.__proto__.get;
    tra.__proto__.get = function(key) {
      if (key.startsWith("el_")) {
        for (const groupData of groupDataArray) {
          if (key === groupData.titleKey) {
            return groupData.titleName;
          } else if (key === groupData.capitalTitleKey) {
            return groupData.capitalTitleName;
          }
          for (const element of groupData.element) {
            if (key === element.title) {
              return element.titleName;
            }
          }
        }
      }
      return originalGet.apply(this, [key]);
    };
  });
  context.rcp.postInit("rcp-fe-ember-libs", async (api) => {
    log$1("Loaded rcp-fe-ember-libs for Elaina's settings");
    window.__RCP_EMBER_API = api;
    const ember = await api.getEmber();
    const originalExtend = ember.Router.extend;
    ember.Router.extend = function() {
      const result = originalExtend.apply(this, arguments);
      result.map(function() {
        groupDataArray.forEach((groupData) => {
          groupData.element.forEach((element) => {
            this.route(element.name);
          });
        });
      });
      return result;
    };
    const factory = await api.getEmberApplicationFactory();
    const originalBuilder = factory.factoryDefinitionBuilder;
    factory.factoryDefinitionBuilder = function() {
      const builder = originalBuilder.apply(this, arguments);
      const originalBuild = builder.build;
      builder.build = function() {
        const name = this.getName();
        if (name === "rcp-fe-lol-settings") {
          window.__SETTINGS_OBJECT = this;
          const addTab = (name2, id, tab) => {
            this.addTemplate(
              name2,
              ember.HTMLBars.template({
                id,
                block: JSON.stringify(tab),
                meta: {}
              })
            );
          };
          const createSettingsTab = (className) => ({
            statements: [
              ["open-element", "lol-uikit-scrollable", []],
              ["static-attr", "class", className],
              ["flush-element"],
              ["close-element"]
            ],
            locals: [],
            named: [],
            yields: [],
            blocks: [],
            hasPartials: false
          });
          groupDataArray.forEach((groupData) => {
            groupData.element.forEach((element) => {
              addTab(
                element.name,
                element.id,
                createSettingsTab(element.class)
              );
            });
          });
        }
        return originalBuild.apply(this, arguments);
      };
      return builder;
    };
  });
}

let pvp_net_id, summoner_id, phase;
const routines = [];
const mutationCallbacks = [];
async function stop(time) {
  return await new Promise((resolve) => setTimeout(resolve, time));
}
function addStyle(style) {
  const styleElement = document.createElement("style");
  styleElement.appendChild(document.createTextNode(style));
  document.body.appendChild(styleElement);
}
function addStyleWithID(Id, style) {
  const styleElement = document.createElement("style");
  styleElement.id = Id;
  styleElement.appendChild(document.createTextNode(style));
  document.body.appendChild(styleElement);
}
function addFont(folder, font_id, font_family) {
  const fontStyle = document.createElement("style");
  fontStyle.id = font_id;
  fontStyle.appendChild(document.createTextNode(
    `@font-face {font-family: ${font_family}; src: url(${folder})}`
  ));
  document.body.appendChild(fontStyle);
}
function CustomCursor(folder, css) {
  const cursor = document.createElement("div");
  cursor.classList.add("cursor");
  cursor.style.background = folder;
  document.addEventListener("mousemove", (e) => {
    cursor.style.transform = `translate3d(calc(${e.clientX}px - 40%), calc(${e.clientY}px - 40%), 0)`;
  });
  let htmlElement = document.querySelector("html");
  htmlElement.appendChild(cursor);
  addStyle(css);
}
async function getSummonerID() {
  const response = await fetch("/lol-summoner/v1/current-summoner");
  const data = await response.json();
  return JSON.parse(data.summonerId);
}
async function subscribe_endpoint$1(endpoint, callback) {
  const getUri = document.querySelector('link[rel="riot:plugins:websocket"]');
  const uri = getUri?.href;
  const ws = new WebSocket(uri, "wamp");
  ws.onopen = () => ws.send(JSON.stringify([5, "OnJsonApiEvent" + endpoint.replace(/\//g, "_")]));
  ws.onmessage = callback;
}
const updateUserPvpNetInfos = async (message) => {
  const data = JSON.parse(message.data)[2].data;
  if (data) {
    pvp_net_id = data.id;
    summoner_id = data.summonerId;
  }
};
const updatePhaseCallback = async (message) => {
  phase = JSON.parse(message.data)[2].data;
};
function routineAddCallback(callback, target) {
  routines.push({ callback, target });
}
function mutationObserverAddCallback(callback, target) {
  mutationCallbacks.push({ callback, target });
}
function freezeProperties(object, properties) {
  for (const type in object) {
    if (properties && properties.length && properties.includes(type) || (!properties || !properties.length)) {
      let value = object[type];
      try {
        Object.defineProperty(object, type, {
          configurable: false,
          get: () => value,
          set: (v) => v
        });
      } catch {
      }
    }
  }
}
window.addEventListener("load", () => {
  subscribe_endpoint$1("/lol-gameflow/v1/gameflow-phase", updatePhaseCallback);
  subscribe_endpoint$1("/lol-chat/v1/me", updateUserPvpNetInfos);
  setInterval(() => {
    routines.forEach((routine) => routine.callback());
  }, 1e3);
  const observer = new MutationObserver((mutationsList) => {
    for (const mutation of mutationsList) {
      for (const addedNode of mutation.addedNodes) {
        if (addedNode.nodeType === Node.ELEMENT_NODE && addedNode.classList) {
          for (const addedNodeClass of addedNode.classList) {
            for (const obj of mutationCallbacks) {
              if (obj.target.indexOf(addedNodeClass) !== -1 || obj.target.indexOf("*") !== -1) {
                obj.callback(addedNode);
              }
            }
          }
        }
      }
    }
  });
  observer.observe(document, { attributes: true, childList: true, subtree: true });
});
function updateImageSrc(oldSrc, newSrc) {
  const originalSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    get: originalSrc.get,
    set: function(value) {
      if (typeof value === "string" && value.includes(oldSrc)) {
        const newLink = newSrc;
        return originalSrc.set.call(this, newLink);
      }
      return originalSrc.set.call(this, value);
    }
  });
}
const utils = {
  phase,
  summoner_id,
  pvp_net_id,
  subscribe_endpoint: subscribe_endpoint$1,
  routineAddCallback,
  mutationObserverAddCallback,
  addStyle,
  addFont,
  CustomCursor,
  getSummonerID,
  addStyleWithID,
  freezeProperties,
  stop,
  updateImageSrc
};

class ui {
  /**
   * @param text Dòng text hiển thị bên dưới icon Loading
   */
  Loading = (text) => {
    const loading = document.createElement("div");
    loading.id = "settings-loading";
    const loadingImage = document.createElement("img");
    loadingImage.classList.add("settings-loading-image");
    loadingImage.style.content = "var(--Loading)";
    const loadingText = this.Label(text, "settings-loading-text");
    loading.appendChild(loadingImage);
    loading.appendChild(loadingText);
    return loading;
  };
  /**
   * Tạo một div trống
   * @param id Id của 1 div trống
   * @param childs Các phần tử con sẽ được thêm vào div này
   * @param show Điều kiện để hiển thị các phần tử con (False = không hiển thị)
   */
  Row = (id, childs, show = true) => {
    const row = document.createElement("div");
    row.classList.add("elaina-theme-settings-row");
    row.id = id;
    if (Array.isArray(childs) && show)
      childs.forEach((el) => row.appendChild(el));
    return row;
  };
  /**
   * Giống với row nhưng có thêm nút để ẩn hiện các phần tử con
   * @param id Id của 1 div có thể ẩn hiện
   * @param childs Các phần tử con sẽ được thêm vào div này
   * @param show Điều kiện để hiển thị các phần tử con (False = không hiển thị)
   */
  RowHideable = (id, childs, show = true) => {
    const row = document.createElement("div");
    const main = document.createElement("div");
    const hideButton = document.createElement("div");
    const hideIcon = this.Image(true, "plugins-icons/next_button.png", "elaina-theme-settings-row-hide-icon");
    row.classList.add("elaina-theme-settings-row-hideable");
    row.id = id;
    hideButton.id = "elaina-theme-settings-row-hide-button";
    main.setAttribute("isHiding", "false");
    row.append(hideButton);
    hideButton.append(hideIcon);
    row.append(main);
    if (Array.isArray(childs) && show)
      childs.forEach((el) => main.appendChild(el));
    hideButton.onclick = () => {
      if (main.getAttribute("isHiding") === "false") {
        main.setAttribute("isHiding", "true");
        hideIcon.setAttribute("class", "elaina-theme-settings-row-hide-icon-hidden");
      } else {
        main.setAttribute("isHiding", "false");
        hideIcon.setAttribute("class", "elaina-theme-settings-row-hide-icon");
      }
    };
    return row;
  };
  /**
   * Tạo một label hoặc text 
   * @param text Nội dung của label
   * @param id Id của label
   * @param cls Class của label, mặc định là "Elaina-theme-template-class"
   * @param style Style của label, mặc định là ""
   */
  Label = (text, id = "", cls = "Elaina-theme-template-class", style = "") => {
    const label = document.createElement("p");
    label.classList.add("lol-settings-window-size-text");
    label.classList.add("elaina-theme-settings-text");
    label.classList.add(cls);
    label.id = id;
    label.style.cssText = style;
    label.innerText = text;
    return label;
  };
  /**
   * Tạo một thẻ img
   * @param image Tên của ảnh hoặc đường dẫn đến ảnh, phụ thuộc vào biến localImage
   * @param cls Class của thẻ img
   * @param id Id của thẻ img, mặc định là ""
   * @param style Style của thẻ img, mặc định là ""
   * @param localImage Sử dụng ảnh local hay online, mặc định là true 
   */
  Image = (localImage = true, image, cls, id = "", style = "") => {
    const img = document.createElement("img");
    img.setAttribute("src", localImage ? `${datapath$6}assets/icon/${image}` : image);
    img.classList.add(cls);
    img.id = id;
    img.style.cssText = style;
    return img;
  };
  /**
   * Tạo 1 thẻ đường dẫn a
   * @param text Text hiển thị của đường dẫn
   * @param href Đường dẫn đến trang đích
   * @param onClick Hàm sẽ gọi khi người dùng click vào đường dẫn
   * @param id Id của thẻ
   */
  Link = (text, href, onClick, id = "") => {
    const link = document.createElement("p");
    link.classList.add("lol-settings-code-of-conduct-link");
    link.classList.add("lol-settings-window-size-text");
    const a = document.createElement("a");
    a.innerText = text;
    a.target = "_blank";
    a.href = href;
    a.onclick = onClick || null;
    a.id = id;
    link.append(a);
    return link;
  };
  /**
   * Là sự kết hợp của Image và Link
   * @param localImage Sử dụng ảnh local hay online, mặc định là true
   * @param image Tên của ảnh hoặc đường dẫn đến ảnh, phụ thuộc vào biến localImage
   * @param cls Class của thẻ img
   * @param href Đường dẫn đến trang đích
   * @param onClick Hàm sẽ gọi khi người dùng click vào ảnh
   */
  ImageAndLink = (localImage, image, cls, href, onClick) => {
    const link = this.Link("", href, onClick);
    link.setAttribute("class", "");
    link.style.margin = "0px";
    const img = this.Image(localImage, image, cls, "", "");
    link.querySelector("a")?.append(img);
    return link;
  };
  /**
   * Ảnh của những người đóng góp
   * @param localImage Sử dụng ảnh local hay online, mặc định là true
   * @param image Tên của ảnh hoặc đường dẫn đến ảnh, phụ thuộc vào biến localImage
   * @param C_name Tên của người đóng góp
   * @param info Thông tin đóng góp của người đó
   * @param url Đường đẫn đến trang cá nhân của người đó
   */
  Contributor = (localImage, image, C_name, info, url) => {
    const origin = document.createElement("div");
    origin.id = "Contrib";
    const div = document.createElement("div");
    div.style.cssText = "margin-left: 10px;";
    const img = this.ImageAndLink(localImage, image, "contributor-img", url, () => {
    });
    const Name = this.Label(C_name, "contributor-name");
    const Info = this.Label(info, "", "contributor-info", "margin: 0px");
    origin.append(img);
    origin.append(div);
    div.append(Name);
    div.append(Info);
    return origin;
  };
  /**
   * Tạo một nút
   * @param text Nội dung của nút
   * @param cls Class của nút, mặc định là "Elaina-theme-template-class"
   * @param onClick Event sẽ gọi khi người dùng click vào nút
   * @param id Id của nút, mặc định là ""
   * @param style Style của nút, mặc định là ""
   */
  Button = (text, cls = "Elaina-theme-template-class", onClick, id = "", style = "") => {
    const btn = document.createElement("lol-uikit-flat-button-secondary");
    btn.innerText = text;
    btn.onclick = onClick;
    btn.style.cssText = "display: flex;" + style;
    btn.setAttribute("class", cls);
    btn.id = id;
    return btn;
  };
  /**
   * Tạo 1 text box
   * @param Datastore Tến của Datastore, kiểu string
   * @param style Style của text box, mặc định là ""
   * @param onInput Event sẽ gọi khi người dùng nhập vào text box
   */
  createInputElement = (Datastore, style = "", onInput) => {
    const origin = document.createElement("lol-uikit-flat-input");
    const searchbox = document.createElement("input");
    origin.classList.add(Datastore);
    origin.style.cssText = style;
    searchbox.type = "url";
    searchbox.name = "name";
    searchbox.placeholder = ElainaData.get(Datastore);
    searchbox.oninput = onInput;
    origin.appendChild(searchbox);
    return { origin, searchbox };
  };
  /**
   * Sử dụng createInputElement để tạo một text box với style và onInput mặc định
   * @param Datastore Tên của Datastore, kiểu string
   */
  Input = (Datastore) => {
    const { origin, searchbox } = this.createInputElement(
      Datastore,
      "margin-bottom: 12px; width: 190px;",
      () => {
        let input = {
          get value() {
            return searchbox.value;
          }
        };
        ElainaData.set(Datastore, input.value);
      }
    );
    return origin;
  };
  /**
   * Sử dụng createInputElement để tạo một text box có thể chỉnh được tốc độ của wallpaper
   * @param Datastore Tên của Datastore, kiểu string
   */
  SpeedInput = (Datastore) => {
    const { origin, searchbox } = this.createInputElement(
      Datastore,
      "margin-bottom: 12px; width: 190px;",
      async () => {
        let input = {
          get value() {
            return searchbox.value;
          }
        };
        let speedCheck = document.getElementById("speed-check");
        if (input.value >= 6.25 && input.value <= 300) {
          ElainaData.set(Datastore, input.value);
          speedCheck.textContent = "";
          speedCheck.style.color = "";
        } else {
          speedCheck.textContent = await getString("speed-check-deny");
          speedCheck.style.color = "red";
        }
        let bg = document.getElementById("elaina-bg");
        bg.playbackRate = ElainaData.get("Playback-speed") / 100;
      }
    );
    return origin;
  };
  /**
   * Tạo 1 checkbox
   * @param text Nội dung của checkbox
   * @param id Id của parent chứa checkbox
   * @param boxID Id của checkbox
   * @param check Kiểm tra sự thay đổi của checkbox, sẽ gọi hàm này khi người dùng click vào checkbox
   * @param show Có hiển thị checkbox hay không
   * @param Datastore Tên của Datastore, kiểu string
   */
  CheckBox = (text, id, boxID, check, show, Datastore) => {
    const container = document.createElement("div");
    container.style.width = "fit-content";
    const origin = document.createElement("lol-uikit-flat-checkbox");
    origin.id = id;
    origin.setAttribute("lastDatastore", ElainaData.get(Datastore));
    const label = document.createElement("label");
    label.innerHTML = text;
    label.setAttribute("slot", "label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = boxID;
    checkbox.setAttribute("slot", "input");
    if (ElainaData.get(Datastore)) {
      checkbox.checked = true;
      origin.setAttribute("class", "checked");
    } else {
      checkbox.checked = false;
      origin.setAttribute("class", "");
    }
    checkbox.onclick = () => {
      if (ElainaData.get(Datastore)) {
        origin.removeAttribute("class");
        checkbox.checked = false;
        ElainaData.set(Datastore, false);
        check();
      } else {
        origin.setAttribute("class", "checked");
        checkbox.checked = true;
        ElainaData.set(Datastore, true);
        check();
      }
    };
    if (show) {
      container.appendChild(origin);
      origin.appendChild(checkbox);
      origin.appendChild(label);
      return container;
    } else {
      const blankDiv = document.createElement("div");
      container.appendChild(blankDiv);
      return container;
    }
  };
  /**
   * Tạo 1 thanh kéo thay đổi âm lượng của theme
   * @param text Nội dung của slider
   * @param value Giá trị của slider
   * @param target Id của thẻ audio sẽ thay đổi volume
   * @param setValue Tên của Datastore sẽ lưu giá trị của slider
   */
  Slider = (text, value, target, setValue) => {
    const div = document.createElement("div");
    const title = document.createElement("div");
    const row = document.createElement("div");
    const origin = document.createElement("lol-uikit-slider");
    const slider = document.createElement("div");
    const sliderbase = document.createElement("div");
    let audio = document.getElementById(`${target}`);
    row.setAttribute("class", "lol-settings-sound-row-slider");
    title.setAttribute("class", "lol-settings-sound-title");
    origin.setAttribute("class", "lol-settings-slider");
    origin.setAttribute("value", `${value * 100}`);
    origin.addEventListener("change", () => {
      audio.volume = origin.value / 100;
      ElainaData.set(`${setValue}`, origin.value / 100);
      title.innerHTML = `${text}: ${origin.value}`;
    });
    title.innerHTML = `${text}: ${value * 100}`;
    slider.setAttribute("class", "lol-uikit-slider-wrapper horizontal");
    sliderbase.setAttribute("class", "lol-uikit-slider-base");
    div.appendChild(title);
    div.appendChild(row);
    row.appendChild(origin);
    origin.appendChild(slider);
    slider.appendChild(sliderbase);
    return div;
  };
  /**
   * Tạo một dropdown
   * @param DataList Danh sách dữ liệu để tạo dropdown, sẽ có dạng {Object: [{object: string, object: string,...},...]}
   * @param Datastore tên cua Datastore, kiểu string
   * @param text Nội dung của dropdown
   * @param name Tên của thuộc tính trong mỗi object sẽ hiển thị trong dropdown, lấy trong DataList
   * @param id Id của mỗi option trong dropdown, lấy trong DataList
   * @param dropdownId Id của dropdown
   * @returns 
   */
  Dropdown = (DataList, Datastore, text, name, id, dropdownId) => {
    const origin = document.createElement("div");
    origin.classList.add("Dropdown-div");
    origin.id = dropdownId || "";
    const title = this.Label(text, "");
    const dropdown = document.createElement("lol-uikit-framed-dropdown");
    dropdown.classList.add("lol-settings-general-dropdown");
    origin.append(title, dropdown);
    for (let i = 0; i < DataList[Datastore].length; i++) {
      const opt = DataList[Datastore][i];
      const el = document.createElement("lol-uikit-dropdown-option");
      el.setAttribute("slot", "lol-uikit-dropdown-option");
      el.innerText = opt[name];
      el.id = opt[id];
      el.onclick = () => {
        ElainaData.set(Datastore, opt[id]);
      };
      if (ElainaData.get(Datastore) == opt[id]) {
        el.setAttribute("selected", "true");
      }
      dropdown.appendChild(el);
    }
    return origin;
  };
  /**
   * Tạo một dropdown cho các font chữ tùy chỉnh
   */
  DropdownCustomFont = () => {
    const origin = document.createElement("div");
    origin.classList.add("Dropdown-div");
    const dropdown = document.createElement("lol-uikit-framed-dropdown");
    dropdown.classList.add("lol-settings-general-dropdown");
    origin.append(dropdown);
    for (let i = 0; i < ElainaData.get("Font-list").length; i++) {
      const opt = ElainaData.get("Font-list")[i];
      const el = document.createElement("lol-uikit-dropdown-option");
      el.setAttribute("slot", "lol-uikit-dropdown-option");
      el.innerText = opt;
      el.onclick = () => {
        ElainaData.set("CurrentFont", opt);
        if (ElainaData.get("Custom-Font")) {
          document.querySelector("#Custom-font")?.remove();
          utils.addFont(ElainaData.get("Font-folder") + ElainaData.get("CurrentFont"), "Custom-font", "Custom");
          log$1("Font changed to: " + ElainaData.get("CurrentFont"));
        }
      };
      if (ElainaData.get("CurrentFont") == opt) {
        el.setAttribute("selected", "true");
      }
      dropdown.appendChild(el);
    }
    return origin;
  };
  /**
   * Tạo một dropdown cho các banner tùy chỉnh
   */
  DropdownCustomBanner = () => {
    const origin = document.createElement("div");
    origin.classList.add("Dropdown-div");
    const dropdown = document.createElement("lol-uikit-framed-dropdown");
    dropdown.classList.add("lol-settings-general-dropdown");
    origin.append(dropdown);
    for (let i = 0; i < ElainaData.get("Banner-list").length; i++) {
      const opt = ElainaData.get("Banner-list")[i];
      const el = document.createElement("lol-uikit-dropdown-option");
      el.setAttribute("slot", "lol-uikit-dropdown-option");
      el.innerText = opt;
      el.onclick = () => {
        ElainaData.set("CurrentBanner", opt);
      };
      if (ElainaData.get("CurrentBanner") == opt) {
        el.setAttribute("selected", "true");
      }
      dropdown.appendChild(el);
    }
    return origin;
  };
  /**
   * Tạo một input để người dùng có thể tải lên file
   * @param id Id của input
   * @param acceptFile Loại file được chấp nhận, kiểu string
   * @param onChange Hàm sẽ gọi khi người dùng thay đổi file
   */
  fileInput = (id, acceptFile, onChange) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = acceptFile;
    input.id = id;
    input.onchange = onChange;
    input.style.display = "none";
    return input;
  };
  /**
   * Tạo một input để người dùng có thể chọn màu sắc
   * @param id Id của input
   * @param targetDataStore Tên của Datastore, kiểu string
   * @param onChange Hàm sẽ gọi khi người dùng thay đổi màu sắc
   */
  colorPicker = (id, targetDataStore, onChange) => {
    const input = document.createElement("input");
    input.type = "color";
    input.id = id;
    input.value = ElainaData.get(targetDataStore);
    input.onchange = onChange;
    return input;
  };
  /**
   * Tạo một thanh trượt để điều chỉnh độ mờ của một phần tử
   * @param id Id của thanh trượt
   * @param text Nội dung của thanh trượt
   * @param opacityHexData động mờ của phần tử dưới dạng HEX, kiểu string
   * @param onChange Hàm sẽ gọi khi người dùng thay đổi giá trị của thanh trượt
   */
  opacitySlider = (id, text, opacityHexData, onChange) => {
    const div = document.createElement("div");
    const title = document.createElement("div");
    const row = document.createElement("div");
    const origin = document.createElement("lol-uikit-slider");
    const slider = document.createElement("div");
    const sliderbase = document.createElement("div");
    row.setAttribute("class", "lol-settings-sound-row-slider");
    title.setAttribute("class", "lol-settings-sound-title");
    title.id = id + "-title";
    origin.id = id;
    origin.setAttribute("class", "lol-settings-slider");
    origin.setAttribute("value", `${parseInt(ElainaData.get(opacityHexData).slice(0, 2), 16) / 255 * 100}`);
    origin.addEventListener("change", onChange);
    title.innerHTML = `${text}: ${parseInt(ElainaData.get(opacityHexData).slice(0, 2), 16) / 255 * 100}%`;
    slider.setAttribute("class", "lol-uikit-slider-wrapper horizontal");
    sliderbase.setAttribute("class", "lol-uikit-slider-base");
    div.appendChild(title);
    div.appendChild(row);
    row.appendChild(origin);
    origin.appendChild(slider);
    slider.appendChild(sliderbase);
    return div;
  };
  /**
   * Tạo một dropdown cho các kiểu gradient
   * @param target Id của thẻ sẽ thay đổi kiểu gradient
   */
  gradientsCss = (target) => {
    const origin = document.createElement("div");
    origin.classList.add("Dropdown-div");
    const dropdown = document.createElement("lol-uikit-framed-dropdown");
    dropdown.classList.add("lol-settings-general-dropdown");
    const gradients = ["Liner gradients", "Radial gradients", "Conic gradients"];
    origin.append(dropdown);
    for (let i = 0; i < gradients.length; i++) {
      const opt = gradients[i];
      const el = document.createElement("lol-uikit-dropdown-option");
      el.setAttribute("slot", "lol-uikit-dropdown-option");
      el.innerText = opt;
      el.onclick = () => {
        ElainaData.set(target, opt);
        try {
          document.querySelector(target).remove();
          utils.addStyleWithID(target, "");
        } catch {
        }
      };
      if (ElainaData.get("CurrentFont") == opt) {
        el.setAttribute("selected", "true");
      }
      dropdown.appendChild(el);
    }
    return origin;
  };
}
const UI = new ui();

const LocalKey = 442;

const datapath$7 = `//plugins/${getThemeName()}/`;
const iconFolder$3 = `${datapath$7}assets/icon/`;
const bgFolder$1 = `${datapath$7}assets/backgrounds/`;
ElainaData.set("Font-folder", `${datapath$7}assets/fonts/`);
ElainaData.set("Plugin-folder-name", getThemeName());
let addedBackgrounds = false;
let navbarContentList = [];
let haveNewContent = 0;
let cdnServer$1 = (await import(`//plugins/${getThemeName()}/config/cdnServer.js`)).default;
const defaultData = {
  "Wallpaper-list": ["Galbrena.mp4", "Hiyuki1.mp4", "Hiyuki4K.mp4", "Lupa.mp4"],
  "Audio-list": [
    "Eisodus - Forts.mp3",
    "IVORY TOWER (feat. SennaRin) - SawanoHiroyuki[nZk].mp3",
    "Ode to the Nameless Martyr - Lupa.mp3",
    "Running For Your Life - Lupa.mp3",
    "Spring Gale Rhapsody - POISONPOP Candy.mp3",
    "To the New World - cattpur.mp3",
    "Turning Around - Grabbitz.mp3"],
  "wallpaper-index": 0,
  "audio-index": 0,
  "wallpaper-volume": 0,
  "audio-volume": 0.1,
  "mute-audio": false,
  "Playback-speed": 100,
  "Audio-currentTime": 0,
  "Wallpaper-currentTime": 0,
  "WallpaperAudio-timeUpdate": 3e3
};
setDefaultData(defaultData, false);
const oldElainaDefaultLists = {
  "Wallpaper-list": ["elaina1.webm", "elaina2.jpg"],
  "Audio-list": ["Laur - その花は世界を紡ぐ.flac", "Laur - Mellifluous.flac"]
};
for (const [key, oldList] of Object.entries(oldElainaDefaultLists)) {
  const savedList = ElainaData.get(key);
  if (Array.isArray(savedList) && savedList.length === oldList.length && savedList.every((name, i) => name === oldList[i])) {
    ElainaData.set(key, defaultData[key]);
    log$1(`%c${key} %creset to the files shipped with this theme`, "color: #0070ff", "color: #e4c2b3");
  }
}
window.setTimeout(async () => {
  const summonerID = await utils.getSummonerID();
  ElainaData.set("Summoner-ID", summonerID);
  log$1(`%cCurrent summonerID: %c${summonerID}`, "color: #e4c2b3", "color: #0070ff");
}, 7e3);
let CdnKey$1;
let cdnUrl = `${cdnServer$1["cdn-url"]}elaina-theme-data@${cdnServer$1["version"]}`;
let localUrl = `//plugins/${getThemeName()}/elaina-theme-data`;
try {
  if (ElainaData.get("Dev-mode")) {
    CdnKey$1 = (await cdnImport(`${localUrl}/src/update/update.js`, "Can't load cdn key")).default.key;
    log$1("%cRunning Elaina theme - %cDev version", "color: #e4c2b3", "color: red");
  } else {
    CdnKey$1 = (await cdnImport(`${cdnUrl}/src/update/update.js`, "Can't load cdn key")).default.key;
    log$1("%cRunning Elaina theme - %cStable version", "color: #e4c2b3", "color: #00ff44");
  }
} catch {
  CdnKey$1 = LocalKey;
  log$1("%cRunning Elaina theme - %cChecking version error", "color: #e4c2b3", "color:rgb(229, 255, 0)");
}
if (CdnKey$1 === LocalKey) {
  try {
    if (!ElainaData.get(`Change-CDN-version`)) {
      const response = await fetch(`${cdnUrl}/package.json`);
      const { version: cdnVersion } = await response.json();
      ElainaData.set("Cdn-version", cdnVersion);
    }
  } catch (err) {
    error("Can't get theme version", err);
  }
}
log$1(`%cCDN build  : %c${ElainaData.get("Cdn-version")}`, "color: #e4c2b3", "color: #00ff44");
class ChangeHomePageTabs {
  // Hide or show tab from homepage
  hideShowTab = (data, obj, name) => {
    if (data) {
      try {
        const element = document.querySelector(obj);
        if (element) {
          element.style.display = "none";
          log$1(`${name} tab deleted`);
        } else {
          warn(`Element not found for ${name}`);
        }
      } catch (error2) {
        error2(`Error hiding ${name} tab:`, error2);
      }
    } else {
      try {
        document.querySelector(obj).style.display = "block";
      } catch (err) {
        error(`This client doesn't have ${name} tab`, err);
      }
    }
  };
  applyHideAndShowTFTtab = () => {
    this.hideShowTab(ElainaData.get("hide-tft-match-history"), 'lol-uikit-navigation-bar a[href="/match-history"]', "TFT match history");
    this.hideShowTab(ElainaData.get("hide-tft-news"), 'lol-uikit-navigation-bar a[href="/news"]', "TFT news");
    this.hideShowTab(ElainaData.get("hide-tft-rotational-shop"), 'lol-uikit-navigation-bar a[href="/rotational-shop"]', "TFT rotational shop");
    this.hideShowTab(ElainaData.get("hide-tft-troves"), 'lol-uikit-navigation-bar a[href="/troves"]', "TFT troves");
    this.hideShowTab(ElainaData.get("hide-tft-battle-pass"), 'lol-uikit-navigation-bar a[href="/battle-pass"]', "TFT battle pass");
    this.hideShowTab(ElainaData.get("hide-tft-home"), 'lol-uikit-navigation-bar a[href="/home"]', "TFT home");
  };
  deleteNavbarTab = () => {
    const intervalId = window.setInterval(() => {
      const overviewTab = document.querySelector('lol-uikit-navigation-item[item-id="overview"]');
      const TFThome = document.querySelector('lol-uikit-navigation-bar a[href="/home"]');
      if (overviewTab || TFThome) {
        window.clearInterval(intervalId);
        this.applyHideAndShowTFTtab();
      }
    }, 1e3);
  };
}
const changeHomePageTabs = new ChangeHomePageTabs();
class WallpaperController {
  elainaPlayPause = () => {
    const elainaBg = document.getElementById("elaina-bg");
    switch (ElainaData.get("pause-wallpaper") % 2) {
      case 1:
        elainaBg.play();
        break;
      default:
        elainaBg.pause();
        break;
    }
  };
  playPauseSetIcon = (elem = document.querySelector(".pause-bg-icon")) => {
    const pauseBgIcon = elem;
    if (!pauseBgIcon)
      return;
    pauseBgIcon.setAttribute("src", `${iconFolder$3}plugins-icons/${ElainaData.get("pause-wallpaper") % 2 === 0 ? "play_button" : "pause_button"}.png`);
  };
  loadBG = (BG) => {
    const elainaBg = document.getElementById("elaina-bg");
    const elainaStaticBg = document.getElementById("elaina-static-bg");
    elainaBg.pause();
    elainaBg.removeAttribute("src");
    while (elainaBg.firstChild) {
      elainaBg.removeChild(elainaBg.firstChild);
    }
    elainaBg.load();
    requestAnimationFrame(() => {
      elainaBg.src = `${bgFolder$1}wallpapers/${BG}`;
      elainaBg.playbackRate = ElainaData.get("Playback-speed") / 100;
      elainaStaticBg.src = `${bgFolder$1}wallpapers/${BG}`;
      if (ElainaData.get("pause-wallpaper") % 2 === 1) {
        elainaBg.play();
      } else {
        elainaBg.pause();
      }
    });
  };
  changeBG = async (BG) => {
    const elainaBg = document.getElementById("elaina-bg");
    const elainaStaticBg = document.getElementById("elaina-static-bg");
    log$1(`Now playing %c${BG}`, "color: #0070ff");
    setTimeout(() => {
      this.loadBG(BG);
      elainaBg.classList.remove("webm-hidden");
      elainaStaticBg.classList.remove("webm-hidden");
    }, 500);
    this.wallpaperSlider(BG);
    await refreshList();
  };
  nextWallpaper = async () => {
    const elainaBg = document.getElementById("elaina-bg");
    elainaBg.classList.add("webm-hidden");
    const elainaStaticBg = document.getElementById("elaina-static-bg");
    elainaStaticBg.classList.add("webm-hidden");
    ElainaData.set("wallpaper-index", ElainaData.get("wallpaper-index") + 1);
    if (ElainaData.get("wallpaper-index") > ElainaData.get("Wallpaper-list").length - 1) {
      ElainaData.set("wallpaper-index", 0);
    }
    await this.changeBG(ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]);
  };
  prevWallpaper = async () => {
    const elainaBg = document.getElementById("elaina-bg");
    elainaBg.classList.add("webm-hidden");
    const elainaStaticBg = document.getElementById("elaina-static-bg");
    elainaStaticBg.classList.add("webm-hidden");
    ElainaData.set("wallpaper-index", ElainaData.get("wallpaper-index") - 1);
    if (ElainaData.get("wallpaper-index") < 0) {
      ElainaData.set("wallpaper-index", ElainaData.get("Wallpaper-list").length - 1);
    }
    await this.changeBG(ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]);
  };
  checkBGType = (wallpaper) => {
    const imageRegex = /\.(jpg|jpeg|png|gif|bmp|webp|ico)$/i;
    const videoRegex = /\.(mp4|webm|mkv|mov|avi|wmv|3gp|m4v)$/i;
    if (imageRegex.test(wallpaper)) {
      return 0;
    } else if (videoRegex.test(wallpaper)) {
      return 1;
    }
  };
  slideshowTimeoutId = null;
  wallpaperSlider = (wallpaper) => {
    if (this.slideshowTimeoutId !== null) {
      window.clearTimeout(this.slideshowTimeoutId);
      this.slideshowTimeoutId = null;
    }
    if (ElainaData.get("wallpaper-slideshow") && this.checkBGType(wallpaper) == 0) {
      this.slideshowTimeoutId = window.setTimeout(() => {
        this.slideshowTimeoutId = null;
        this.nextWallpaper();
      }, ElainaData.get("wallpaper-change-slide-time"));
    }
  };
}
const wallpaperController = new WallpaperController();
class AudioController {
  audioPlayPause = () => {
    const audio = document.getElementById("bg-audio");
    switch (ElainaData.get("pause-audio") % 2) {
      case 1:
        audio.play();
        break;
      default:
        audio.pause();
        break;
    }
    this.changeSongName();
  };
  playPauseSetIconAudio = (elem = document.querySelector(".pause-audio-icon")) => {
    const pauseAudioIcon = elem;
    if (!pauseAudioIcon)
      return;
    pauseAudioIcon.setAttribute("src", `${iconFolder$3}plugins-icons/${ElainaData.get("pause-audio") % 2 === 0 ? "play_button" : "pause_button"}.png`);
  };
  audioMute = () => {
    const audio = document.getElementById("bg-audio");
    const wallpaperAudio = document.getElementById("elaina-bg");
    const isMuted = ElainaData.get("mute-audio");
    wallpaperAudio.muted = isMuted;
    audio.muted = isMuted;
    log$1(`%caudio and wallpaper mute: %c${isMuted}`, "", isMuted ? "color: #00ff44" : "color: red");
  };
  muteSetIconAudio = (elem = document.querySelector(".mute-audio-icon")) => {
    const muteAudioIcon = elem;
    if (!muteAudioIcon)
      return;
    muteAudioIcon.setAttribute("src", `${iconFolder$3}plugins-icons/${ElainaData.get("mute-audio") ? "mute" : "audio"}.png`);
  };
  setAudioLoopIcon = (elem = document.querySelector(".audio-loop-icon")) => {
    const iconElement = elem;
    if (!iconElement)
      return;
    iconElement.setAttribute("src", `${iconFolder$3}plugins-icons/${ElainaData.get("audio-loop") ? "rotating-arrow" : "unrotating-arrow"}.png`);
  };
  toggleAudioLoop = () => {
    const audio = document.getElementById("bg-audio");
    function handleAudioEnded() {
      audio.pause();
      audio.load();
    }
    if (ElainaData.get("audio-loop")) {
      audio.removeEventListener("ended", this.nextSong);
      audio.addEventListener("ended", handleAudioEnded);
    } else {
      audio.removeEventListener("ended", handleAudioEnded);
      audio.addEventListener("ended", this.nextSong);
      this.changeSongName();
    }
  };
  loadSong = (song) => {
    const audio = document.getElementById("bg-audio");
    audio.src = `${bgFolder$1}audio/${song}`;
  };
  updateAudio = async (song) => {
    this.loadSong(song);
    this.audioPlayPause();
    this.changeSongName();
    log$1(`Now playing %c${song}`, "color: #0070ff");
    await refreshList();
  };
  nextSong = async () => {
    ElainaData.set("audio-index", ElainaData.get("audio-index") + 1);
    if (ElainaData.get("audio-index") > ElainaData.get("Audio-list").length - 1) {
      ElainaData.set("audio-index", 0);
    }
    await this.updateAudio(ElainaData.get("Audio-list")[ElainaData.get("audio-index")]);
  };
  prevSong = async () => {
    ElainaData.set("audio-index", ElainaData.get("audio-index") - 1);
    if (ElainaData.get("audio-index") < 0) {
      ElainaData.set("audio-index", ElainaData.get("Audio-list").length - 1);
    }
    await this.updateAudio(ElainaData.get("Audio-list")[ElainaData.get("audio-index")]);
  };
  changeSongName = () => {
    let currentSong = ElainaData.get("Audio-list")[ElainaData.get("audio-index")];
    let songNameText = document.querySelector(".audio-name-bar > p");
    if (songNameText) {
      if (ElainaData.get("pause-audio") % 2 === 0) {
        songNameText.innerHTML = `Paused: <br/>${currentSong}`;
      } else
        songNameText.innerHTML = `Now playing: <br/>${currentSong}`;
    }
  };
}
const audioController = new AudioController();
class MainController {
  backgroundControllerClickHandler = null;
  createElementWithClass = (tag, className) => {
    const element = document.createElement(tag);
    if (className)
      element.classList.add(className);
    return element;
  };
  createElementWithId = (tag, id) => {
    const element = document.createElement(tag);
    if (id)
      element.id = id;
    return element;
  };
  createIcon = (className, src) => {
    const icon = this.createElementWithClass("img", className);
    if (src)
      icon.setAttribute("src", src);
    return icon;
  };
  // Make an element draggable (resets to default CSS position on reload)
  makeDraggable = (element) => {
    let startX = 0, startY = 0;
    let startLeft = 0, startTop = 0;
    let isDragging = false;
    let wasDragged = false;
    element.addEventListener("click", (e) => {
      if (wasDragged) {
        e.stopPropagation();
        e.preventDefault();
        wasDragged = false;
      }
    }, true);
    element.addEventListener("mousedown", (e) => {
      const target = e.target;
      if (target.closest("input"))
        return;
      startX = e.clientX;
      startY = e.clientY;
      const computed = getComputedStyle(element);
      startLeft = parseInt(computed.left) || 0;
      startTop = parseInt(computed.top) || 0;
      isDragging = false;
      const onMouseMove = (e2) => {
        const dx = e2.clientX - startX;
        const dy = e2.clientY - startY;
        if (!isDragging && Math.abs(dx) + Math.abs(dy) > 5) {
          isDragging = true;
        }
        if (isDragging) {
          let newLeft = startLeft + dx;
          let newTop = startTop + dy;
          element.style.left = `${newLeft}px`;
          element.style.top = `${newTop}px`;
          element.style.bottom = "auto";
          const elemRect = element.getBoundingClientRect();
          if (elemRect.left < 0)
            newLeft -= elemRect.left;
          if (elemRect.top < 0)
            newTop -= elemRect.top;
          if (elemRect.right > window.innerWidth)
            newLeft -= elemRect.right - window.innerWidth;
          if (elemRect.bottom > window.innerHeight)
            newTop -= elemRect.bottom - window.innerHeight;
          element.style.left = `${newLeft}px`;
          element.style.top = `${newTop}px`;
          e2.preventDefault();
        }
      };
      const onMouseUp = () => {
        if (isDragging) {
          wasDragged = true;
        }
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
      };
      document.addEventListener("mousemove", onMouseMove);
      document.addEventListener("mouseup", onMouseUp);
    });
  };
  // Delete controllers
  deleteController = () => {
    if (this.backgroundControllerClickHandler) {
      document.removeEventListener("click", this.backgroundControllerClickHandler);
      this.backgroundControllerClickHandler = null;
    }
    document.querySelector(".webm-bottom-buttons-container-hovered")?.remove();
    document.querySelector(".webm-bottom-buttons-container")?.remove();
    document.querySelector(".wallpaper-controls")?.remove();
  };
  createMainController = () => {
    const container = this.createElementWithClass("div", "webm-bottom-buttons-container");
    if (ElainaData.get("Disable-Theme-Audio"))
      container.style.display = "none";
    const musicControlsMain = this.createElementWithClass("div", "music-controls-main");
    const musicControls = this.createElementWithClass("div", "music-controls");
    const pauseAudio = this.createElementWithId("div", "pause-audio");
    const nextAudio = this.createElementWithId("div", "next-audio");
    const prevAudio = this.createElementWithId("div", "prev-audio");
    const muteAudio = this.createElementWithId("div", "mute-audio");
    const audioLoop = this.createElementWithId("div", "audio-loop");
    const pauseAudioIcon = this.createIcon("pause-audio-icon", `${iconFolder$3}plugins-icons/pause-audio.png`);
    const nextAudioIcon = this.createIcon("next-audio-icon", `${iconFolder$3}plugins-icons/next-audio.png`);
    const prevAudioIcon = this.createIcon("prev-audio-icon", `${iconFolder$3}plugins-icons/prev-audio.png`);
    const muteAudioIcon = this.createIcon("mute-audio-icon", `${iconFolder$3}plugins-icons/mute-audio.png`);
    const audioLoopIcon = this.createIcon("audio-loop-icon", `${iconFolder$3}plugins-icons/audio-loop.png`);
    const wallpaperControls = this.createElementWithClass("div", "wallpaper-controls");
    const pauseBg = this.createElementWithId("div", "pause-bg");
    const nextBg = this.createElementWithId("div", "next-bg");
    const prevBg = this.createElementWithId("div", "prev-bg");
    const pauseBgIcon = this.createIcon("pause-bg-icon", `${iconFolder$3}plugins-icons/pause-bg.png`);
    const nextBgIcon = this.createIcon("next-bg-icon", `${iconFolder$3}plugins-icons/next_button.png`);
    const prevBgIcon = this.createIcon("prev-bg-icon", `${iconFolder$3}plugins-icons/prev_button.png`);
    const bgDropdown = this.createElementWithId("lol-uikit-framed-dropdown", "bgdropdown");
    const progressBar = this.createElementWithClass("div", "theme-audio-progress-bar");
    const progress = this.createElementWithClass("div", "progress-status");
    const audioNameBar = this.createElementWithClass("div", "audio-name-bar");
    const audioName = this.createElementWithId("p", "audio-name");
    const volumeSliderContainer = this.createElementWithClass("div", "volume-slider-container");
    const volumeSlider = this.createElementWithClass("input", "volume-slider");
    volumeSlider.type = "range";
    volumeSlider.min = "0";
    volumeSlider.max = "100";
    volumeSlider.value = ElainaData.get("audio-volume") * 100;
    volumeSlider.classList.add("volume-slider");
    const muteUnmuteButton = this.createElementWithClass("div", "mute-unmute-button");
    const muteUnmuteIcon = this.createIcon("mute-unmute-icon", `${iconFolder$3}plugins-icons/${ElainaData.get("mute-audio") ? "mute" : "audio"}.png`);
    audioController.playPauseSetIconAudio(pauseAudioIcon);
    audioController.muteSetIconAudio(muteAudioIcon);
    audioController.setAudioLoopIcon(audioLoopIcon);
    wallpaperController.playPauseSetIcon(pauseBgIcon);
    ElainaData.get("pause-audio") % 2 === 0 ? audioName.innerHTML = `Paused: <br/>${ElainaData.get("Audio-list")[ElainaData.get("audio-index")]}` : audioName.innerHTML = `Now playing: <br/>${ElainaData.get("Audio-list")[ElainaData.get("audio-index")]}`;
    muteUnmuteButton.appendChild(muteUnmuteIcon);
    volumeSliderContainer.appendChild(volumeSlider);
    volumeSliderContainer.appendChild(muteUnmuteButton);
    musicControlsMain.appendChild(volumeSliderContainer);
    musicControlsMain.append(audioNameBar, musicControls);
    musicControls.append(muteAudio, prevAudio, pauseAudio, nextAudio, audioLoop);
    muteAudio.append(muteAudioIcon);
    pauseAudio.append(pauseAudioIcon);
    prevAudio.append(prevAudioIcon);
    nextAudio.append(nextAudioIcon);
    audioLoop.append(audioLoopIcon);
    audioNameBar.append(audioName);
    if (ElainaData.get("old-prev/next-button")) {
      wallpaperControls.append(prevBg, pauseBg, nextBg);
      nextBg.append(nextBgIcon);
      prevBg.append(prevBgIcon);
    } else {
      const newBgChange = document.createElement("div");
      newBgChange.id = "newbgchange";
      newBgChange.append(bgDropdown);
      wallpaperControls.append(newBgChange, pauseBg);
      ElainaData.get("Wallpaper-list").forEach((opt, id) => {
        const el = document.createElement("lol-uikit-dropdown-option");
        el.setAttribute("slot", "lol-uikit-dropdown-option");
        el.innerText = opt;
        el.onclick = async () => {
          const elainaBg = document.getElementById("elaina-bg");
          elainaBg.classList.add("webm-hidden");
          const elainaStaticBg = document.getElementById("elaina-static-bg");
          elainaStaticBg.classList.add("webm-hidden");
          ElainaData.set("wallpaper-index", id);
          await wallpaperController.changeBG(ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]);
        };
        if (ElainaData.get("wallpaper-index") === id) {
          el.setAttribute("selected", "true");
        }
        bgDropdown.appendChild(el);
      });
    }
    pauseBg.append(pauseBgIcon);
    progressBar.append(progress);
    container.append(musicControlsMain, progressBar);
    const showContainer = document.querySelector(".rcp-fe-lol-home");
    const showContainerNew = document.querySelector("#activity-center");
    if (showContainer) {
      showContainer.append(container, wallpaperControls);
    } else if (showContainerNew) {
      showContainerNew.append(container, wallpaperControls);
    } else {
      error("Could not find the container '#activity-center' or '.rcp-fe-lol-home' to append controls.");
    }
    volumeSlider.addEventListener("input", () => {
      const volumeValue = volumeSlider.value / 100;
      ElainaData.set("audio-volume", volumeValue);
      const audio2 = document.getElementById("bg-audio");
      audio2.volume = volumeValue;
      if (volumeValue === 0) {
        ElainaData.set("mute-audio", true);
        audio2.muted = true;
        audioController.muteSetIconAudio();
        muteUnmuteIcon.setAttribute("src", `${iconFolder$3}plugins-icons/mute.png`);
      } else {
        ElainaData.set("mute-audio", false);
        audio2.muted = false;
        audioController.muteSetIconAudio();
        muteUnmuteIcon.setAttribute("src", `${iconFolder$3}plugins-icons/audio.png`);
      }
    });
    muteUnmuteButton.addEventListener("click", () => {
      const isMuted = !ElainaData.get("mute-audio");
      ElainaData.set("mute-audio", isMuted);
      audioController.audioMute();
      audioController.muteSetIconAudio();
      muteUnmuteIcon.setAttribute("src", `${iconFolder$3}plugins-icons/${isMuted ? "mute" : "audio"}.png`);
      const audio2 = document.getElementById("bg-audio");
      if (isMuted) {
        volumeSlider.value = 0;
        audio2.volume = 0;
      } else {
        volumeSlider.value = ElainaData.get("audio-volume") * 100;
        audio2.volume = ElainaData.get("audio-volume");
      }
    });
    muteAudio.addEventListener("click", () => {
      if (volumeSliderContainer.style.display === "flex") {
        volumeSliderContainer.style.display = "none";
      } else {
        volumeSliderContainer.style.display = "flex";
      }
    });
    this.backgroundControllerClickHandler = (event) => {
      if (!muteAudio.contains(event.target) && !volumeSliderContainer.contains(event.target)) {
        volumeSliderContainer.style.display = "none";
      }
    };
    document.addEventListener("click", this.backgroundControllerClickHandler);
    const audio = document.getElementById("bg-audio");
    if (audio) {
      progress.style.width = audio && audio.duration ? `${audio.currentTime / audio.duration * 100 + 1}%` : "0%";
      audio.addEventListener("timeupdate", () => {
        progress.style.width = audio.duration ? `${audio.currentTime / audio.duration * 100 + 1}%` : "0%";
      });
    }
    container.addEventListener("click", async (event) => {
      if (event.target.closest("#pause-audio")) {
        ElainaData.set("pause-audio", ElainaData.get("pause-audio") + 1);
        audioController.audioPlayPause();
        audioController.playPauseSetIconAudio();
        audioController.changeSongName();
      }
      if (event.target.closest("#next-audio")) {
        await audioController.nextSong();
        audioController.changeSongName();
      }
      if (event.target.closest("#prev-audio")) {
        await audioController.prevSong();
        audioController.changeSongName();
      }
      if (event.target.closest("#audio-loop")) {
        ElainaData.set("audio-loop", !ElainaData.get("audio-loop"));
        audioController.toggleAudioLoop();
        audioController.setAudioLoopIcon();
      }
    });
    wallpaperControls.addEventListener("click", (event) => {
      if (event.target.closest("#pause-bg")) {
        ElainaData.set("pause-wallpaper", ElainaData.get("pause-wallpaper") + 1);
        wallpaperController.elainaPlayPause();
        wallpaperController.playPauseSetIcon();
      }
      if (event.target.closest("#next-bg")) {
        ElainaData.set("NextBg_Count", ElainaData.get("NextBg_Count") + 1);
        wallpaperController.nextWallpaper();
        if (ElainaData.get("NextBg_Count") >= 69 && ElainaData.get("NSFW-Content")) {
          window.open(`${ElainaData.get("Elaina-domain-server")}elaina_nsfw/easteregg1`, "_blank");
          ElainaData.set("NextBg_Count", 0);
        }
      }
      if (event.target.closest("#prev-bg")) {
        wallpaperController.prevWallpaper();
      }
    });
    this.makeDraggable(container);
    this.makeDraggable(wallpaperControls);
    if (!ElainaData.get("hide-homepage-navbar")) {
      container.style.transform = `translateX(212px)`;
      wallpaperControls.style.transform = `translateX(212px)`;
    }
  };
}
const mainController = new MainController();
class HideNavbarButton {
  checkNewContent = () => {
    if (!ElainaData.has("navbar-content"))
      ElainaData.set("navbar-content", []);
    let navbarContent = document.querySelectorAll(".activity-center__tab_content");
    navbarContent.forEach((element) => {
      const labelElement = element.querySelector(".activity-center__tab_label_display");
      if (labelElement && labelElement.innerText) {
        navbarContentList.push(labelElement.innerText);
      }
    });
    let set = new Set(ElainaData.get("navbar-content"));
    let set2 = new Set(navbarContentList);
    for (const element of navbarContentList) {
      if (!set.has(element)) {
        haveNewContent++;
      }
    }
    for (const element of ElainaData.get("navbar-content")) {
      if (!set2.has(element)) {
        haveNewContent++;
      }
    }
  };
  createHideButton = () => {
    const hideButton = document.createElement("div");
    const hideButtonIcon = document.createElement("img");
    const navbar = document.querySelector(".activity-center__tabs_container");
    const newContent = document.createElement("div");
    hideButton.setAttribute("class", "hide-navbar-button");
    hideButtonIcon.setAttribute("class", "hide-navbar-button-icon");
    newContent.setAttribute("class", "navbar-have-new-content");
    if (navbar) {
      navbar.appendChild(hideButton);
      hideButton.append(hideButtonIcon);
      hideButton.append(newContent);
    }
    if (haveNewContent > 0) {
      newContent.style.display = "block";
    }
    hideButton.addEventListener("click", () => {
      if (ElainaData.get("hide-homepage-navbar")) {
        ElainaData.set("hide-homepage-navbar", false);
      } else {
        ElainaData.set("hide-homepage-navbar", true);
      }
      this.hideShowNavBar();
      this.changeHomePageStyle();
      ElainaData.set("navbar-content", navbarContentList);
      newContent.style.display = "none";
    });
  };
  hideShowNavBar = () => {
    const navPersistent = document.querySelector(".activity-center__persistent-tab");
    const navScrollable = document.querySelector(".activity-center__tabs_scrollable");
    const navFooter = document.querySelector(".activity-center__tabs_footer");
    const navDivider = document.querySelector(".activity-center__tabs_section-divider");
    const hideButton = document.querySelector(".hide-navbar-button");
    const hideButtonIcon = document.querySelector(".hide-navbar-button-icon");
    if (ElainaData.get("hide-homepage-navbar")) {
      if (navPersistent)
        navPersistent.style.cssText = `transform: translateX(-212px); pointer-events: none;`;
      if (navScrollable)
        navScrollable.style.cssText = `transform: translateX(-212px); pointer-events: none;`;
      if (navFooter)
        navFooter.style.cssText = `transform: translateX(-212px); pointer-events: none;`;
      if (navDivider)
        navDivider.style.cssText = `transform: translateX(-212px); pointer-events: none;`;
      if (hideButton)
        hideButton.style.cssText = `transform: translateX(0px);`;
      if (hideButtonIcon)
        hideButtonIcon.setAttribute("src", `${iconFolder$3}plugins-icons/next_button.png`);
    } else {
      if (navPersistent)
        navPersistent.style.cssText = `transform: translateX(0px); pointer-events: auto;`;
      if (navScrollable)
        navScrollable.style.cssText = `transform: translateX(0px); pointer-events: auto;`;
      if (navFooter)
        navFooter.style.cssText = `transform: translateX(0px); pointer-events: auto;`;
      if (navDivider)
        navDivider.style.cssText = `transform: translateX(0px); pointer-events: auto;`;
      if (hideButton)
        hideButton.style.cssText = `transform: translateX(212px);`;
      if (hideButtonIcon)
        hideButtonIcon.setAttribute("src", `${iconFolder$3}plugins-icons/prev_button.png`);
    }
  };
  changeHomePageStyle = () => {
    const wallpaperController2 = document.querySelector(".wallpaper-controls");
    const audioController2 = document.querySelector(".webm-bottom-buttons-container");
    const activityCenter = document.querySelector("#activity-center > main");
    const activityCenterChinese = document.querySelector(".managed-iframe-wrapper > iframe");
    if (ElainaData.get("hide-homepage-navbar")) {
      if (activityCenter)
        activityCenter.style.cssText = `opacity: 0 !important; pointer-events: none !important;`;
      if (activityCenterChinese)
        activityCenterChinese.style.cssText = `opacity: 0; pointer-events: none;`;
      if (wallpaperController2)
        wallpaperController2.style.transform = `translateX(0px)`;
      if (audioController2)
        audioController2.style.transform = `translateX(0px)`;
    } else {
      if (activityCenter)
        activityCenter.style.cssText = `opacity: 1 !important; pointer-events: auto !important;`;
      if (activityCenterChinese)
        activityCenterChinese.style.cssText = `opacity: 1; pointer-events: auto;`;
      if (wallpaperController2)
        wallpaperController2.style.transform = `translateX(212px)`;
      if (audioController2)
        audioController2.style.transform = `translateX(212px)`;
    }
  };
  addHideButton = () => {
    observer.subscribeToElementCreation(".activity-center__tabs_footer", (element) => {
      if (document.querySelector(".hide-navbar-button"))
        return;
      try {
        let button = document.getElementsByClassName("hide-navbar-button");
        if (button.length > 1) {
          for (let i = 0; i < button.length; i++) {
            button[i].remove();
          }
        }
      } catch {
      }
      this.checkNewContent();
      this.createHideButton();
      this.hideShowNavBar();
    });
    observer.subscribeToElementCreation("#activity-center > main div", (element) => {
      this.changeHomePageStyle();
    });
    observer.subscribeToElementCreation(".activity-center-default-activity", (element) => {
      this.changeHomePageStyle();
    });
  };
}
const hideNavbarButton = new HideNavbarButton();
class HideTopNavbarButton {
  createHideButton = () => {
    const hideButton = document.createElement("div");
    const hideButtonIcon = document.createElement("img");
    const topNavbar = document.querySelector(".right-nav-menu");
    hideButton.setAttribute("class", "hide-top-navbar");
    hideButtonIcon.setAttribute("class", "hide-top-navbar-icon");
    if (topNavbar) {
      topNavbar.prepend(hideButton);
      hideButton.append(hideButtonIcon);
    }
    this.changeButtonIcon(ElainaData.get("hide-top-navbar"));
    hideButton.addEventListener("click", () => {
      if (ElainaData.get("hide-top-navbar")) {
        ElainaData.set("hide-top-navbar", false);
      } else {
        ElainaData.set("hide-top-navbar", true);
      }
      this.hideShowTopNavBar();
    });
  };
  changeButtonIcon = (isHidden) => {
    const hideButtonIcon = document.querySelector(".hide-top-navbar-icon");
    if (isHidden) {
      hideButtonIcon.setAttribute("src", `${iconFolder$3}plugins-icons/prev_button.png`);
    } else {
      hideButtonIcon.setAttribute("src", `${iconFolder$3}plugins-icons/next_button.png`);
    }
  };
  hideShowTopNavBar = () => {
    const navItem = document.querySelectorAll(".right-nav-menu > .main-navigation-menu-item");
    const verticalRule = document.querySelectorAll(".right-nav-vertical-rule");
    const walletBadge = document.querySelector(".wallet-and-badges");
    const hideButton = document.querySelector(".hide-top-navbar");
    try {
      let isHidden = ElainaData.get("hide-top-navbar");
      if (isHidden) {
        let nav = document.querySelector(".right-nav-menu");
        let navWidth = nav ? nav.offsetWidth : 0;
        if (hideButton) {
          hideButton.style.cssText = `transform: translateX(${navWidth - 40}px);`;
        }
        for (let i = 0; i < navItem.length; i++) {
          navItem[i].style.cssText = `
                        transform: translateX(${navWidth - 40}px);
                        opacity: 0;
                        pointer-events: none;
                    `;
          utils.freezeProperties(navItem[i].style, ["transform"]);
        }
        for (let i = 0; i < verticalRule.length; i++) {
          verticalRule[i].style.cssText = `
                        transform: translateX(${navWidth - 40}px);
                        opacity: 0;
                        pointer-events: none;
                    `;
          utils.freezeProperties(verticalRule[i].style, ["transform"]);
        }
        if (walletBadge) {
          walletBadge.style.cssText = `
                        transform: translateX(${navWidth - 40}px);
                        opacity: 0;
                        pointer-events: none;
                    `;
        }
      } else {
        if (hideButton) {
          hideButton.style.cssText = `transform: translateX(0px);`;
        }
        for (let i = 0; i < navItem.length; i++) {
          navItem[i].style.cssText = `
                        transform: translateX(0px);
                        opacity: 1;
                        pointer-events: auto;
                    `;
        }
        for (let i = 0; i < verticalRule.length; i++) {
          verticalRule[i].style.cssText = `
                        transform: translateX(0px);
                        opacity: 1;
                        pointer-events: auto;
                    `;
        }
        if (walletBadge) {
          walletBadge.style.cssText = `
                        transform: translateX(0px);
                        opacity: 1;
                        pointer-events: auto;
                    `;
        }
      }
      this.changeButtonIcon(isHidden);
    } catch (err) {
      error("Can't find top navigation bar", err);
    }
  };
  addHideButton = () => {
    observer.subscribeToElementCreation(".right-nav-menu > .main-navigation-menu-item", (element) => {
      if (document.querySelector(".hide-top-navbar"))
        return;
      try {
        let button = document.getElementsByClassName("hide-top-navbar");
        if (button.length > 1) {
          for (let i = 0; i < button.length; i++) {
            button[i].remove();
          }
        }
      } catch {
      }
      this.createHideButton();
      window.setTimeout(() => {
        this.hideShowTopNavBar();
      }, 2e3);
    });
  };
}
const hideTopNavbarButton = new HideTopNavbarButton();
class WallpaperAndAudio {
  videoAbortController = null;
  audioAbortController = null;
  // Add Wallpaper and Audio to client
  addWallpaperElement = () => {
    const video = document.createElement("video");
    video.id = "elaina-bg";
    document.body.prepend(video);
  };
  addImageWallpaperElement = () => {
    const imgWallpaper = document.createElement("img");
    imgWallpaper.id = "elaina-static-bg";
    document.body.prepend(imgWallpaper);
  };
  addAudioElement = () => {
    const audio = document.createElement("audio");
    audio.id = "bg-audio";
    document.body.prepend(audio);
  };
  setWallpaperElement = () => {
    if (ElainaData.get("wallpaper-index") > ElainaData.get("Wallpaper-list").length - 1) {
      ElainaData.set("wallpaper-index", 0);
    }
    if (this.videoAbortController) {
      this.videoAbortController.abort();
    }
    this.videoAbortController = new AbortController();
    const videoSignal = this.videoAbortController.signal;
    const video = document.getElementById("elaina-bg");
    video.autoplay = true;
    video.volume = ElainaData.get("wallpaper-volume");
    video.muted = ElainaData.get("mute-audio");
    video.currentTime = ElainaData.get("Wallpaper-currentTime");
    video.src = `${bgFolder$1}wallpapers/${ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]}`;
    video.playbackRate = ElainaData.get("Playback-speed") / 100;
    video.preload = "metadata";
    video.setAttribute("disablePictureInPicture", "");
    let savedTime = false;
    video.addEventListener("timeupdate", () => {
      if (!savedTime && parseInt(video.currentTime) % (ElainaData.get("WallpaperAudio-timeUpdate") / 1e3) == 0) {
        savedTime = true;
        ElainaData.set("Wallpaper-currentTime", parseInt(video.currentTime));
      } else
        savedTime = false;
    }, { signal: videoSignal });
    if (ElainaData.get("wallpaper-slideshow")) {
      video.loop = false;
      video.addEventListener("ended", () => {
        wallpaperController.nextWallpaper();
      }, { signal: videoSignal });
    } else
      video.loop = true;
  };
  setImageWallpaperElement = () => {
    const imgWallpaper = document.getElementById("elaina-static-bg");
    imgWallpaper.preload = "metadata";
    imgWallpaper.src = `${bgFolder$1}wallpapers/${ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]}`;
    wallpaperController.wallpaperSlider(ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]);
  };
  setAudioElement = () => {
    if (!ElainaData.get("Disable-Theme-Audio")) {
      if (ElainaData.get("audio-index") > ElainaData.get("Audio-list").length - 1) {
        ElainaData.set("audio-index", 0);
      }
      if (this.audioAbortController) {
        this.audioAbortController.abort();
      }
      this.audioAbortController = new AbortController();
      const audioSignal = this.audioAbortController.signal;
      const audio = document.getElementById("bg-audio");
      audio.autoplay = true;
      audio.src = `${bgFolder$1}audio/${ElainaData.get("Audio-list")[ElainaData.get("audio-index")]}`;
      audio.volume = ElainaData.get("audio-volume");
      audio.muted = ElainaData.get("mute-audio");
      audio.currentTime = ElainaData.get("Audio-currentTime");
      audio.preload = "metadata";
      let savedTime = false;
      audio.addEventListener("timeupdate", () => {
        if (!savedTime && parseInt(audio.currentTime) % (ElainaData.get("WallpaperAudio-timeUpdate") / 1e3) == 0) {
          savedTime = true;
          ElainaData.set("Audio-currentTime", parseInt(audio.currentTime));
        } else
          savedTime = false;
      }, { signal: audioSignal });
      audioController.toggleAudioLoop();
      let failedSongs = 0;
      audio.addEventListener("loadedmetadata", () => {
        failedSongs = 0;
      }, { signal: audioSignal });
      audio.addEventListener("error", () => {
        if (!audio.getAttribute("src") || ElainaData.get("Disable-Theme-Audio"))
          return;
        failedSongs++;
        const total = ElainaData.get("Audio-list").length;
        warn(`Can't load audio: ${audio.src} (${failedSongs}/${total})`);
        if (failedSongs < total) {
          audioController.nextSong();
        } else {
          audio.removeAttribute("src");
          audio.load();
          warn("No audio file could be loaded, audio disabled until a song is chosen");
        }
      }, { signal: audioSignal });
    }
  };
  loadWallpaperAndMusic() {
    const initializeUI = () => {
      if (document.querySelector(".rcp-fe-lol-home") || document.querySelector(".rcp-fe-lol-activity-center")) {
        log$1("Load wallpaper and audio");
        this.setWallpaperElement();
        this.setImageWallpaperElement();
        this.setAudioElement();
        utils.subscribe_endpoint("/lol-gameflow/v1/gameflow-phase", (message) => {
          const phase = JSON.parse(message["data"])[2]["data"];
          log$1(phase);
          if (phase === "GameStart" || phase === "InProgress") {
            if (ElainaData.get("turnoff-audio-ingame")) {
              const video = document.getElementById("elaina-bg");
              const audio = document.getElementById("bg-audio");
              video.pause();
              audio.pause();
            }
          } else {
            wallpaperController.elainaPlayPause();
            audioController.audioPlayPause();
          }
        });
        changeHomePageTabs.deleteNavbarTab();
        clearInterval(initializationInterval);
      }
    };
    const initializationInterval = setInterval(initializeUI, 2e3);
  }
  logDebuggingInfo = () => {
    const loopWallCss = ElainaData.get("audio-loop") ? "color: #00ff44" : "color: red";
    const muteCss = ElainaData.get("mute-audio") ? "color: #00ff44" : "color: red";
    const pauseWall = ElainaData.get("pause-wallpaper") % 2 === 0 ? "color: #00ff44" : "color: red";
    const pauseAudio = ElainaData.get("pause-audio") % 2 === 0 ? "color: #00ff44" : "color: red";
    const elainaBg = document.getElementById("elaina-bg");
    log$1(`%cNow playing %c${ElainaData.get("Wallpaper-list")[ElainaData.get("wallpaper-index")]} %cand %c${ElainaData.get("Audio-list")[ElainaData.get("audio-index")]}`, "color: #e4c2b3", "color: #0070ff", "color: #e4c2b3", "color: #0070ff");
    log$1(`%ccurrent wallpaper status: pause: %c${ElainaData.get("pause-wallpaper") % 2 === 0}%c, play/pause-time: %c${ElainaData.get("pause-wallpaper")}%c, mute: %c${ElainaData.get("mute-audio")}%c, loop: %c${elainaBg.loop}%c, volume: %c${ElainaData.get("wallpaper-volume") * 100}%`, "color: #e4c2b3", pauseWall, "color: #e4c2b3", "color: #0070ff", "color: #e4c2b3", muteCss, "color: #e4c2b3", "color: #00ff44", "color: #e4c2b3", "color: #0070ff");
    log$1(`%ccurrent audio status: pause: %c${ElainaData.get("pause-audio") % 2 === 0}%c, play/pause-time: %c${ElainaData.get("pause-audio")}%c, mute: %c${ElainaData.get("mute-audio")}%c, loop: %c${ElainaData.get("audio-loop")}%c, volume: %c${ElainaData.get("audio-volume") * 100}%`, "color: #e4c2b3", pauseAudio, "color: #e4c2b3", "color: #0070ff", "color: #e4c2b3", muteCss, "color: #e4c2b3", loopWallCss, "color: #e4c2b3", "color: #0070ff");
  };
}
const wallpaperAndAudio = new WallpaperAndAudio();
class AddHomePage {
  setActivityCenterMusicStatus = async (bool) => {
    let body = {
      "schemaVersion": 5,
      "data": {
        "clientAmbienceMusicEnabled": bool
      }
    };
    await fetch("/lol-settings/v1/local/lol-audio", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body)
    });
  };
  pageListenner = async (node) => {
    const pagename = node.getAttribute("data-screen-name");
    const isOtherPage = ![
      "rcp-fe-lol-home-main",
      "window-controls",
      "rcp-fe-lol-navigation-screen",
      "social",
      "rcp-fe-lol-activity-center-main"
    ].includes(pagename);
    if (!isOtherPage) {
      if (!addedBackgrounds) {
        addedBackgrounds = true;
        wallpaperAndAudio.loadWallpaperAndMusic();
        wallpaperAndAudio.logDebuggingInfo();
        observer.subscribeToElementCreation(".tft-sub-nav-container span", (element) => {
          changeHomePageTabs.deleteNavbarTab();
        });
      }
      if (!document.querySelector(".webm-bottom-buttons-container") && !document.querySelector(".webm-bottom-buttons-container-hovered")) {
        mainController.deleteController();
        mainController.createMainController();
        document.querySelector(".webm-bottom-buttons-container")?.setAttribute("class", "webm-bottom-buttons-container-hovered");
        window.setTimeout(() => {
          document.querySelector(".webm-bottom-buttons-container-hovered")?.setAttribute("class", "webm-bottom-buttons-container");
        }, 2e3);
        hideNavbarButton.hideShowNavBar();
        hideNavbarButton.changeHomePageStyle();
      }
      changeHomePageTabs.deleteNavbarTab();
    } else if (isOtherPage && document.querySelector(".webm-bottom-buttons-container") && pagename != "rcp-fe-lol-info-hub") {
      mainController.deleteController();
      this.setActivityCenterMusicStatus(true);
    }
    if (!isOtherPage || pagename === "rcp-fe-lol-postgame" || pagename === "rcp-fe-lol-info-hub") {
      this.setActivityCenterMusicStatus(false);
    }
  };
}
const addHomePage = new AddHomePage();
class HomePage {
  main = () => {
    log$1("Add wallpaper and audio");
    wallpaperAndAudio.addWallpaperElement();
    wallpaperAndAudio.addImageWallpaperElement();
    wallpaperAndAudio.addAudioElement();
    utils.mutationObserverAddCallback(addHomePage.pageListenner, ["screen-root"]);
    hideNavbarButton.addHideButton();
    if (ElainaData.get("enable-hide-top-navbar-friendlist-button")) {
      hideTopNavbarButton.addHideButton();
    }
  };
}
const del_webm_buttons = mainController.deleteController;
const create_webm_buttons = mainController.createMainController;
const applyHideAndShowTFTtab = changeHomePageTabs.applyHideAndShowTFTtab;
const setAudio = wallpaperAndAudio.setAudioElement;
const hideShowNavBar = hideNavbarButton.hideShowNavBar;
const changeHomePageStyle = hideNavbarButton.changeHomePageStyle;

const FILE_REGEX = {
  Wallpaper: /\.(png|jpg|jpeg|gif|bmp|webp|ico|mp4|webm|mkv|mov|avi|wmv|3gp|m4v)$/,
  Audio: /\.(mp3|flac|ogg|wav|aac)$/,
  Font: /\.(ttf|otf|woff|woff2)$/,
  Banner: /\.(png|jpg|jpeg|gif|bmp|webp|ico)$/
};
async function createFileListRow(type, dataKey, inputKey, regex) {
  const messageEl = () => document.querySelector("#add-background-manual-message");
  const labelId = `theme-settings-${type}-list`;
  const updateLabel = async () => {
    const label = document.querySelector(`#${labelId}`);
    if (label) {
      label.innerText = `${await getString(type)}: 
[${ElainaData.get(dataKey).join(", ")}]`;
    }
  };
  const showMessage = async (msgKey, color) => {
    const text = messageEl();
    if (text) {
      text.textContent = await getString(msgKey);
      text.style.color = color;
    }
  };
  return [
    UI.Label(await getString(type) + `: 
[${ElainaData.get(dataKey).join(", ")}]`, labelId),
    UI.Row(`manual-${type}`, [
      UI.Input(inputKey),
      UI.Button(await getString("add"), `add-${type}`, async () => {
        const currentList = ElainaData.get(dataKey);
        const newItem = ElainaData.get(inputKey);
        if (!regex.test(newItem)) {
          await showMessage(`invalid-${type}-format`, "red");
        } else if (currentList.includes(newItem)) {
          await showMessage(`${type}-already-added`, "red");
        } else {
          currentList.push(newItem);
          ElainaData.set(dataKey, currentList);
          await showMessage(`${type}-added`, "green");
        }
        await updateLabel();
      }),
      UI.Button(await getString("delete"), `delete-${type}`, async () => {
        const currentList = ElainaData.get(dataKey);
        const deleteItem = ElainaData.get(inputKey);
        const index = currentList.indexOf(deleteItem);
        if (index !== -1) {
          currentList.splice(index, 1);
          ElainaData.set(dataKey, currentList);
          await showMessage(`${type}-deleted`, "green");
        } else {
          await showMessage(`${type}-not-exist`, "red");
        }
        await updateLabel();
      })
    ])
  ];
}
async function themeSettings(panel) {
  const loading = UI.Row("loading", [
    UI.Loading(await getString("settings-loading"))
  ]);
  panel.appendChild(loading);
  try {
    panel.prepend(
      UI.Row("", [
        UI.Row("Info", [
          UI.Row("Info-div", [
            UI.Link(
              "ElainaV4",
              "https://github.com/Elaina69/Elaina-V4",
              () => {
              },
              "theme-link"
            ),
            UI.Label(
              `*${await getString("note")}: ${await getString("note-1")}`,
              ""
            )
          ]),
          UI.Image(true, "logo.png", "theme-settings-logo")
        ]),
        UI.CheckBox(
          `${await getString("AllowTrackingData")}`,
          "trackData",
          "trackDatabox",
          () => {
            restartAfterChange("trackData", "AllowTrackingData");
          },
          true,
          "AllowTrackingData"
        ),
        document.createElement("br"),
        UI.Label(await getString("update-list-manually"), ""),
        UI.RowHideable("add-background-manually-row", [
          UI.Label(" ", "add-background-manual-message"),
          ...await createFileListRow("wallpaper", "Wallpaper-list", "manual-wallpaper-name", FILE_REGEX.Wallpaper),
          ...await createFileListRow("audio", "Audio-list", "manual-audio-name", FILE_REGEX.Audio),
          ...await createFileListRow("banner", "Banner-list", "manual-banner-name", FILE_REGEX.Banner),
          ...await createFileListRow("font", "Font-list", "manual-font-name", FILE_REGEX.Font)
        ]),
        UI.Label(await getString("wallpaper/audio-settings"), ""),
        UI.RowHideable("background-settings", [
          document.createElement("br"),
          UI.Button(await getString("open-background-folder"), "open-background-folder", () => {
            window.openPluginsFolder(`${ElainaData.get("Plugin-folder-name")}/assets/backgrounds`);
          }),
          UI.Label(await getString("WallpaperAudio-timeUpdate"), ""),
          UI.Input("WallpaperAudio-timeUpdate"),
          document.createElement("br"),
          UI.Slider(
            await getString("wallpaper-volume"),
            ElainaData.get("wallpaper-volume"),
            "elaina-bg",
            "wallpaper-volume"
          ),
          UI.Row("changePlaybackRow", [
            UI.Label(await getString("Wallpaper-Speed"), ""),
            UI.SpeedInput("Playback-speed"),
            UI.Label("%", "playback-percent")
          ]),
          UI.Label("", "speed-check"),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("wallpaper-slideshow")}`,
            "wallpaperSlide",
            "wallpaperSlidebox",
            () => {
              restartAfterChange("wallpaperSlide", "wallpaper-slideshow");
            },
            true,
            "wallpaper-slideshow"
          ),
          UI.Row("slideTimeRow", [
            UI.Label(await getString("change-slide-delay"), ""),
            UI.Input("wallpaper-change-slide-time")
          ]),
          UI.Slider(
            await getString("music-volume"),
            ElainaData.get("audio-volume"),
            "bg-audio",
            "audio-volume"
          ),
          UI.CheckBox(
            `${await getString("turnoff-audio-ingame")}`,
            "offaudio",
            "offaudiobox",
            () => {
            },
            true,
            "turnoff-audio-ingame"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Disable-Theme-Audio")}`,
            "disablethemeaudio",
            "disablethemeaudiobox",
            () => {
              let audioController = document.querySelector(".webm-bottom-buttons-container");
              let audio = document.getElementById("bg-audio");
              if (!ElainaData.get("Disable-Theme-Audio")) {
                setAudio();
                audioController.style.display = "flex";
              } else {
                audio.src = "";
                audioController.style.display = "none";
              }
            },
            true,
            "Disable-Theme-Audio"
          )
        ]),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("prevent-manual-update")}`,
          "prvtup",
          "prvtupbox",
          () => {
          },
          true,
          "prevent-manual-update"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("holiday-message")}`,
          "holiday",
          "holidaybox",
          () => {
            restartAfterChange("holiday", "holiday-message");
          },
          true,
          "holiday-message"
        ),
        document.createElement("br"),
        document.createElement("br"),
        UI.CheckBox(
          await getString("sync-user-icons"),
          "syncusericons",
          "syncusericonsbox",
          () => {
            restartAfterChange("syncusericons", "sync-user-icons");
          },
          true,
          "sync-user-icons"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-homepage-navbar")}`,
          "homenav",
          "homenavbox",
          () => {
            hideShowNavBar();
            changeHomePageStyle();
          },
          true,
          "hide-homepage-navbar"
        ),
        document.createElement("br"),
        // UI.CheckBox(
        //     `${await getString("custom-navbar-css")}`,'cusnavcss','cusnavcssbox', ()=>{
        //         restartAfterChange("cusnavcss","custom-navbar-css")
        //     },true, "custom-navbar-css"
        // ),
        // document.createElement('br'),
        UI.CheckBox(
          `${await getString("old-prev/next-button")}`,
          "oldpnb",
          "oldpnbbox",
          () => {
            del_webm_buttons();
            create_webm_buttons();
          },
          true,
          "old-prev/next-button"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("enable-hide-top-navbar-friendlist-button")}`,
          "hidetopnavfriend",
          "hidetopnavfriendbox",
          () => {
            restartAfterChange("hidetopnavfriend", "enable-hide-top-navbar-friendlist-button");
          },
          true,
          "enable-hide-top-navbar-friendlist-button"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("sidebar-transparent")}`,
          "sbt",
          "sbtbox",
          () => {
            restartAfterChange("sbt", "sidebar-transparent");
          },
          true,
          "sidebar-transparent"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("lobby-transparent-filter")}`,
          "ltf",
          "ltfbox",
          () => {
            restartAfterChange("ltf", "lobby-transparent-filter");
          },
          true,
          "lobby-transparent-filter"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("settings-dialogs-transparent")}`,
          "stdiat",
          "stdiatbox",
          () => {
            restartAfterChange("stdiat", "settings-dialogs-transparent");
          },
          true,
          "settings-dialogs-transparent"
        ),
        document.createElement("br"),
        UI.CheckBox(
          await getString("hide-profile-background"),
          "hideprfbg",
          "hideprfbgbox",
          () => {
            restartAfterChange("hideprfbg", "hide-profile-background");
          },
          true,
          "hide-profile-background"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-champions-splash-art")}`,
          "hidechampart",
          "hidechampartbox",
          () => {
            restartAfterChange("hidechampart", "hide-champions-splash-art");
          },
          true,
          "hide-champions-splash-art"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-vertical-lines")}`,
          "hidevl",
          "hidevlbox",
          () => {
            restartAfterChange("hidevl", "hide-vertical-lines");
          },
          true,
          "hide-vertical-lines"
        ),
        document.createElement("br"),
        UI.Row("Custom-Curency", [
          UI.Row("custom-rp", [
            UI.CheckBox(
              `${await getString("custom-rp")}`,
              "cusrp",
              "cusrpbox",
              () => {
                restartAfterChange("cusrp", "Custom_RP");
              },
              true,
              "Custom_RP"
            ),
            document.createElement("br"),
            UI.Input("RP-data")
          ]),
          UI.Row("custom-be", [
            UI.CheckBox(
              `${await getString("custom-be")}`,
              "cusbe",
              "cusbebox",
              () => {
                restartAfterChange("cusbe", "Custom_BE");
              },
              true,
              "Custom_BE"
            ),
            document.createElement("br"),
            UI.Input("BE")
          ])
        ]),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("custom-rank-name")}`,
          "cusrankname",
          "cusranknamebox",
          () => {
            restartAfterChange("cusrankname", "Custom-Rank-Name");
          },
          true,
          "Custom-Rank-Name"
        ),
        document.createElement("br"),
        UI.Input("Rank-line1"),
        UI.Input("Rank-line2"),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("custom-font")}`,
          "cusfont",
          "cusfontbox",
          () => {
            if (!ElainaData.get("Custom-Font")) {
              document.querySelector("#Custom-font")?.remove();
            } else {
              utils.addFont(ElainaData.get("Font-folder") + ElainaData.get("CurrentFont"), "Custom-font", "Custom");
            }
          },
          true,
          "Custom-Font"
        ),
        document.createElement("br"),
        UI.DropdownCustomFont(),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("change-nickname-color")}`,
          "nicknamecolor",
          "nicknamecolorbox",
          () => {
            if (!ElainaData.get("change-nickname-color")) {
              document.getElementById("nickname-color-css")?.remove();
            } else {
              utils.addStyleWithID(
                "nickname-color-css",
                /*css*/
                `
                                span.player-name__force-locale-text-direction, #nickname-color-preview {
                                    color: ${ElainaData.get("nickname-color-with-opacity")};
                                }
                            `
              );
            }
          },
          true,
          "change-nickname-color"
        ),
        UI.RowHideable("change-nickname-color-row", [
          document.createElement("br"),
          UI.Row("nickname-color-with-text", [
            UI.colorPicker("nickname-color", "nickname-color", () => {
              let input = document.getElementById("nickname-color");
              ElainaData.set("nickname-color", input.value);
              ElainaData.set("nickname-color-with-opacity", input.value + ElainaData.get("nickname-opacity"));
              let color = document.getElementById("nickname-color-text");
              color.innerHTML = ElainaData.get("nickname-color-with-opacity");
              if (ElainaData.get("change-nickname-color")) {
                document.getElementById("nickname-color-css")?.remove();
                utils.addStyleWithID(
                  "nickname-color-css",
                  /*css*/
                  `
                                    span.player-name__force-locale-text-direction, #nickname-color-preview {
                                        color: ${ElainaData.get("nickname-color-with-opacity")};
                                    }
                                `
                );
              }
            }),
            UI.Label(ElainaData.get("nickname-color-with-opacity"), "nickname-color-text"),
            UI.Label(`${await getString("preview")}: `, "nickname-color-preview-label"),
            UI.Label(
              // @ts-ignore
              document.querySelector(".rcp-fe-lol-social .player-name__force-locale-text-direction")?.textContent,
              "nickname-color-preview"
            )
          ]),
          UI.opacitySlider("change-nickname-opacity", await getString("opacity"), "nickname-opacity", async () => {
            let origin = document.getElementById("change-nickname-opacity");
            let title = document.getElementById("change-nickname-opacity-title");
            ElainaData.set("nickname-opacity", Math.round(origin.value / 100 * 255).toString(16).padStart(2, "0"));
            ElainaData.set("nickname-color-with-opacity", ElainaData.get("nickname-color") + ElainaData.get("nickname-opacity"));
            title.innerHTML = `${await getString("opacity")}: ${origin.value}%`;
            let color = document.getElementById("nickname-color-text");
            color.innerHTML = ElainaData.get("nickname-color-with-opacity");
            if (ElainaData.get("change-nickname-color")) {
              document.getElementById("nickname-color-css")?.remove();
              utils.addStyleWithID(
                "nickname-color-css",
                /*css*/
                `
                                span.player-name__force-locale-text-direction, #nickname-color-preview {
                                    color: ${ElainaData.get("nickname-color-with-opacity")};
                                }
                            `
              );
            }
          })
        ]),
        UI.CheckBox(
          `${await getString("animate-loading")}`,
          "aniload",
          "aniloadbox",
          () => {
          },
          true,
          "animate-loading"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("custom-icon")}`,
          "cusicon",
          "cusiconbox",
          () => {
            restartAfterChange("cusicon", "Custom-Icon");
          },
          true,
          "Custom-Icon"
        ),
        UI.RowHideable("Custom-icon-list", [
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Loading-Icon")}`,
            "cusloadicon",
            "cusloadiconbox",
            () => {
              restartAfterChange("cusloadicon", "Custom-Loading-Icon");
            },
            true,
            "Custom-Loading-Icon"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("custom-avatar")}`,
            "cusav",
            "cusavbox",
            () => {
              restartAfterChange("cusav", "Custom-Avatar");
            },
            true,
            "Custom-Avatar"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Border")}`,
            "cusbor",
            "cusborbox",
            () => {
              restartAfterChange("cusbor", "Custom-Border");
            },
            true,
            "Custom-Border"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Regalia-Banner")}`,
            "cusregabnr",
            "cusregabnrbox",
            () => {
              restartAfterChange("cusregabnr", "Custom-Regalia-Banner");
            },
            true,
            "Custom-Regalia-Banner"
          ),
          document.createElement("br"),
          UI.Row("Custom-banner-row", [
            UI.DropdownCustomBanner()
          ]),
          UI.CheckBox(
            `${await getString("Custom-Hover-card-backdrop")}`,
            "cushvbdrop",
            "cushvbdropbox",
            () => {
              restartAfterChange("cushvbdrop", "Custom-Hover-card-backdrop");
            },
            true,
            "Custom-Hover-card-backdrop"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-RP-Icon")}`,
            "cusrpi",
            "cusrpibox",
            () => {
              restartAfterChange("cusrpi", "Custom-RP-Icon");
            },
            true,
            "Custom-RP-Icon"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-BE-Icon")}`,
            "cusbei",
            "cusbeibox",
            () => {
              restartAfterChange("cusbei", "Custom-BE-Icon");
            },
            true,
            "Custom-BE-Icon"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Rank-Icon")}`,
            "cusranki",
            "cusrankibox",
            () => {
              restartAfterChange("cusranki", "Custom-Rank-Icon");
            },
            true,
            "Custom-Rank-Icon"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Emblem")}`,
            "cusemi",
            "cusemibox",
            () => {
              restartAfterChange("cusemi", "Custom-Emblem");
            },
            true,
            "Custom-Emblem"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Clash-banner")}`,
            "cusclassb",
            "cusclassbbox",
            () => {
              restartAfterChange("cusclassb", "Custom-Clash-banner");
            },
            true,
            "Custom-Clash-banner"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Trophy")}`,
            "custrophy",
            "custrophybox",
            () => {
              restartAfterChange("custrophy", "Custom-Trophy");
            },
            true,
            "Custom-Trophy"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Gamemode-Icon")}`,
            "cusgameicon",
            "cusgameiconbox",
            () => {
              restartAfterChange("cusgameicon", "Custom-Gamemode-Icon");
            },
            true,
            "Custom-Gamemode-Icon"
          ),
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-Ticker")}`,
            "custick",
            "custickbox",
            () => {
              restartAfterChange("custick", "Custom-Ticker");
            },
            true,
            "Custom-Ticker"
          ),
          document.createElement("br")
        ]),
        UI.CheckBox(
          `${await getString("custom-runes-bg")}`,
          "rsbg",
          "rsbgbox",
          () => {
            restartAfterChange("rsbg", "Runes-BG");
          },
          true,
          "Runes-BG"
        ),
        document.createElement("br"),
        UI.CheckBox(
          await getString("custom-champs-image"),
          "cuschampimg",
          "cuschampimgbox",
          () => {
            restartAfterChange("cuschampimg", "custom-champs-image");
          },
          true,
          "custom-champs-image"
        ),
        document.createElement("br"),
        // UI.CheckBox(
        //     `${await getString("custom-cursor")}`,'cuscursor','cuscursorbox',
        //     ()=>{},true, "Custom-Cursor"
        // ),
        // UI.Label(
        //     `*${await getString("note")}: ${await getString("note-2")}`
        // ),
        // document.createElement('br'),
        UI.CheckBox(
          `${await getString("hide-theme-usage-time")}`,
          "hideusetime",
          "hideusetimebox",
          () => {
          },
          true,
          "hide-theme-usage-time"
        ),
        document.createElement("br"),
        // UI.CheckBox(
        //     `${await getString("hide-overview")}`,'hideovertab','hideovertabbox',
        //     ()=>{
        //         applyHideAndShowtab(true)
        //     },true,"hide-overview"
        // ),
        // document.createElement('br'),
        // UI.CheckBox(
        //     `${await getString("hide-merch")}`,'hidemerchtab','hidemerchtabbox',
        //     ()=>{
        //         applyHideAndShowtab(true)
        //     },true,"hide-merch"
        // ),
        // document.createElement('br'),
        // UI.CheckBox(
        //     `${await getString("hide-patch-note")}`,'hidepn','hidepnbox',
        //     ()=>{
        //         applyHideAndShowtab(true)
        //     },true,"hide-patch-note"
        // ),
        // document.createElement('br'),
        // UI.CheckBox(
        //     `${await getString("hide-esport")}`,'hideesptab','hideesptabbox',
        //     ()=>{
        //         applyHideAndShowtab()
        //     },true, "hide-esport"
        // ),
        // document.createElement('br'),
        UI.CheckBox(
          `${await getString("hide-tft-match-history")}`,
          "hidetftmhtab",
          "hidetftmhtabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-match-history"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-tft-news")}`,
          "hidetftntab",
          "hidetftntabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-news"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-tft-rotational-shop")}`,
          "hidetftrstab",
          "hidetftrstabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-rotational-shop"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-tft-troves")}`,
          "hidetfttrovestab",
          "hidetfttrovestabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-troves"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-tft-battle-pass")}`,
          "hidetftbattletab",
          "hidetftbattletabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-battle-pass"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("hide-tft-home")}`,
          "hidetfthometab",
          "hidetfthometabbox",
          () => {
            applyHideAndShowTFTtab();
          },
          true,
          "hide-tft-home"
        ),
        document.createElement("br"),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("NSFW-Content")}`,
          "nsfw",
          "nsfwbox",
          () => {
          },
          true,
          "NSFW-Content"
        ),
        document.createElement("br"),
        document.createElement("br")
        // UI.CheckBox(
        //     `${await getString("Change-CDN-version")}`,'cdnver','cdnverbox', ()=>{
        //         restartAfterChange('cdnver', "Change-CDN-version")
        //     },DataStore.get("Dev-button"),"Change-CDN-version"
        // ),
        // document.createElement('br'),
        // UI.DropdownCDNversion(),
        // document.createElement('br'),
      ])
    );
    let hideButtons = document.querySelectorAll("#elaina-theme-settings-row-hide-button");
    hideButtons.forEach((button) => {
      button.click();
    });
  } catch (err) {
    error("Error loading theme settings:", err);
  } finally {
    loading.remove();
  }
}

const rankList = async () => {
  return {
    "Ranked Queue ID": [
      {
        "id": 0,
        "name": `${await getString("Ranked Solo 5vs5")}`,
        "Option": "RANKED_SOLO_5x5"
      },
      {
        "id": 1,
        "name": `${await getString("Ranked Flex Summoner's Rift")}`,
        "Option": "RANKED_FLEX_SR"
      },
      {
        "id": 2,
        "name": `${await getString("Ranked Flex TT")}`,
        "Option": "RANKED_FLEX_TT"
      },
      {
        "id": 3,
        "name": `${await getString("Ranked TFT")}`,
        "Option": "RANKED_TFT"
      },
      {
        "id": 4,
        "name": `${await getString("Ranked TFT TURBO")}`,
        "Option": "RANKED_TFT_TURBO"
      },
      {
        "id": 5,
        "name": `${await getString("Ranked TFT DOUBLE UP")}`,
        "Option": "RANKED_TFT_DOUBLE_UP"
      },
      {
        "id": 6,
        "name": `${await getString("Ranked TFT PAIRS")}`,
        "Option": "RANKED_TFT_PAIRS"
      },
      {
        "id": 7,
        "name": `${await getString("Arena")}`,
        "Option": "CHERRY"
      }
    ],
    "Ranked Tier ID": [
      {
        "id": 0,
        "name": `${await getString("Iron")}`,
        "Option": "IRON"
      },
      {
        "id": 1,
        "name": `${await getString("Bronze")}`,
        "Option": "BRONZE"
      },
      {
        "id": 2,
        "name": `${await getString("Silver")}`,
        "Option": "SILVER"
      },
      {
        "id": 3,
        "name": `${await getString("Gold")}`,
        "Option": "GOLD"
      },
      {
        "id": 4,
        "name": `${await getString("Platinum")}`,
        "Option": "PLATINUM"
      },
      {
        "id": 5,
        "name": `${await getString("Diamond")}`,
        "Option": "DIAMOND"
      },
      {
        "id": 6,
        "name": `${await getString("Emerald")}`,
        "Option": "EMERALD"
      },
      {
        "id": 7,
        "name": `${await getString("Master")}`,
        "Option": "MASTER"
      },
      {
        "id": 8,
        "name": `${await getString("Grand-Master")}`,
        "Option": "GRANDMASTER"
      },
      {
        "id": 9,
        "name": `${await getString("Challenger")}`,
        "Option": "CHALLENGER"
      }
    ],
    "Ranked Division ID": [
      {
        "id": 0,
        "name": "I"
      },
      {
        "id": 1,
        "name": "II"
      },
      {
        "id": 2,
        "name": "III"
      },
      {
        "id": 3,
        "name": "IV"
      }
    ]
  };
};

async function pluginsSettings(panel) {
  const loading = UI.Row("loading", [
    UI.Loading(await getString("settings-loading"))
  ]);
  panel.appendChild(loading);
  try {
    const rank = await rankList();
    panel.prepend(
      UI.Row("", [
        UI.Row("Info", [
          UI.Row("Info-div", [
            UI.Link(
              "ElainaV4",
              "https://github.com/Elaina69/Elaina-V4",
              () => {
              },
              "theme-link"
            ),
            UI.Label(
              `*${await getString("note")}: ${await getString("note-1")}`,
              ""
            )
          ]),
          UI.Image(true, "logo.png", "plugins-settings-logo")
        ]),
        UI.Label(
          `${await getString("plugins-settings")}`,
          ""
        ),
        UI.CheckBox(
          `${await getString("old-ll-settings")}`,
          "oldll",
          "oldllbox",
          () => {
            restartAfterChange("oldll", "Old-League-Loader-Settings");
          },
          true,
          "Old-League-Loader-Settings"
        ),
        document.createElement("br"),
        UI.Row("loothelp", [
          UI.CheckBox(
            `${await getString("loot-helper")}`,
            "lh",
            "lhbox",
            () => {
              restartAfterChange("lh", "loot-helper");
            },
            true,
            "loot-helper"
          )
        ]),
        UI.CheckBox(
          `${await getString("auto_accept_button")}`,
          "autoacceptbutton",
          "autoacceptbuttonbox",
          () => {
            if (!ElainaData.get("auto_accept_button")) {
              document.getElementById("autoAcceptQueueButton")?.remove();
            }
          },
          true,
          "auto_accept_button"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("dodge-button")}`,
          "dodgebutton",
          "dodgebuttonbox",
          () => {
            restartAfterChange("dodgebutton", "dodge-button");
          },
          true,
          "dodge-button"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("Enable-Invite-Fr")}`,
          "invfr",
          "invfrbox",
          () => {
          },
          true,
          "Enable-Invite-Fr"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("aram-only")}`,
          "Aram only",
          "Aram only checkbox",
          () => {
            restartAfterChange("Aram only", "aram-only");
          },
          true,
          "aram-only"
        ),
        document.createElement("br"),
        // UI.Row("j1_4",[
        //     UI.CheckBox(
        //         `${await getString("1/4-joke")}`,'_1_4','_1_4box',
        //         ()=>{},ElainaData.get("Dev-button"), "April fool` joke"
        //     )
        // ]),
        // UI.Row("pandoru",[
        //     UI.CheckBox(
        //         `${await getString("Santa")}`,'MC','MCbox',
        //         ()=>{},true,"Merry-Christmas"
        //     )
        // ]),
        // UI.Row("buyallchamp",[
        //     UI.CheckBox(
        //         `${await getString("buy-all-champs")}`,'byc','bycbox',
        //         ()=>{},true, "buy-all-champs"
        //     ),
        //     document.createElement('br'),
        //     UI.Dropdown(ChampsP, "ChampsPrice", `${await getString("prices")}`, "description", "Cost"),
        //     document.createElement('br')
        // ]),
        UI.CheckBox(
          `${await getString("auto-find-queue")}`,
          "autoq",
          "autoqbox",
          () => {
            restartAfterChange("autoq", "Auto-Find-Queue");
          },
          true,
          "Auto-Find-Queue"
        ),
        UI.Row("Q-Delay", [
          UI.Row("Create-Delay", [
            UI.Label(`${await getString("Create-Delay")}`, "Create-Delay-Text"),
            UI.Input("Create-Delay")
          ]),
          UI.Row("Find-Delay", [
            UI.Label(`${await getString("Find-Delay")}`, "Find-Delay-Text"),
            UI.Input("Find-Delay")
          ])
        ]),
        UI.Dropdown(ElainaData.get("queueList"), "Gamemode", `${await getString("Gamemode")}`, "description", "queueId"),
        document.createElement("br"),
        document.createElement("br"),
        UI.CheckBox(
          await getString("invisible_banner"),
          "invbanner",
          "invbannerbox",
          () => {
            restartAfterChange("invbanner", "invisible_banner");
          },
          true,
          "invisible_banner"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("Custom-profile-hover")}`,
          "cusprf",
          "cusprfbox",
          () => {
            restartAfterChange("cusprf", "Custom-profile-hover");
          },
          true,
          "Custom-profile-hover"
        ),
        UI.RowHideable("customprf", [
          document.createElement("br"),
          UI.CheckBox(
            `${await getString("Custom-mastery-score")}`,
            "cusmastery",
            "cusmasterybox",
            () => {
              restartAfterChange("cusmastery", "Custom-mastery-score");
            },
            true,
            "Custom-mastery-score"
          ),
          document.createElement("br"),
          UI.Input("Mastery-Score"),
          document.createElement("br"),
          UI.Row("customrank_checkbox", [
            UI.CheckBox(
              `${await getString("custom-rank-hover")}`,
              "cusrankhover",
              "cusrankhoverbox",
              () => {
                restartAfterChange("cusrankhover", "Custom-rank");
              },
              true,
              "Custom-rank"
            ),
            document.createElement("br"),
            UI.Button(await getString("refresh"), "refresh_option", async () => {
              window.customRank();
            })
          ]),
          UI.Row("customrank_detail", [
            UI.Dropdown(rank, "Ranked Queue ID", `${await getString("Ranked Queue")}`, "name", "id"),
            document.createElement("br"),
            UI.Dropdown(rank, "Ranked Tier ID", `${await getString("Ranked Tier")}`, "name", "id"),
            document.createElement("br"),
            UI.Dropdown(rank, "Ranked Division ID", `${await getString("Ranked Division")}`, "name", "id")
          ]),
          UI.CheckBox(
            `${await getString("Custom-challenge-crystal")}`,
            "cuschalcry",
            "cuschalcrybox",
            () => {
              restartAfterChange("cuschalcry", "Custom-challenge-crystal");
            },
            true,
            "Custom-challenge-crystal"
          ),
          document.createElement("br"),
          UI.Row("customchallengecrystal", [
            UI.Dropdown(rank, "Ranked Tier ID", `${await getString("challenge-rank")}`, "name", "id"),
            UI.Label(`${await getString("challenge-point")}`, "challenge-point-Text"),
            UI.Input("Challenge-Points")
          ]),
          UI.CheckBox(
            `${await getString("custom-status")}`,
            "cussta",
            "cusstabox",
            () => {
              if (ElainaData.get("Custom-Status")) {
                if (window.confirm("This may cause some issues with the client's chat, are you sure you want to enable this plugins?")) {
                  restartAfterChange("cussta", "Custom-Status");
                } else {
                  let box = document.getElementById("cusstabox");
                  box.checked = false;
                  ElainaData.set("Custom-Status", false);
                }
              } else {
                restartAfterChange("cussta", "Custom-Status");
              }
            },
            true,
            "Custom-Status"
          ),
          document.createElement("br"),
          UI.Row("customstatus", [
            UI.CheckBox(
              `${await getString("Custom-Status-Local")}`,
              "cussta-local",
              "cussta-localbox",
              () => {
                restartAfterChange("cussta-local", "Custom-Status-Local");
              },
              true,
              "Custom-Status-Local"
            ),
            UI.Label(`${await getString("status-delay")}`, ""),
            UI.Input("status-delay")
          ])
        ]),
        UI.Row("namespoof", [
          UI.CheckBox(
            `${await getString("name-spoofer")}`,
            "namespf",
            "namespfbox",
            () => {
              restartAfterChange("namespf", "Name-Spoofer");
            },
            true,
            "Name-Spoofer"
          ),
          document.createElement("br"),
          UI.Input("Spoof-name")
        ]),
        UI.CheckBox(
          `${await getString("Debug-mode")}`,
          "debug",
          "debugbox",
          () => {
            restartAfterChange("debug", "Debug-mode");
          },
          ElainaData.get("Dev-button"),
          "Debug-mode"
        ),
        document.createElement("br"),
        UI.CheckBox(
          `${await getString("Developer-Mode")}`,
          "devbutton",
          "devbuttonbox",
          () => {
            restartAfterChange("devbutton", "Dev-mode");
            if (!ElainaData.get("Dev-mode")) ; else {
              window.alert("You just turned on developer mode \nIf you are not a developer, please turn it off right now \nOtherwise the whole theme will not work properly");
            }
          },
          ElainaData.get("Dev-button"),
          "Dev-mode"
        ),
        document.createElement("br")
      ])
    );
    let hideButtons = document.querySelectorAll("#elaina-theme-settings-row-hide-button");
    hideButtons.forEach((button) => {
      button.click();
    });
  } catch (err) {
    error("Error loading theme settings:", err);
  } finally {
    loading.remove();
  }
}

const getSystemInfo = async () => {
  let systemInfo;
  if (ElainaData.get("Dev-mode")) {
    systemInfo = await (await fetch("/performance/v1/system-info")).json();
    ElainaData.set("System-Info", systemInfo);
  }
};
async function CheckBackupFile() {
  const restoreButton = document.querySelector(".restore-data-button");
  const deleteButton = document.querySelector(".delete-data-button");
  const checkText = document.getElementById("datastore-cloud-checking");
  const backupInfo = document.getElementById("backupInfo");
  const lastbackup = document.querySelector("#backupSystemInfo > #systemInfo-LastBackup");
  const os = document.querySelector("#backupSystemInfo > #systemInfo-Os");
  const cpu = document.querySelector("#backupSystemInfo > #systemInfo-Cpu");
  const core = document.querySelector("#backupSystemInfo > #systemInfo-Core");
  const mem = document.querySelector("#backupSystemInfo > #systemInfo-Mem");
  const gpu = document.querySelector("#backupSystemInfo > #systemInfo-Gpu");
  const vram = document.querySelector("#backupSystemInfo > #systemInfo-Vram");
  try {
    checkText.textContent = `${await getString("Loading")}...`;
    checkText.style.color = "#a09b8c";
    let checkFile = await window.elainathemeApi.readBackup(ElainaData.get("ElainaTheme-Token"), ElainaData.get("Summoner-ID"));
    if (checkFile.data != null && Object.keys(checkFile.data).length > 0 && checkFile.success) {
      log$1("You have backup file on cloud, ready to restore it.");
      restoreButton.style.visibility = "visible";
      deleteButton.style.visibility = "visible";
      checkText.style.color = "green";
      checkText.textContent = `${await getString("Check-Backup.success")}`;
      backupInfo.style.visibility = "visible";
      let backupData = JSON.parse(checkFile.data);
      lastbackup.textContent = `${await getString("last-backup")}: ${backupData["last-backup-time"]}`;
      if (ElainaData.get("Dev-mode")) {
        try {
          os.textContent = `${await getString("OS")}: ${backupData["System-Info"]["OSVersion"]}`;
          cpu.textContent = `${await getString("CPU")}: ${backupData["System-Info"]["CPUName"]}`;
          core.textContent = `${await getString("Core")}: ${backupData["System-Info"]["CoreCount"]}`;
          mem.textContent = `${await getString("RAM")}: ${Math.round(backupData["System-Info"]["PhysicalMemory"] / 1024 ** 3)} GB`;
          gpu.textContent = `${await getString("GPU")}: ${backupData["System-Info"]["GPUName"]}`;
          vram.textContent = `${await getString("Vram")}: ${Math.round(backupData["System-Info"]["GPUMemory"] / 1024 ** 3)} GB`;
        } catch (err) {
          warn("Error while getting system data:", err);
        }
      }
    } else {
      log$1("You don't have backup file on cloud yet.");
      restoreButton.style.visibility = "hidden";
      deleteButton.style.visibility = "hidden";
      checkText.style.color = "yellow";
      checkText.textContent = `${await getString("Check-Backup.error")}`;
      backupInfo.style.visibility = "hidden";
    }
  } catch (err) {
    log$1("Cloud server is sleep, try backup/restore later. Detail:", err);
    restoreButton.style.visibility = "hidden";
    deleteButton.style.visibility = "hidden";
    checkText.style.color = "red";
    checkText.textContent = `${await getString("Check-Backup.serverError")}`;
    backupInfo.style.visibility = "hidden";
  }
}
async function backuprestoretab(panel) {
  const loading = UI.Row("loading", [
    UI.Loading(await getString("settings-loading"))
  ]);
  panel.appendChild(loading);
  let summonerID = await utils.getSummonerID();
  await getSystemInfo();
  try {
    panel.prepend(
      UI.Row("", [
        UI.Label(await getString("Manual-Backup-Restore"), ""),
        document.createElement("br"),
        UI.Row("manualRestoreBackupSystemInfo", [
          UI.Row("manualRestoreBackup", [
            UI.Button(await getString("Backup-Data"), "ManualBackup", async () => {
              let datastore_list = (await import(`//plugins/${window.getThemeName()}/config/datastoreDefault.js`)).default;
              ElainaData.set("last-backup-time", /* @__PURE__ */ new Date());
              let sumID = await utils.getSummonerID();
              let keys = Object.keys(datastore_list);
              let mirage = datastore_list;
              keys.forEach((key) => {
                mirage[key] = ElainaData.get(key);
              });
              let blob = new Blob([JSON.stringify(mirage)], { type: "application/json" });
              let a = document.getElementById("downloadBackup");
              a.href = URL.createObjectURL(blob);
              a.download = `ElainaTheme-${sumID}.json`;
              a.click();
              a.href = "";
            }),
            document.createElement("br"),
            UI.Row("RestoreRow", [
              UI.Button(await getString("Restore-Data"), "ManualRestore", () => {
                document.getElementById("manualRestoreInput")?.click();
              }),
              UI.Label("", "restoreFileInfo")
            ]),
            UI.fileInput("manualRestoreInput", ".json", async (event) => {
              const file = event.target.files[0];
              let text = document.getElementById("restoreFileInfo");
              if (file && file.type === "application/json") {
                const reader = new FileReader();
                reader.onload = async (e) => {
                  text.textContent = await getString("Manual-restore-inProgress");
                  text.style.color = "#e4c2b3";
                  try {
                    const json = JSON.parse(e.target.result);
                    let restoreData = new Promise((resolve, reject) => {
                      setTimeout(async () => {
                        try {
                          await setDefaultData(json, true);
                          resolve();
                          window.setTimeout(() => window.restartClient(), 2e3);
                        } catch {
                          reject();
                          log$1(`Datastore file not found, avoid restoring`);
                        }
                      }, 5e3);
                    });
                    window.Toast.promise(restoreData, {
                      loading: "Restoring Datastore...",
                      success: "Restore complete!",
                      error: "Error while restoring data, check console for more info!"
                    });
                  } catch {
                    text.textContent = await getString("Invalid-JSON");
                    text.style.color = "red";
                  }
                };
                reader.readAsText(file);
              } else {
                text.textContent = await getString("JSON-file-only");
                text.style.color = "red";
              }
            }),
            UI.Link("", ``, () => {
            }, "downloadBackup")
          ]),
          UI.Row("currentSystemInfo", [
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("OS")}: ${ElainaData.get("System-Info")["OSVersion"]}` : "", "systemInfo-Os"),
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("CPU")}: ${ElainaData.get("System-Info")["CPUName"]}` : "", "systemInfo-Cpu"),
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("Core")}: ${ElainaData.get("System-Info")["CoreCount"]}` : "", "systemInfo-Core"),
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("RAM")}: ${Math.round(ElainaData.get("System-Info")["PhysicalMemory"] / 1024 ** 3)} GB` : "", "systemInfo-Mem"),
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("GPU")}: ${ElainaData.get("System-Info")["GPUName"]}` : "", "systemInfo-Gpu"),
            UI.Label(ElainaData.get("Dev-mode") ? `${await getString("Vram")}: ${Math.round(ElainaData.get("System-Info")["GPUMemory"] / 1024 ** 3)} GB` : "", "systemInfo-Vram")
          ])
        ]),
        UI.CheckBox(
          `${await getString("backup-datastore")}`,
          "bakdata",
          "bakdatabox",
          async () => {
            if (ElainaData.get("backup-datastore")) {
              await CheckBackupFile();
            }
          },
          true,
          "backup-datastore"
        ),
        UI.Label(`${await getString("Loading")}...`, "datastore-cloud-checking"),
        document.createElement("br"),
        UI.Row("restoreAndDeleteData", [
          UI.Button(`${await getString("Restore-Data")}`, "restore-data-button", () => {
            let restoreData = new Promise(async (resolve, reject) => {
              try {
                let cloud = await window.elainathemeApi.readBackup(ElainaData.get("ElainaTheme-Token"), summonerID);
                if (cloud.success) {
                  await setDefaultData(cloud.data, true);
                  resolve();
                  window.setTimeout(() => window.restartClient(), 2e3);
                }
              } catch {
                reject();
                log$1(`Datastore file not found, avoid restoring`);
              }
            });
            window.Toast.promise(restoreData, {
              loading: "Restoring Datastore...",
              success: "Restore complete!",
              error: "Error while restoring data, check console for more info!"
            });
          }),
          UI.Button(`${await getString("Delete-Data")}`, "delete-data-button", async () => {
            try {
              await window.elainathemeApi.deleteBackup(ElainaData.get("ElainaTheme-Token"), summonerID);
              log$1("Datastore file deleted from cloud");
              await new Promise((r) => setTimeout(r, 1e3));
            } catch (err) {
              error("Error deleting datastore file from cloud:", err);
            } finally {
              await CheckBackupFile();
            }
          })
        ], true),
        UI.Row("backupInfo", [
          UI.Label(await getString("backupInfo"), ""),
          UI.Row("backupSystemInfo", [
            UI.Label("", "systemInfo-LastBackup"),
            UI.Label("", "systemInfo-Os"),
            UI.Label("", "systemInfo-Cpu"),
            UI.Label("", "systemInfo-Core"),
            UI.Label("", "systemInfo-Mem"),
            UI.Label("", "systemInfo-Gpu"),
            UI.Label("", "systemInfo-Vram")
          ])
        ])
      ])
    );
    await CheckBackupFile();
  } catch (err) {
    error("Error loading theme settings:", err);
  } finally {
    loading.remove();
  }
}

async function aboutustab(panel) {
  const loading = UI.Row("loading", [
    UI.Loading(await getString("settings-loading"))
  ]);
  panel.appendChild(loading);
  try {
    panel.prepend(
      UI.Row("", [
        UI.Row("Developer", [
          UI.Row("dev-avatar", [
            UI.Row("dev-div", [
              UI.ImageAndLink(
                false,
                "https://avatars.githubusercontent.com/u/29869255",
                "dev_ava",
                "https://github.com/Ku-Tadao",
                () => {
                }
              ),
              UI.Label("Kubi", "first_line_kubi"),
              UI.Label(await getString("optimizing-theme"), "")
            ]),
            UI.Row("dev-div", [
              UI.ImageAndLink(
                true,
                "about-us/elainadacatto.png",
                "dev_ava",
                "https://github.com/Elaina69",
                () => {
                }
              ),
              UI.Label("Elaina Da Catto", "first_line_elaina"),
              UI.Label(await getString("main-developer"), "")
            ]),
            UI.Row("dev-div", [
              UI.ImageAndLink(
                false,
                "https://avatars.githubusercontent.com/u/43145883",
                "dev_ava",
                "https://github.com/Lyfhael",
                () => {
                }
              ),
              UI.Label("Lyfhael", "first_line_lyfhael"),
              UI.Label(await getString("co-founder"), "")
            ])
          ])
        ]),
        UI.Label(await getString("contributors") + ":", "contributors"),
        UI.Row("Contributors-row", [
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/38210249",
            "Nomi-san",
            "Daubuoi",
            "https://github.com/nomi-san"
          ),
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/8694498",
            "BakaFT",
            `${await getString("support")}, ${await getString("translator")}`,
            "https://github.com/BakaFT"
          )
        ]),
        UI.Row("Contributors-row", [
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/45071533",
            "Miella | Xayah",
            `${await getString("support")}, ${await getString("plugins-provider")}`,
            "https://github.com/HerXayah"
          ),
          UI.Contributor(
            true,
            "about-us/soulmare.png",
            "Soulmare",
            `${await getString("support")}, ${await getString("translator")}`,
            ""
          )
        ]),
        UI.Row("Contributors-row", [
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/71716568",
            "Balaclava",
            `${await getString("plugins-provider")}`,
            "https://github.com/controlado"
          ),
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/62219971",
            "DmitryFisk",
            `${await getString("plugins-provider")}`,
            "https://github.com/DmitryFisk"
          )
        ]),
        UI.Row("Contributors-row", [
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/50637445",
            "Legnatbird",
            `${await getString("support")}, ${await getString("translator")}`,
            "https://github.com/Legnatbird"
          ),
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/130996009",
            "Flirip",
            `${await getString("translator")}`,
            "https://github.com/Flirip"
          )
        ]),
        UI.Row("Donation-row", [
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/21153423",
            "Unproductive",
            `${await getString("support")}, ${await getString("plugins-provider")}`,
            "https://github.com/imunproductive"
          ),
          UI.Contributor(
            false,
            "https://avatars.githubusercontent.com/u/59478113",
            "Rumi",
            `${await getString("support")}`,
            "https://github.com/rumi-chan"
          )
        ]),
        /*
        UI.Row("Contributors-row",[
            UI.Contributor(
                true,
                "about-us/",
                "",
                "",
                ""
            ),
            UI.Contributor(
                true,
                "about-us/",
                "",
                "",
                ""
            ),
        ]),
        */
        document.createElement("br"),
        UI.Row("User-counter", [
          UI.Label(await getString("user-counter"), "first_line"),
          UI.ImageAndLink(
            false,
            `https://count.getloli.com/@Elainav4?name=Elainav4&theme=${ElainaData.get("NSFW-Content") ? "gelbooru-h" : "booru-lewd"}&padding=7&offset=0&align=center&scale=1&pixelated=1&darkmode=auto&num=${ElainaData.has("User-Counter") ? ElainaData.get("User-Counter") : " "}`,
            "moe-counter",
            "",
            () => {
            }
          )
        ]),
        document.createElement("br"),
        UI.Row("Donation", [
          UI.Label(await getString("donate-firstline"), "first_line"),
          UI.Label(await getString("donate-secondline"), ""),
          UI.Label(await getString("donate-thirdline"), ""),
          UI.Row("Donation-row", [
            UI.ImageAndLink(true, "ko-fi.webp", "donate", "https://ko-fi.com/elainadacatto", () => {
            }),
            UI.ImageAndLink(true, "paypal.png", "donate", "https://www.paypal.com/paypalme/ElainaDaCattoRiel", () => {
            }),
            UI.ImageAndLink(true, "momo.svg", "donate", "https://me.momo.vn/elainadacatto", () => {
            })
          ])
        ])
      ])
    );
  } catch (err) {
    error("Error loading theme settings:", err);
  } finally {
    loading.remove();
  }
}

const datapath$6 = `//plugins/${getThemeName()}/`;
ElainaData.set("settingsChangenumber", 0);
async function restartAfterChange(el, data) {
  let lastdata = document.getElementById(el)?.getAttribute("lastdatastore");
  ElainaData.set("settingsChangenumber", lastdata == JSON.stringify(!ElainaData.get(data)) ? ElainaData.get("settingsChangenumber") + 1 : ElainaData.get("settingsChangenumber") - 1);
  if (!document.querySelector("#restartAfterChangeButton") && ElainaData.get("settingsChangenumber") > 0) {
    let target = document.querySelector(".lol-settings-footer.ember-view");
    let a = document.createElement("lol-uikit-flat-button-group");
    let b = document.createElement("lol-uikit-flat-button");
    a.setAttribute("type", "window-popup");
    a.classList.add("lol-settings-close-container");
    a.style.cssText = "margin-left: 10px";
    a.id = "restartAfterChangeButton";
    b.classList.add("lol-settings-close-button");
    b.style.cssText = "width: 150px;";
    b.textContent = await getString("restart-client");
    b.id = "restartAfterChange";
    b.addEventListener("click", () => {
      if (ElainaData.get("backup-datastore")) {
        try {
          writeBackupData();
        } catch (err) {
          error("Server is down rightnow", err);
        }
        window.setTimeout(() => {
          window.restartClient();
        }, 3e3);
      } else
        window.restartClient();
    });
    target?.append(a);
    a.append(b);
  } else if (ElainaData.get("settingsChangenumber") == 0) {
    document.querySelector("#restartAfterChangeButton")?.remove();
  }
}
async function writeBackupData() {
  let datastore_list = (await import(`${datapath$6}config/datastoreDefault.js`)).default;
  ElainaData.set("last-backup-time", /* @__PURE__ */ new Date());
  let keys = Object.keys(datastore_list);
  let mirage = datastore_list;
  keys.forEach((key) => {
    mirage[key] = ElainaData.get(key);
  });
  await window.elainathemeApi.writeBackup(ElainaData.get("ElainaTheme-Token"), ElainaData.get("Summoner-ID"), mirage);
}
window.addEventListener("load", async () => {
  observer.subscribeToElementCreation(".app-controls-button.app-controls-close", (element) => {
    element.addEventListener("click", async () => {
      if (ElainaData.get("backup-datastore")) {
        await writeBackupData();
      }
    });
  });
  observer.subscribeToElementCreation(".plugins-settings-logo", (element) => {
    element.addEventListener("click", () => {
      ElainaData.set("Active-dev-button", ElainaData.get("Active-dev-button") + 1);
      if (ElainaData.get("Active-dev-button") == 20) {
        ElainaData.set("Dev-button", true);
        log$1("Developer mode button has appeared !");
      } else if (ElainaData.get("Active-dev-button") > 20) {
        ElainaData.set("Dev-button", true);
        log$1("You already become developer !");
      }
    });
  });
  const interval = setInterval(() => {
    const manager = document.getElementById("lol-uikit-layer-manager-wrapper");
    if (manager) {
      clearInterval(interval);
      new MutationObserver((mutations) => {
        const plugin = document.querySelector("lol-uikit-scrollable.plugins_settings");
        const theme = document.querySelector("lol-uikit-scrollable.theme_settings");
        const backupandrestore = document.querySelector("lol-uikit-scrollable.backup_restore_settings");
        const aboutus = document.querySelector("lol-uikit-scrollable.aboutus_settings");
        if (theme && mutations.some((record) => Array.from(record.addedNodes).includes(theme))) {
          themeSettings(theme);
        } else if (plugin && mutations.some((record) => Array.from(record.addedNodes).includes(plugin))) {
          pluginsSettings(plugin);
        } else if (backupandrestore && mutations.some((record) => Array.from(record.addedNodes).includes(backupandrestore))) {
          backuprestoretab(backupandrestore);
        } else if (aboutus && mutations.some((record) => Array.from(record.addedNodes).includes(aboutus))) {
          aboutustab(aboutus);
        }
      }).observe(manager, {
        childList: true,
        subtree: true
      });
    }
  }, 500);
});
function Settings(context) {
  settingsUtils(context, structure);
}
window.writeBackupData = writeBackupData;

function transparentLobby(context) {
  context.socket.observe("/lol-gameflow/v1/gameflow-phase", async (data) => {
    if (data["data"] == "Matchmaking") {
      let a = document.getElementsByClassName("placeholder-invited-container");
      for (let i = 0; i < a.length; i++) {
        let div = document.createElement("div");
        div.classList.add("placeholder-invited-image");
        a[i].querySelector(".placeholder-invited-video").remove();
        a[i].append(div);
      }
    }
  });
}

// Constants for callback types
const CALLBACK_TYPES = {
  ID: 'id',
  TAG: 'tag',
  CLASS: 'class'
};

// Callback storage
const callbackStore = {
  creation: {
    [CALLBACK_TYPES.ID]: new Map(),
    [CALLBACK_TYPES.TAG]: new Map(),
    [CALLBACK_TYPES.CLASS]: new Map()
  },
  deletion: {
    [CALLBACK_TYPES.ID]: new Map(),
    [CALLBACK_TYPES.TAG]: new Map(),
    [CALLBACK_TYPES.CLASS]: new Map()
  }
};

/**
 * Adds a callback to the appropriate callback map.
 * @param {string} target - The target selector.
 * @param {Function} callback - The callback function.
 * @param {Object} callbackMap - The map to store the callback.
 */
function addCallback(target, callback, callbackMap) {
  const key = target.startsWith('.') || target.startsWith('#')
    ? target.slice(1)
    : target;
  
  if (!callbackMap.has(key)) {
    callbackMap.set(key, []);
  }
  callbackMap.get(key).push(callback);
}

/**
 * Subscribes to element creation events.
 * @param {string} target - The target selector.
 * @param {Function} callback - The callback function.
 */
function subscribeToElementCreation(target, callback) {
  const type = target.startsWith('.') ? CALLBACK_TYPES.CLASS :
               target.startsWith('#') ? CALLBACK_TYPES.ID :
               CALLBACK_TYPES.TAG;
  addCallback(target, callback, callbackStore.creation[type]);
}

/**
 * Subscribes to element deletion events.
 * @param {string} target - The target selector.
 * @param {Function} callback - The callback function.
 */
function subscribeToElementDeletion(target, callback) {
  const type = target.startsWith('.') ? CALLBACK_TYPES.CLASS :
               target.startsWith('#') ? CALLBACK_TYPES.ID :
               CALLBACK_TYPES.TAG;
  addCallback(target, callback, callbackStore.deletion[type]);
}

/**
 * Handles element mutations.
 * @param {Element} element - The mutated element.
 * @param {boolean} isCreation - Whether this is a creation event.
 * @param {Object} callbacks - The callback object to use.
 */
function handleElementMutation(element, isCreation, callbacks) {
  if (!callbacks || typeof callbacks !== 'object') {
    console.error('Invalid callbacks object:', callbacks);
    return;
  }

  const { id, tagName, classList } = element;

  if (id && callbacks[CALLBACK_TYPES.ID] && callbacks[CALLBACK_TYPES.ID].get) {
    callbacks[CALLBACK_TYPES.ID].get(id)?.forEach(cb => cb(element));
  }

  if (callbacks[CALLBACK_TYPES.TAG] && callbacks[CALLBACK_TYPES.TAG].get) {
    callbacks[CALLBACK_TYPES.TAG].get(tagName.toLowerCase())?.forEach(cb => cb(element));
  }

  if (classList && callbacks[CALLBACK_TYPES.CLASS] && callbacks[CALLBACK_TYPES.CLASS].get) {
    classList.forEach(className => {
      callbacks[CALLBACK_TYPES.CLASS].get(className.toLowerCase())?.forEach(cb => cb(element));
    });
  }

  Array.from(element.children).forEach(child => handleElementMutation(child, isCreation, callbacks));

  if (element.shadowRoot) {
    Array.from(element.shadowRoot.children).forEach(child => handleElementMutation(child, isCreation, callbacks));

    if (isCreation) {
      observerInstance.observe(element.shadowRoot, observerConfig);
    }
  }

  if (element.tagName.toLowerCase() === 'iframe') {
    try {
      const iframeDocument = element.contentDocument || element.contentWindow.document;
      if (iframeDocument) {
        observerInstance.observe(iframeDocument, observerConfig);
        Array.from(iframeDocument.body.children).forEach(child => 
          handleElementMutation(child, isCreation, callbacks)
        );
      }
    } 
    catch (e) {
      console.warn('Unable to access iframe content. It may be cross-origin.', e);
    }
  }
}

/**
 * Callback function for the MutationObserver.
 * @param {MutationRecord[]} mutations - List of mutations.
 */
function observerCallback(mutations) {
  mutations.forEach(mutation => {
    mutation.addedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        handleElementMutation(node, true, callbackStore.creation);
      }
    });

    mutation.removedNodes.forEach(node => {
      if (node.nodeType === Node.ELEMENT_NODE) {
        handleElementMutation(node, false, callbackStore.deletion);
      }
    });
  });
}

// MutationObserver configuration
const observerConfig = {
  attributes: false,
  childList: true,
  subtree: true
};

// Create and start the MutationObserver
const observerInstance = new MutationObserver(observerCallback);
observerInstance.observe(document, observerConfig);

// Export the public API
window.observer = {
  handleElementMutation,
  subscribeToElementCreation,
  subscribeToElementDeletion
};

const CONSOLE_STYLE = {
    prefix: '%c Elaina ',
    css: 'color: #ffffff; background-color: #f77fbe'
};

const log = (message, ...args) => console.log(CONSOLE_STYLE.prefix + '%c ' + message, CONSOLE_STYLE.css, '', ...args);

let autoQueue = false;
async function getQueueList() {
  const queueData = await (await fetch("/lol-game-queues/v1/queues")).json();
  const invalidIds = [700, 720, 1110, 2010, 2020, 2e3];
  const queueList = queueData.filter((queue) => queue.queueAvailability === "Available" && !invalidIds.includes(queue.id)).map((queue) => ({ queueId: queue.id, description: queue.name })).sort((a, b) => a.queueId - b.queueId);
  ElainaData.set("queueList", { Gamemode: queueList });
}
async function createQueue(data) {
  await fetch("/lol-lobby/v2/lobby", {
    method: "POST",
    body: JSON.stringify({ queueId: data }),
    headers: {
      "Content-Type": "application/json"
    }
  });
}
async function matchMaking() {
  await fetch("/lol-lobby/v2/lobby/matchmaking/search", {
    method: "POST"
  });
}
function AutoQueue(context) {
  context.socket.observe("/lol-gameflow/v1/gameflow-phase", async (data) => {
    const gamePhase = data.data;
    if (ElainaData.get("Auto-Find-Queue")) {
      switch (gamePhase) {
        case "EndOfGame": {
          autoQueue = true;
          let delay = ElainaData.get("Create-Delay") / 1e3;
          log(`Auto Queue will start in %c${delay}%c seconds`, "color: #blue;", "");
          let countDown = new Promise((resolve, reject) => {
            setTimeout(async () => {
              resolve();
              if (!ElainaData.get("aram-only"))
                await createQueue(ElainaData.get("Gamemode"));
              else
                await createQueue(450);
            }, delay * 1e3);
          });
          Toast.promise(countDown, {
            loading: `Auto Queue will start in ${delay} seconds`,
            success: "Queue created!!",
            error: ""
          });
          break;
        }
        case "Lobby": {
          if (autoQueue) {
            let delay = ElainaData.get("Find-Delay") / 1e3;
            let countDown = new Promise((resolve, reject) => {
              setTimeout(async () => {
                resolve();
                await matchMaking();
              }, delay * 1e3);
            });
            Toast.promise(countDown, {
              loading: `Matching game will start in ${delay} seconds`,
              success: "",
              error: ""
            });
          }
          break;
        }
        case "Matchmaking": {
          autoQueue = false;
          break;
        }
        case "ChampSelect": {
          autoQueue = true;
          break;
        }
        case "None": {
          autoQueue = false;
          log("Auto Queue stopped");
          break;
        }
        default:
          log(`Unexpected game phase: %c${gamePhase}`, "color: #e4c2b3;");
      }
    }
  });
}
subscribeToElementCreation(".rcp-fe-lol-activity-center", (element) => {
  if (element) {
    getQueueList();
    log("Queue list refreshed.");
  }
});

var m = class {
    constructor(o) {
        this.Context = o;
    }
};

var p;
function D(t) {
    if (p != null) throw new Error("UPL is already initialized!")
    p = new m(t);
}

var d = class {
    constructor(o) {
        this._callback = o;
    }
    trigger() {
        this._callback !== void 0 && (this._callback(), (this._callback = void 0));
    }
};
var f = {},
P = new d(A);

function E(t, o) {
    P.trigger();
    var e = f[t];
    e === void 0 ? (f[t] = { pre_callback: o, post_callback: void 0 }) : (f[t].pre_callback = o);
}
function M(t, o) {
    P.trigger();
    var e = f[t];
    e === void 0 ? (f[t] = { pre_callback: void 0, post_callback: o }) : (f[t].post_callback = o);
}
function I(t, o) {
    E(t, (e, i, n) => {
        if (typeof i != "string") return console.error("UPL: Tried to hook text XHR request but body is not a string!"), n(i);
        o(i, (c) => {
            n(c);
        });
    });
}

function U(t, o) {
    M(t, (e, i) => {
        if (e.responseType !== "" && e.responseType !== "text") return console.error("UPL: Tried to hook text XHR request but response is not a string!"), i();
        let n = (r) => {
            e.responseText != r && Object.defineProperty(e, "responseText", { writable: !0, value: r }), i();
        };
        o(this.responseText, n);
    });
}
var $ = XMLHttpRequest.prototype.open;

function X(t, o) {
    var e = f[o.toString()];
    if (e !== void 0) {
        let i = this.send;
        this.send = function (n) {
            if (n instanceof Document) return i.apply(this, [n]);
            if (e.pre_callback !== void 0) {
                let r = (c) => {
                    n = c;
                };
                e.pre_callback(this, n || null, r);
            }
            if (e.post_callback !== void 0) {
                let r = this.onreadystatechange;
                this.onreadystatechange = function (c) {
                    if (this.readyState === 4 && e.post_callback !== void 0) {
                        let l = () => {
                            r.apply(this, [c]);
                        };
                        e.post_callback(this, l);
                        return;
                    }
                    return r.apply(this, arguments);
                };
            }
            i.apply(this, [n]);
        };
    }
    $.apply(this, arguments);
}

function A() {
    XMLHttpRequest.prototype.open = X;
}

var G = Object.freeze(Object.defineProperty({ __proto__: null, hookPost: M, hookPre: E, hookTextPost: U, hookTextPre: I }, Symbol.toStringTag, { value: "Module" })),
C = {},
K = new d(F);

function S(t, o) {
    K.trigger(), (C[t] = o);
}

function q(t, o) {
    S(t, (e, i) => {
        if (typeof e != "string") return console.error("UPL: Tried to hook text websocket endpoint but content is not a string!"), i(e);
        o(e, (r) => {
            i(r);
        });
    });
}

function F() {
    let t = p?.Context;
    if (t == null) throw new Error("UPL is not initialized!");
    t.rcp.postInit("rcp-fe-common-libs", async (o) => {
        let e = o.getDataBinding;
        o.getDataBinding = async function (i) {
            let n = await e.apply(this, arguments),
                r = function (c, l) {
                    let a = n.apply(this, arguments),
                        h = a.cache,
                        b = h._triggerResourceObservers;
                    return (
                        (h._triggerResourceObservers = function (s, u, x) {
                            let O = C[s];
                            return O == null
                                ? b.apply(this, [s, u, x])
                                : O(u, (B) => {
                                    b.apply(this, [s, B, x]);
                                });
                        }),
                        a
                    );
                };
            return (
                (r.bindTo = function (c) {
                    let l = n.bindTo.apply(this, arguments);
                    return (l.dataBinding = r), l;
                }),
                Promise.resolve(r)
            );
        };
    });
}

var J = Object.freeze(Object.defineProperty({ __proto__: null, hook: S, hookText: q }, Symbol.toStringTag, { value: "Module" })),
g = new Map(),
v = [],
y = new d(Z);

function Q(t, o, e) {
    y.trigger();
    var i = { method: o, callback: e },
        n = g.get(t);
    n === void 0 ? g.set(t, { hooks: [i], mixins: [] }) : n.hooks.push(i);
}

function V(t, o, e) {
    y.trigger();
    var i = { method: o, callback: e };
    v.push({ matcher: t, entry: { hooks: [i], mixins: [] } });
}

function W(t, o) {
    y.trigger();
    var e = g.get(t);
    e === void 0 ? g.set(t, { hooks: [], mixins: [o] }) : e.mixins.push(o);
}

function Y(t, o) {
    y.trigger(), v.push({ matcher: t, entry: { hooks: [], mixins: [o] } });
}

function Z() {
    let t = p?.Context;
    if (t == null) throw new Error("UPL is not initialized!");
    t.rcp.postInit("rcp-fe-ember-libs", async (o) => {
        let e = o.getEmber;
        o.getEmber = function (...i) {
            let n = e.apply(this, i);
            return (
                n.then((r) => {
                    let c = r.Component.extend;
                    return (
                        (r.Component.extend = function (...l) {
                            let a = c.apply(this, arguments),
                                h = l.filter((s) => typeof s == "object");
                            for (let s of h) for (let u of v) u.matcher(s) && (a = w(r, u.entry, a));
                            let b = h.filter((s) => s.classNames && Array.isArray(s.classNames)).map((s) => s.classNames.join(" "));
                            for (let s of b) {
                                let u = g.get(s);
                                u !== void 0 && (a = w(r, u, a));
                            }
                            return a;
                        }),
                        r
                    );
                }),
                n
            );
        };
    });
}

function w(t, o, e) {
    let i = e.proto();
    if (i.__UPL_IS_HOOKED) return e;
    i.__UPL_IS_HOOKED = !0;
    for (let n of o.mixins) e = e.extend(n(t));
    for (let n of o.hooks) {
        let r = i[n.method];
        i[n.method] = function (...c) {
            let l = (...a) => {
                if (r != null) return r.apply(this, a);
            };
            return n.callback.call(this, t, l, ...c);
        };
    }
    return e;
}

var tt = Object.freeze(Object.defineProperty({ __proto__: null, extendClassByMatching: Y, extendClassByName: W, hookComponentMethodByMatching: V, hookComponentMethodByName: Q }, Symbol.toStringTag, { value: "Module" })),
j = Object.freeze(Object.defineProperty({ __proto__: null, ember: tt, ws: J, xhr: G }, Symbol.toStringTag, { value: "Module" }));

function L(t) {
    if (t.rcp === void 0 || typeof t.rcp.preInit != "function" || typeof t.rcp.postInit != "function") throw new Error("context is not a valid Pengu Context!");
    D(t);
}

function skipHonor(context) {
    if (ElainaData.get("Auto-Find-Queue")) {
        L(context),
        j.ember.extendClassByMatching(
            (o) => o.baseClassName === "honor-vote-ceremony-v3",
            () => ({
                beginTransition: function () {
                    this.set("selectionChosen", !0),
                        (this._beginTransitionTimer = null),
                        this.runTask(function () {
                            this.submitBallot();
                        }, 0);
                },
                willRender: function () {
                    this.send("submitSelection");
                },
            })
        );
    }
}

let CdnKey = 0;
const cdnServer = (await import(`//plugins/${getThemeName()}/config/cdnServer.js`)).default;
log$1(`%cChecking theme version...`, "color: #e4c2b3");
try {
  const fileLocation = ElainaData.get("Dev-mode") ? `//plugins/${getThemeName()}/elaina-theme-data/src/update/update.js` : `${cdnServer["cdn-url"]}elaina-theme-data@${cdnServer["version"]}/src/update/update.js`;
  CdnKey = (await cdnImport(fileLocation, "Can't load cdn key")).default.key;
} catch {
  CdnKey = LocalKey;
}
class CheckUpdate {
  main = () => {
    if (!ElainaData.get("prevent-manual-update")) {
      window.addEventListener("load", () => {
        let checkKey = LocalKey >= CdnKey;
        if (checkKey)
          ElainaData.set(`Force-Update`, false);
        else
          ElainaData.set(`Force-Update`, true);
        let checkVersion = new Promise((resolve, reject) => {
          setTimeout(() => {
            if (checkKey) {
              resolve();
              log$1(`%cLatest release now`, "color: #e4c2b3");
            } else {
              reject();
              log$1(`%cNew theme manual update available`, "color: #e4c2b3");
            }
          }, 2e3);
        });
        window.Toast.promise(checkVersion, {
          loading: "Checking theme version...",
          success: "Latest release now",
          error: "New theme manual update available"
        });
      });
    } else
      log$1(`%c Manual update disabled`, "color: #e4c2b3");
  };
}

class AramOnlyMode {
  /**
   * Removes a DOM node if it exists.
   * @param obj The selector for the DOM node to remove.
   */
  removeNode(obj) {
    try {
      document.querySelector(obj)?.remove();
    } catch (err) {
      error(`Can not remove ${obj}:`, err);
    }
  }
  /**
   * Removes other gamemodes from the UI.
   */
  removeOtherGamemode = () => {
    observer.subscribeToElementCreation(".parties-game-type-select-wrapper", (element) => {
      element.querySelector("div[data-game-mode=ARAM] div[class=parties-game-type-upper-half]").click();
      this.removeNode("div[data-game-mode='CLASSIC']");
      this.removeNode("div[data-game-mode='TFT']");
      this.removeNode("lol-uikit-navigation-item[data-category='VersusAi']");
      this.removeNode("lol-uikit-navigation-item[data-category='Training']");
      this.removeNode("div[data-game-mode='CHERRY']");
    });
    observer.subscribeToElementCreation('div[data-map-id="12"] > div', (element) => {
      element.click();
      this.removeNode('div[data-map-id="11"]');
    });
  };
  /**
   * Removes other custom gamemodes created by other players from the UI.
   */
  removeOtherCustomGamemode = () => {
    let interval;
    observer.subscribeToElementCreation(".custom-game-list-body", (element) => {
      interval = window.setInterval(() => {
        let list = element.querySelectorAll("lol-uikit-scrollable > tbody > tr");
        for (let i = 0; i < list.length; i++) {
          if (list[i].querySelector("td.custom-game-list-table-body-map").innerText == "Summoner's Rift") {
            list[i].remove();
          }
        }
      }, 100);
    });
    observer.subscribeToElementDeletion(".custom-game-list-body", () => {
      window.clearInterval(interval);
    });
  };
}

async function requestChallengeCrystal() {
  const rank = await rankList();
  return {
    "lol": {
      "challengePoints": `${ElainaData.get("Challenge-Points")}`,
      "challengeCrystalLevel": `${rank["Ranked Tier ID"][ElainaData.get("challengeCrystalLevel")]["Option"]}`
    }
  };
}
async function requestRank() {
  const rank = await rankList();
  return {
    "lol": {
      "rankedLeagueQueue": rank["Ranked Queue ID"][ElainaData.get("Ranked Queue ID")]["Option"],
      "rankedLeagueTier": rank["Ranked Tier ID"][ElainaData.get("Ranked Tier ID")]["Option"],
      "rankedLeagueDivision": rank["Ranked Division ID"][ElainaData.get("Ranked Division ID")]["name"]
    }
  };
}
function requestMasteryScore() {
  return {
    "lol": {
      "masteryScore": `${ElainaData.get("Mastery-Score")}`
    }
  };
}
class CustomProfile {
  async request(method, endpoint, { headers = {}, body = {} } = {}) {
    const requestOptions = {
      method,
      headers: {
        ...headers,
        "accept": "application/json",
        "content-type": "application/json"
      }
    };
    if (method !== "GET" && method !== "HEAD") {
      requestOptions.body = JSON.stringify(body);
    }
    return await fetch(endpoint, requestOptions);
  }
  async getPlayerPreferences() {
    const endpoint = "/lol-challenges/v1/summary-player-data/local-player";
    const response = await this.request("GET", endpoint);
    const responseData = await response.json();
    const playerPreferences = { challengeIds: [] };
    playerPreferences.challengeIds = responseData.topChallenges.map((badgeChallenge) => badgeChallenge.id);
    if (responseData.title.itemId !== -1) {
      playerPreferences.title = `${responseData.title.itemId}`;
    }
    if (responseData.bannerId) {
      playerPreferences.bannerAccent = responseData.bannerId;
    }
    return playerPreferences;
  }
  async updatePlayerPreferences(playerPreferences) {
    const endpoint = "/lol-challenges/v1/update-player-preferences";
    return await this.request("POST", endpoint, { body: playerPreferences });
  }
  async setupInvisibleBanner() {
    const bannerContainer = document.querySelector("div > lol-regalia-profile-v2-element")?.shadowRoot?.querySelector("div > lol-regalia-banner-v2-element")?.shadowRoot?.querySelector("div");
    if (!bannerContainer || bannerContainer.hasAttribute("invisible-banner-setup")) {
      return;
    }
    bannerContainer.setAttribute("invisible-banner-setup", "true");
    bannerContainer.addEventListener("mouseenter", () => {
      bannerContainer.style.opacity = "0.5";
    });
    bannerContainer.addEventListener("mouseleave", () => {
      bannerContainer.style.opacity = "1";
    });
    bannerContainer.addEventListener("click", async () => {
      const playerPreferences = await this.getPlayerPreferences();
      playerPreferences.bannerAccent = playerPreferences.bannerAccent === "2" ? "1" : "2";
      await this.updatePlayerPreferences(playerPreferences);
    });
  }
  async setupBadgesFunctions() {
    const badgesContainer = document.querySelector("div > div.challenge-banner-token-container");
    if (!badgesContainer || badgesContainer.hasAttribute("copy-badges-setup")) {
      return;
    }
    badgesContainer.setAttribute("copy-badges-setup", "true");
    badgesContainer.addEventListener("mouseenter", () => {
      badgesContainer.style.opacity = "0.5";
    });
    badgesContainer.addEventListener("mouseleave", () => {
      badgesContainer.style.opacity = "1";
    });
    badgesContainer.addEventListener("click", async () => {
      const playerPreferences = await this.getPlayerPreferences();
      if (!playerPreferences.challengeIds.length) {
        console.debug(`The player does not have a defined badge.`);
        return;
      }
      const firstBadge = playerPreferences.challengeIds[0];
      playerPreferences.challengeIds = Array(3).fill(firstBadge);
      await this.updatePlayerPreferences(playerPreferences);
    });
    badgesContainer.addEventListener("contextmenu", async () => {
      const playerPreferences = await this.getPlayerPreferences();
      if (!playerPreferences.challengeIds.length) {
        console.debug(`The player badges are already empty.`);
        return;
      }
      playerPreferences.challengeIds = [];
      await this.updatePlayerPreferences(playerPreferences);
    });
  }
  customMasteryScore = () => {
    observer.subscribeToElementCreation("#lol-uikit-tooltip-root", async (element) => {
      try {
        let checkID = element.querySelector(`lol-regalia-hovercard-v2-element`)?.getAttribute("summoner-id");
        if (checkID == ElainaData.get("Summoner-ID")) {
          let GetMStext = document.querySelector("#hover-card-header > div.hover-card-header-left > span.hover-card-mastery-score");
          let MStext = GetMStext.innerText;
          let checkMS = MStext.includes(`${ElainaData.get("Mastery-Score")}`);
          if (!checkMS && ElainaData.get("Custom-mastery-score")) {
            await this.request("PUT", "/lol-chat/v1/me", { body: requestMasteryScore() });
          }
        }
      } catch {
      }
    });
    observer.subscribeToElementCreation(".collection-totals", (element) => {
      let a = element.querySelector(".total-owned.total-count.ember-view");
      if (a) {
        a.innerText = `${ElainaData.get("Mastery-Score")}`;
        utils.freezeProperties(a, ["innerText"]);
      }
    });
    observer.subscribeToElementCreation(".style-profile-champion-mastery-score", (element) => {
      element.innerText = `${ElainaData.get("Mastery-Score")}`;
      utils.freezeProperties(element, ["innerText"]);
    });
    window.setTimeout(async () => {
      if (ElainaData.get("Custom-rank")) {
        await this.request("PUT", "/lol-chat/v1/me", { body: await requestRank() });
      }
    }, 1e4);
  };
  customChallengeCrystal = () => {
    observer.subscribeToElementCreation("#lol-uikit-tooltip-root", async (element) => {
      try {
        let checkID = element.querySelector(`lol-regalia-hovercard-v2-element`)?.getAttribute("summoner-id");
        if (checkID == ElainaData.get("Summoner-ID")) {
          let fix = window.setInterval(async () => {
            let getCPtext = element.querySelector(".hover-card-challenge-crystal");
            let CPtext = getCPtext?.innerText;
            let checkCP = CPtext?.includes(`${ElainaData.get("Challenge-Points")}`);
            if (!checkCP && ElainaData.get("Custom-challenge-crystal")) {
              await this.request("PUT", "/lol-chat/v1/me", { body: await requestChallengeCrystal() });
            }
          }, 100);
          window.setTimeout(() => {
            window.clearInterval(fix);
          }, 3e3);
        }
      } catch {
      }
    });
    observer.subscribeToElementCreation(".crystal-wrapper", async (element) => {
      const rank = await rankList();
      let a = element.querySelector(".contents > div:nth-child(1)");
      let b = element.querySelector(".total-points");
      let level = element.querySelector(".level");
      a?.setAttribute("class", `crystal-image ${rank["Ranked Tier ID"][ElainaData.get("Ranked Tier ID")]["Option"]}`);
      if (b)
        b.innerText = `${ElainaData.get("Challenge-Points")}`;
      if (level)
        level.innerText = rank["Ranked Tier ID"][ElainaData.get("Ranked Tier ID")]["Option"].toLowerCase();
    });
    window.setTimeout(async () => {
      if (ElainaData.get("Custom-challenge-crystal")) {
        await this.request("PUT", "/lol-chat/v1/me", { body: await requestChallengeCrystal() });
      }
    }, 1e4);
  };
  customRank = async () => {
    await this.request("PUT", "/lol-chat/v1/me", { body: await requestRank() });
  };
  CustomProfileRankName = () => {
    observer.subscribeToElementCreation(
      ".style-profile-ranked-component.ember-view .style-profile-emblem-header-title",
      (element) => element.innerHTML = ElainaData.get("Rank-line1")
    );
    observer.subscribeToElementCreation(
      ".style-profile-emblem-subheader-ranked > div",
      (element) => element.innerHTML = ElainaData.get("Rank-line2")
    );
  };
  customBagde = () => {
    utils.routineAddCallback(() => this.setupBadgesFunctions(), [".rcp-fe-lol-profiles-main"]);
  };
  invisibleBanner = () => {
    utils.routineAddCallback(() => this.setupInvisibleBanner(), [".rcp-fe-lol-profiles-main"]);
  };
}

const filters$1 = (await import(`//plugins/${getThemeName()}/config/filters.js`)).default;
class CustomRunesBackground {
  removeOtherImage = () => {
    let remove = (element) => {
      element.remove();
    };
    observer.subscribeToElementCreation(".aux", remove);
    observer.subscribeToElementCreation("#splash", remove);
    observer.subscribeToElementCreation("#construct", remove);
    observer.subscribeToElementCreation("#keystone", remove);
  };
  changeRunesBackground = () => {
    observer.subscribeToElementCreation(".perks-construct-minspec", (element) => {
      window.setInterval(() => {
        element.style.cssText = `
                    top: 0px; 
                    left: 0px; 
                    filter: ${filters$1["Runes"]}; 
                    background-image: var(--pri${element.getAttribute("primary")})
                `;
      }, 100);
    });
  };
}

let filters = (await import(`//plugins/${getThemeName()}/config/filters.js`)).default;
class CustomGameSearchCard {
  DisplayNone = (element) => {
    element.style.display = "none";
  };
  restyleGamesearchCard = () => {
    observer.subscribeToElementCreation(
      ".parties-game-info-panel-bg-container",
      (element) => element.hidden = true
    );
    observer.subscribeToElementCreation(
      ".parties-game-search-status",
      (element) => element.style.cssText = `
				border: 1px solid #8c8263; 
				border-radius: 10px; 
				margin-top: 1px
			`
    );
    observer.subscribeToElementCreation(
      ".parties-game-search-header",
      (element) => element.style.cssText = `height: 28px;`
    );
    observer.subscribeToElementCreation(".parties-game-search-divider", this.DisplayNone);
    observer.subscribeToElementCreation(
      ".parties-game-search-map",
      (element) => element.style.cssText = `
				filter: ${filters["PartiesStatusCard"]};
			`
    );
    observer.subscribeToElementCreation(".parties-status-card-bg-container", this.DisplayNone);
    observer.subscribeToElementCreation(
      ".parties-status-card",
      (element) => element.style.background = "transparent"
    );
    observer.subscribeToElementCreation(
      ".parties-status-card-header",
      (element) => element.style.cssText = `
				visibility: hidden;
				height: 14px;
			`
    );
    observer.subscribeToElementCreation(
      ".parties-status-card-body",
      (element) => element.style.cssText = `
				margin-top: -23px; 
				padding: 10px 5px 10px 10px; 
				border: 1px solid #8c8263; 
				border-radius: 10px
			`
    );
    observer.subscribeToElementCreation(
      ".parties-status-card-map",
      (element) => element.style.cssText = `
				margin: -3px 10px 0 0;
				filter: ${filters["PartiesStatusCard"]};
			`
    );
    observer.subscribeToElementCreation(".parties-game-invite-heading-text", (element) => {
      element.hidden = true;
    });
  };
}

class TransparentSettingsDialogs {
  applyStyle = () => {
    const style = "var(--Settings-and-Dialog-frame-color)";
    observer.subscribeToElementCreation("lol-uikit-full-page-backdrop", (element) => {
      try {
        let a = element.querySelector("lol-uikit-dialog-frame").shadowRoot.querySelector("div");
        a.style.background = style;
        utils.freezeProperties(a.style, ["background"]);
      } catch {
      }
      try {
        let b = element.querySelector("lol-uikit-dialog-frame > div");
        b.style.background = style;
        utils.freezeProperties(b.style, ["background"]);
      } catch {
      }
      try {
        let a = document.getElementsByClassName("dialog-frame");
        for (let i = 0; i < a.length; i++) {
          let b = a[i].shadowRoot.querySelector("div");
          b.style.background = style;
        }
      } catch {
      }
      try {
        let c = element.querySelector("lol-regalia-identity-customizer-element").shadowRoot.querySelector("lol-regalia-banner-v2-element");
        c.remove();
      } catch {
      }
      try {
        let obj = document.querySelector(".lol-settings-container");
        let a = obj.shadowRoot.querySelector("div");
        obj.style.background = style;
        a.style.background = style;
        utils.freezeProperties(obj.style, ["background"]);
        utils.freezeProperties(a.style, ["background"]);
      } catch {
      }
    });
  };
}

const icdata$3 = (await import(`//plugins/${getThemeName()}/config/icons.js`)).default;
const datapath$5 = `//plugins/${getThemeName()}/`;
const iconFolder$2 = `${datapath$5}assets/icon/`;
let friendIconList = [];
let friendsList = [];
class SyncUserIcons {
  async getFrinedList() {
    let friends = await fetch("/lol-chat/v1/friends").then((res) => res.json());
    for (let i = 0; i < friends.length; i++) {
      friendsList.push({ "summonerId": friends[i]["summonerId"] });
    }
  }
  async getFriendsIcons() {
    await this.getFrinedList();
    friendIconList = await window.elainathemeApi.getFriendsImage(friendsList);
  }
  async uploadIcon(icon, iconType) {
    const response = await fetch(icon);
    if (!response.ok)
      error(`Failed to fetch icon: ${icon}`);
    const blob = await response.blob();
    const mimeToExt = {
      "image/png": ".png",
      "image/jpeg": ".jpg",
      "image/webp": ".webp",
      "image/gif": ".gif"
    };
    log$1("Uploading " + icon);
    const ext = mimeToExt[blob.type] || ".png";
    const file = new File([blob], iconType + ext, { type: blob.type });
    try {
      await window.elainathemeApi.uploadImage(ElainaData.get("ElainaTheme-Token"), ElainaData.get("Summoner-ID"), iconType, file);
    } catch (err) {
      error(`Failed to upload icon of type ${iconType}: `, err);
    }
  }
  async getIcon(summonerID, iconType) {
    try {
      const icon = await window.elainathemeApi.getImage(summonerID, iconType);
      return icon;
    } catch (err) {
      error(`Failed to get icon of type ${iconType}`, err);
      return null;
    }
  }
  async deleteIcon(summonerID, iconType) {
    try {
      await window.elainathemeApi.deleteImage(ElainaData.get("ElainaTheme-Token"), summonerID, iconType);
    } catch (err) {
      error(`Failed to delete icon of type ${iconType}`, err);
    }
  }
  async main() {
    if (ElainaData.get("sync-user-icons")) {
      await window.Toast.promise(this.getFriendsIcons(), {
        loading: "Syncing friends icons...",
        success: "Sync complete!",
        error: "Error while syncing friends icons, check console for more info!"
      });
      const uploadIcons = [
        this.uploadIcon(`${iconFolder$2}${icdata$3["Avatar"]}`, "avatar"),
        this.uploadIcon(`${iconFolder$2}${icdata$3["Border"]}`, "border"),
        this.uploadIcon(`${iconFolder$2}Regalia-Banners/${ElainaData.get("CurrentBanner")}`, "banner"),
        this.uploadIcon(`${iconFolder$2}${icdata$3["Hover-card"]}`, "hoverCardBackdrop"),
        this.uploadIcon(`${iconFolder$2}${icdata$3["Honor"]}`, "emblem")
      ];
      await Promise.all(uploadIcons);
      let conversationChat = document.querySelectorAll(".conversation.chat");
      for (let i = 0; i < conversationChat.length; i++) {
        customAvatar.changeConversationChatAvatar(conversationChat[i]);
      }
    }
  }
}
const syncUserIcons = new SyncUserIcons();
window.syncUserIcons = syncUserIcons;

const icdata$2 = (await import(`//plugins/${getThemeName()}/config/icons.js`)).default;
const datapath$4 = `//plugins/${getThemeName()}/`;
const iconFolder$1 = `${datapath$4}assets/icon/`;
class CustomTickerIcon {
  tickerCss(element, defaults) {
    Object.entries(defaults).forEach(([key, value]) => {
      element.shadowRoot.querySelector(key).style.cssText = value;
    });
  }
  main = () => {
    observer.subscribeToElementCreation("lol-uikit-flyout-frame", (element) => {
      this.tickerCss(
        element,
        {
          ".border": "display: none;",
          ".sub-border": "display: none;",
          ".caret": "display: none;",
          ".lol-uikit-flyout-frame": "background-color: black; border-radius: 10px;"
        }
      );
    });
  };
}
class CustomAvatar {
  changeAvatar = (iconElement) => {
    iconElement.style.backgroundImage = "var(--Avatar)";
    utils.freezeProperties(iconElement.style, ["backgroundImage"]);
  };
  changeFriendAvatar = (element, iconElement) => {
    if (friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id")) && friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.avatar != null) {
      iconElement.style.backgroundImage = `url(${friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.avatar})`;
      utils.freezeProperties(iconElement.style, ["backgroundImage"]);
    }
  };
  changeConversationChatAvatar = async (element) => {
    let chatDataID = element.getAttribute("data-id");
    let chatInfo = await (await fetch(`/lol-chat/v1/conversations/${chatDataID}`)).json();
    let summonerID = (await (await fetch(`/lol-summoner/v1/summoners/?name=${chatInfo.gameName}%23${chatInfo.gameTag}`)).json()).accountId;
    if (friendIconList.find((x) => x.summonerID == summonerID) && friendIconList.find((x) => x.summonerID == summonerID)?.icon.avatar != null) {
      let icon = element.querySelector(".icon-image");
      icon.src = `${friendIconList.find((x) => x.summonerID == summonerID)?.icon.avatar}`;
      utils.freezeProperties(icon, ["src"]);
    }
  };
  // changeConversationChatHeaderAvatar = async () => {
  // 	let chatHeader = document.querySelectorAll(".chat-header")
  // 	for (const element of chatHeader) {
  // 		console.log(element)
  // 		let avatar = element.querySelector(".icon-image") as HTMLImageElement
  // 		let chatGnt = element.querySelector(".chat-gnt > lol-uikit-player-name")
  // 		let playerName = chatGnt?.getAttribute("game-name")
  // 		let playerTag = chatGnt?.getAttribute("tag-line")
  // 		let summonerID = (await (await fetch(`/lol-summoner/v1/summoners/?name=${playerName}%23${playerTag}`)).json()).accountId
  // 		console.log(playerName, playerTag)
  // 		if (friendIconList.find(x => x.summonerID == summonerID) && friendIconList.find(x => x.summonerID == summonerID)?.icon.avatar != null) {
  // 			avatar.src = `${friendIconList.find(x => x.summonerID == summonerID)?.icon.avatar}`
  // 			utils.freezeProperties(avatar, ['src'])
  // 		}
  // 	}
  // }
  applyCustomAvatar = async (element) => {
    let iconElement = element.shadowRoot.querySelector("lol-regalia-crest-v2-element").shadowRoot.querySelector(".lol-regalia-summoner-icon");
    if (element.getAttribute("summoner-id") == ElainaData.get("Summoner-ID")) {
      this.changeAvatar(iconElement);
      await utils.stop(1e3);
      this.changeAvatar(iconElement);
    } else {
      this.changeFriendAvatar(element, iconElement);
      await utils.stop(1e3);
      this.changeFriendAvatar(element, iconElement);
    }
  };
  async main() {
    observer.subscribeToElementCreation(".hover-card-info-container", (element) => {
      element.style.background = "#1a1c21";
    });
    observer.subscribeToElementCreation(`lol-regalia-hovercard-v2-element`, async (element) => {
      await this.applyCustomAvatar(element);
    });
    observer.subscribeToElementCreation("lol-regalia-identity-customizer-element", async (element) => {
      await this.applyCustomAvatar(element);
    });
    observer.subscribeToElementCreation("lol-regalia-parties-v2-element", async (element) => {
      await this.applyCustomAvatar(element);
    });
    observer.subscribeToElementCreation("lol-regalia-profile-v2-element", async (element) => {
      await this.applyCustomAvatar(element);
    });
    observer.subscribeToElementCreation(".conversation.chat", async (element) => {
      await this.changeConversationChatAvatar(element);
    });
  }
}
const customAvatar = new CustomAvatar();
class CustomBorder {
  changeBorder = (element) => {
    let regaliaCrest = element.shadowRoot.querySelector("lol-regalia-crest-v2-element");
    let leverBorder = regaliaCrest.shadowRoot.querySelector("lol-uikit-themed-level-ring-v2").shadowRoot.querySelector("div");
    let rankBorder = regaliaCrest.shadowRoot.querySelector(".lol-regalia-ranked-border-container");
    let rankNumber = regaliaCrest.shadowRoot.querySelector(".lol-regalia-rank-division-wrapper");
    let rankBorderAnimate = regaliaCrest.shadowRoot.querySelector("uikit-video");
    let rankBorderWingAnimate = regaliaCrest.shadowRoot.querySelector("lol-uikit-lottie[class='regalia-crest-wing']");
    leverBorder.style.cssText = `
			background-image: var(--Border);
			display: block;
		`;
    utils.freezeProperties(leverBorder.style, ["backgroundImage", "display"]);
    rankBorder.style.display = "none";
    rankNumber.style.display = "none";
    rankBorderAnimate.style.display = "none";
    rankBorderWingAnimate.style.display = "none";
  };
  changeFriendBorder = (element) => {
    if (friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id")) && friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.border != null) {
      let regaliaCrest = element.shadowRoot.querySelector("lol-regalia-crest-v2-element");
      let leverBorder = regaliaCrest.shadowRoot.querySelector("lol-uikit-themed-level-ring-v2").shadowRoot.querySelector("div");
      let rankBorder = regaliaCrest.shadowRoot.querySelector(".lol-regalia-ranked-border-container");
      let rankNumber = regaliaCrest.shadowRoot.querySelector(".lol-regalia-rank-division-wrapper");
      let rankBorderAnimate = regaliaCrest.shadowRoot.querySelector("uikit-video");
      let rankBorderWingAnimate = regaliaCrest.shadowRoot.querySelector("lol-uikit-lottie[class='regalia-crest-wing']");
      leverBorder.style.cssText = `
				background-image: url(${friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.border});
				display: block;
			`;
      utils.freezeProperties(leverBorder.style, ["backgroundImage", "display"]);
      rankBorder.style.display = "none";
      rankNumber.style.display = "none";
      rankBorderAnimate.style.display = "none";
      rankBorderWingAnimate.style.display = "none";
    }
  };
  applyCustomBorder = async (element) => {
    if (element.getAttribute("summoner-id") == ElainaData.get("Summoner-ID")) {
      this.changeBorder(element);
      await utils.stop(1e3);
      this.changeBorder(element);
    } else {
      this.changeFriendBorder(element);
      await utils.stop(1e3);
      this.changeFriendBorder(element);
    }
  };
  async main() {
    observer.subscribeToElementCreation(`lol-regalia-hovercard-v2-element`, async (element) => {
      await this.applyCustomBorder(element);
    });
    observer.subscribeToElementCreation("lol-regalia-parties-v2-element", async (element) => {
      await this.applyCustomBorder(element);
    });
    observer.subscribeToElementCreation("lol-regalia-profile-v2-element", async (element) => {
      await this.applyCustomBorder(element);
    });
    observer.subscribeToElementCreation("lol-regalia-identity-customizer-element", async (element) => {
      await this.applyCustomBorder(element);
    });
  }
}
class CustomBanner {
  changeBanner = (banner) => {
    banner.src = `${iconFolder$1}Regalia-Banners/${ElainaData.get("CurrentBanner")}`;
    utils.freezeProperties(banner, ["src"]);
  };
  changeFriendBanner = (element, banner) => {
    if (friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id")) && friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.banner != null) {
      banner.src = `${friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.banner}`;
      utils.freezeProperties(banner, ["src"]);
    }
  };
  applyCustomBanner = async (element) => {
    let banner = element.shadowRoot.querySelector("lol-regalia-banner-v2-element").shadowRoot.querySelector(".regalia-banner-asset-static-image");
    if (element.getAttribute("summoner-id") == ElainaData.get("Summoner-ID")) {
      this.changeBanner(banner);
      await utils.stop(1e3);
      this.changeBanner(banner);
    } else {
      this.changeFriendBanner(element, banner);
      await utils.stop(1e3);
      this.changeFriendBanner(element, banner);
    }
  };
  async main() {
    observer.subscribeToElementCreation("lol-regalia-parties-v2-element", async (element) => {
      await this.applyCustomBanner(element);
    });
    observer.subscribeToElementCreation("lol-regalia-identity-customizer-element", async (element) => {
      await this.applyCustomBanner(element);
    });
    observer.subscribeToElementCreation("lol-regalia-profile-v2-element", async (element) => {
      await this.applyCustomBanner(element);
    });
  }
}
class CustomHoverCardBackdrop {
  changeHoverCardBackdrop = () => {
    let hoverCardBackdrop = document.querySelector("#hover-card-backdrop");
    if (hoverCardBackdrop) {
      hoverCardBackdrop.style.backgroundImage = "var(--Hover-card-backdrop)";
      utils.stop(100);
      if (hoverCardBackdrop.style.backgroundImage != "var(--Hover-card-backdrop)")
        this.changeHoverCardBackdrop();
    }
  };
  changeFriendHoverCardBackdrop = (hovercard) => {
    if (friendIconList.find((x) => x.summonerID == hovercard.getAttribute("summoner-id")) && friendIconList.find((x) => x.summonerID == hovercard.getAttribute("summoner-id"))?.icon.hoverCardBackdrop != null) {
      let hoverCardBackdrop = document.querySelector("#hover-card-backdrop");
      if (hoverCardBackdrop) {
        hoverCardBackdrop.style.backgroundImage = `url(${friendIconList.find((x) => x.summonerID == hovercard.getAttribute("summoner-id"))?.icon.hoverCardBackdrop})`;
      }
    }
  };
  changeFriendProfileBackground = (element) => {
    log$1(element.getAttribute("summoner-id"));
    if (friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id")) && friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.hoverCardBackdrop != null) {
      let profileBackground = document.querySelector(".style-profile-masked-image img");
      profileBackground.src = `${friendIconList.find((x) => x.summonerID == element.getAttribute("summoner-id"))?.icon.hoverCardBackdrop}`;
      profileBackground.style.height = "100%";
    }
  };
  applyCustomHoverCardBackdrop = async (element) => {
    await utils.stop(300);
    let hovercard = element.querySelector("lol-regalia-hovercard-v2-element");
    if (hovercard.getAttribute("summoner-id") == ElainaData.get("Summoner-ID")) {
      this.changeHoverCardBackdrop();
    } else {
      this.changeFriendHoverCardBackdrop(hovercard);
      await utils.stop(1e3);
      this.changeFriendHoverCardBackdrop(hovercard);
    }
  };
  applyCustomBackgroundFriendProfile = async (element) => {
    if (element.getAttribute("summoner-id") != ElainaData.get("Summoner-ID")) {
      this.changeFriendProfileBackground(element);
      await utils.stop(1e3);
      this.changeFriendProfileBackground(element);
    }
  };
  async main() {
    observer.subscribeToElementCreation("#lol-uikit-tooltip-root", async (element) => {
      await this.applyCustomHoverCardBackdrop(element);
    });
    observer.subscribeToElementCreation("lol-regalia-profile-v2-element", async (element) => {
      await this.applyCustomBackgroundFriendProfile(element);
    });
  }
}
class CustomGamemodeIcon {
  gameModeIcon_active(obj, name) {
    try {
      let a = document.querySelector(`${obj} lol-uikit-video-state[state='active'] lol-uikit-video`);
      a.setAttribute("src", `${iconFolder$1}gamemodes/${name}`);
      a.querySelector("video").setAttribute("src", `${iconFolder$1}gamemodes/${name}`);
    } catch {
    }
  }
  main = () => {
    observer.subscribeToElementCreation("lol-uikit-video-group", (element) => {
      this.gameModeIcon_active("div[data-game-mode='CLASSIC']", icdata$2["classic_video"]);
      this.gameModeIcon_active("div[data-game-mode='TFT']", icdata$2["tft_video"]);
      this.gameModeIcon_active("div[data-game-mode='ARAM']", icdata$2["aram_video"]);
      this.gameModeIcon_active("div[data-game-mode='CHERRY']", icdata$2["cherry_video"]);
      this.gameModeIcon_active("div[data-game-mode='BRAWL']", icdata$2["brawl_video"]);
      this.gameModeIcon_active('div[data-map-id="11"]', icdata$2["classic_video"]);
      this.gameModeIcon_active('div[data-map-id="12"]', icdata$2["aram_video"]);
      this.gameModeIcon_active("div[data-game-mode='PRACTICETOOL']", icdata$2["classic_video"]);
    });
  };
}
class CustomEmblemIcon {
  changeEmblemIcon = (element) => {
    element.setAttribute("src", `${iconFolder$1}${icdata$2["Honor"]}`);
    element.style.visibility = "visible";
    utils.freezeProperties(element, ["src"]);
  };
  main = () => {
    observer.subscribeToElementCreation(".style-profile-honor-icon-v3", (element) => {
      this.changeEmblemIcon(element);
    });
  };
}
class CustomLoadingIcon {
  storeLoadingIcon = () => {
    let storeInterval;
    observer.subscribeToElementCreation("#rcp-fe-lol-store-iframe", (element) => {
      log$1("Store page.");
      storeInterval = window.setInterval(() => {
        let storeIframe = element.querySelector("iframe");
        if (storeIframe) {
          let storeDoc = storeIframe.contentDocument || storeIframe.contentWindow.document;
          let loadingIcon = storeDoc.querySelector(".store-app-wrapper > .loading-spinner");
          if (loadingIcon) {
            loadingIcon.style.cssText = `
							width: 190px;
							height: 190px;
							background-image: unset;
							background-size: unset;
							content: url("${iconFolder$1}${icdata$2["Loading"]}");
							-webkit-animation-iteration-count: unset;
							-webkit-animation-duration: unset;
							-webkit-animation-timing-function: unset;
							animation-iteration-count: unset;
							animation-duration: unset;
							animation-timing-function: unset;
						`;
          }
        }
      }, 300);
    });
    observer.subscribeToElementDeletion("#rcp-fe-lol-store-iframe", () => {
      log$1("Store page deleted.");
      window.clearInterval(storeInterval);
    });
  };
  main() {
    this.storeLoadingIcon();
  }
}
class CustomIcon {
  main() {
    const customTickerIcon = new CustomTickerIcon();
    customTickerIcon.main();
    if (ElainaData.get("Custom-Avatar")) {
      customAvatar.main();
    }
    if (ElainaData.get("Custom-Border")) {
      const customBorder = new CustomBorder();
      customBorder.main();
    }
    if (ElainaData.get("Custom-Regalia-Banner")) {
      const customBanner = new CustomBanner();
      customBanner.main();
    }
    if (ElainaData.get("Custom-Hover-card-backdrop")) {
      const customHoverCardBackdrop = new CustomHoverCardBackdrop();
      customHoverCardBackdrop.main();
    }
    if (ElainaData.get("Custom-Gamemode-Icon")) {
      const customGamemodeIcon = new CustomGamemodeIcon();
      customGamemodeIcon.main();
    }
    if (ElainaData.get("Custom-Loading-Icon")) {
      const customLoadingIcon = new CustomLoadingIcon();
      customLoadingIcon.main();
    }
    if (ElainaData.get("Custom-Emblem")) {
      const customEmblemIcon = new CustomEmblemIcon();
      customEmblemIcon.main();
    }
  }
}

class HideFriendList {
  createSidebarBackground = () => {
    const sidebarBG = document.createElement("div");
    sidebarBG.setAttribute("class", "sidebar-background");
    const sideBar = document.querySelector(".rcp-fe-viewport-sidebar > .screen-root");
    sideBar?.prepend(sidebarBG);
  };
  createButton = () => {
    const friendsActionbar = document.querySelector("#rcp-fe-viewport-root");
    const buttonDiv = document.createElement("div");
    const button = document.createElement("img");
    buttonDiv.setAttribute("class", "hideFriendslist");
    buttonDiv.addEventListener("click", () => {
      if (ElainaData.get("HideFriendList")) {
        ElainaData.set("HideFriendList", false);
      } else {
        ElainaData.set("HideFriendList", true);
      }
      this.buttonShowHideFriendlist(ElainaData.get("HideFriendList"));
      this.showHideFriendslist(ElainaData.get("HideFriendList"));
    });
    friendsActionbar?.append(buttonDiv);
    buttonDiv.append(button);
  };
  buttonShowHideFriendlist = (hide) => {
    const buttonDiv = document.querySelector(".hideFriendslist");
    const button = document.querySelector(".hideFriendslist > img");
    if (!hide) {
      button?.setAttribute("src", `//plugins/${getThemeName()}/assets/icon/plugins-icons/next_button.png`);
      buttonDiv.style.cssText = `transform: translateX(0px);`;
    } else {
      buttonDiv.style.cssText = `transform: translateX(225px);`;
      button?.setAttribute("src", `//plugins/${getThemeName()}/assets/icon/plugins-icons/prev_button.png`);
    }
  };
  showHideFriendslist = (hide) => {
    const elements = [
      ".lol-social-lower-pane-container",
      ".sidebar-background",
      ".alpha-version-panel",
      "lol-parties-game-info-panel",
      ".clash-social-persistent.ember-view",
      ".watermark"
    ];
    let translateValue = hide ? "225px" : "0px";
    elements.forEach((element) => {
      if (document.querySelector(element)) {
        document.querySelector(element).style.cssText = `transform: translateX(${translateValue});`;
      } else {
        error(`Get error while changing style for ${element}, but it will not affect entire theme.`);
      }
    });
    this.centerViewport(hide);
  };
  centerViewport = (hide) => {
    if (!hide) {
      try {
        document.querySelector("#centerViewport")?.remove();
      } catch {
      }
      utils.addStyleWithID("centerViewport", `
                div[data-screen-name=social] > .social-plugin-home > .ember-view {
                    height: 100% !important;
                }
                .parties-game-type-select-wrapper.ember-view,
                .parties-custom-game-setup.ember-view ,
                .custom-game-list.ember-view,
                .v2-footer-component.ember-view,
                .parties-point-eligibility-custom.ember-view,
                .custom-game-teams.ember-view,
                .arrow-footer.ember-view > div,
                .parties-invite-dropzone,
                .party-members-container,
                .tft-cards-container,
                .tft-footer-container.ember-view,
                .multiteam-lobby-root__scrollable-wrapper,
                .career-postgame-progression-component, 
                .postgame-root-component .postgame-footer,
                .career-postgame-sub-navigation-component,
                .postgame-root-component .postgame-progression-lottie-outline,
                .scoreboard-root-content-container,
                .emote-wheel-wrapper-v2,
                .emote-root-component .nav-container,
                .emote-delete-slot,
                .emote-reaction-wrapper  {
                    transform: translateX(0px) !important;
                }
            `);
    } else {
      try {
        document.querySelector("#centerViewport")?.remove();
      } catch {
      }
      utils.addStyleWithID("centerViewport", `
                div[data-screen-name=social] > .social-plugin-home > .ember-view {
                    height: 0% !important;
                }
                .parties-game-type-select-wrapper.ember-view,
                .parties-custom-game-setup.ember-view ,
                .custom-game-list.ember-view,
                .v2-footer-component.ember-view,
                .parties-point-eligibility-custom.ember-view,
                .custom-game-teams.ember-view,
                .arrow-footer.ember-view > div,
                .parties-invite-dropzone,
                .party-members-container,
                .tft-cards-container,
                .tft-footer-container.ember-view,
                .multiteam-lobby-root__scrollable-wrapper,
                .career-postgame-progression-component, 
                .postgame-root-component .postgame-footer,
                .career-postgame-sub-navigation-component,
                .postgame-root-component .postgame-progression-lottie-outline,
                .scoreboard-root-content-container,
                .emote-wheel-wrapper-v2,
                .emote-root-component .nav-container,
                .emote-delete-slot,
                .emote-reaction-wrapper  {
                    transform: translateX(113px) !important;
                }
            `);
    }
  };
  showHideButton = () => {
    let pageListenner = async (node) => {
      const pagename = node.getAttribute("data-screen-name");
      const isOtherPage = !["rcp-fe-lol-champ-select"].includes(pagename);
      if (pagename === "rcp-fe-lol-champ-select") {
        try {
          let button = document.querySelector(".hideFriendslist");
          button.style.display = "none";
        } catch {
        }
      } else if (isOtherPage && document.querySelector(".hideFriendslist")) {
        try {
          let button = document.querySelector(".hideFriendslist");
          button.style.display = "block";
        } catch {
        }
      }
    };
    utils.mutationObserverAddCallback(pageListenner, ["screen-root"]);
  };
  main = () => {
    this.showHideButton();
    observer.subscribeToElementCreation(".actions-bar > .buttons", (element) => {
      if (document.querySelector(".sidebar-background"))
        return;
      try {
        let bg = document.getElementsByClassName("sidebar-background");
        if (bg.length > 1) {
          for (let i = 0; i < bg.length; i++) {
            bg[i].remove();
          }
        }
      } catch {
      }
      this.createSidebarBackground();
    });
    observer.subscribeToElementCreation(".sidebar-background", (element) => {
      if (document.querySelector(".hideFriendslist"))
        return;
      try {
        let button = document.getElementsByClassName("hideFriendslist");
        if (button.length > 1) {
          for (let i = 0; i < button.length; i++) {
            button[i].remove();
          }
        }
      } catch {
      }
      if (ElainaData.get("enable-hide-top-navbar-friendlist-button")) {
        this.createButton();
        this.buttonShowHideFriendlist(ElainaData.get("HideFriendList"));
        this.showHideFriendslist(ElainaData.get("HideFriendList"));
      }
    });
  };
}

let datapath$3 = `//plugins/${getThemeName()}/`;
let bgInterval;
const list = (await cdnImport(`${datapath$3}config/champsBgList.js`, "Can't import custom champion data")).default;
function updateDefaultSkinThumbnails(selector, img) {
  const elements = document.querySelectorAll(selector);
  elements.forEach((element) => {
    const defaultSkinThumbnail = element.querySelector("div");
    if (defaultSkinThumbnail && defaultSkinThumbnail.style.backgroundImage.includes("tile_0")) {
      defaultSkinThumbnail.style.backgroundImage = img;
    }
  });
}
if (ElainaData.get("custom-champs-image")) {
  for (let i = 0; i < list.length; i++) {
    utils.updateImageSrc(`/lol-game-data/assets/ASSETS/Characters/${list[i].default_name}/Skins/Base/${list[i].default_name}LoadScreen.jpg`, `${datapath$3}assets/champs/${list[i].image_preview}`);
    utils.updateImageSrc(`/lol-game-data/assets/ASSETS/Characters/${list[i].default_name}/Skins/Base/${list[i].default_name}LoadScreen_0.${list[i].second_default_name}.jpg`, `${datapath$3}assets/champs/${list[i].image_preview}`);
    utils.updateImageSrc(`/lol-game-data/assets/ASSETS/Characters/${list[i].default_name}/Skins/Base/Images/${list[i].default_name.toLowerCase()}_splash_centered_0.jpg`, `${datapath$3}assets/champs/${list[i].image}`);
    utils.updateImageSrc(`/lol-game-data/assets/ASSETS/Characters/${list[i].default_name}/Skins/Base/Images/${list[i].default_name}_splash_centered_0.${list[i].second_default_name}.jpg`, `${datapath$3}assets/champs/${list[i].image}`);
  }
  window.setInterval(() => {
    const thumbnails = document.getElementsByClassName("champion-thumbnail");
    const nameContainers = document.getElementsByClassName("champion-name-container");
    for (let i = 0; i < thumbnails.length; i++) {
      const nameContainer = nameContainers[i];
      if (!nameContainer)
        continue;
      const championNameElement = nameContainer.querySelector(".champion-name");
      if (!championNameElement)
        continue;
      const cleanName = championNameElement.innerText.replace(/\s+/g, "").toLowerCase();
      const champData = list.find(
        (champ) => cleanName === champ.default_name.replace(/\s+/g, "").toLowerCase() || cleanName === champ.replace_name.replace(/\s+/g, "").toLowerCase()
      );
      if (champData) {
        if (!nameContainer.querySelector("#champion-name-replace")) {
          let newName = document.createElement("p");
          newName.classList.add("champion-name");
          newName.id = "champion-name-replace";
          newName.innerText = champData.replace_name;
          nameContainer.append(newName);
          championNameElement.style.display = "none";
          log$1(`Replaced ${champData.default_name} with ${champData.replace_name}`);
        }
      } else {
        const replacedName = nameContainer.querySelector("#champion-name-replace");
        if (replacedName) {
          championNameElement.style.removeProperty("display");
          replacedName.remove();
          log$1(`Restored ${championNameElement.innerText}`);
        }
      }
    }
    const champSetRow = document.querySelectorAll(".champion-set-row .champion-border");
    champSetRow.forEach((border) => {
      const img = border.querySelector("img");
      if (!img)
        return;
      const champData = list.find(
        (champ) => img.getAttribute("src")?.includes(champ.default_icon_id.toString())
      );
      if (champData) {
        img.setAttribute("src", `${datapath$3}assets/champs/${champData.image_thumbnail}`);
      }
    });
    const champSelectList = document.querySelectorAll(".champion-grid-champion-thumbnail");
    champSelectList.forEach((thumbnail) => {
      const img = thumbnail.querySelector("img");
      if (!img)
        return;
      const champData = list.find(
        (champ) => img.getAttribute("src")?.includes(champ.default_icon_id.toString())
      );
      if (champData) {
        img.setAttribute("src", `${datapath$3}assets/champs/${champData.image_thumbnail}`);
      }
    });
  }, 100);
  observer.subscribeToElementCreation(".lockup-champion-name", (element) => {
    bgInterval = window.setInterval(() => {
      for (let j = 0; j < list.length; j++) {
        if (element.textContent.replace(/\n\s*/g, "") == list[j]["default_name"] || element.textContent.replace(/\n\s*/g, "") == list[j]["replace_name"]) {
          element.textContent = list[j]["replace_name"];
          element.parentNode.querySelector(".lockup-champion-title").textContent = list[j]["replace_sub_name"];
          let overview = document.querySelector("lol-uikit-section[section-id='cdp_overview'] .cdp-backdrop-img");
          if (overview) {
            let bio = document.querySelector(".cdp-overview-short-bio");
            if (bio && list[j]["lore"] != "") {
              bio.innerHTML = list[j]["lore"];
            }
            overview.style.cssText = `left: ${list[j]["css-left"]}`;
          }
          let mastery = document.querySelector("lol-uikit-section[section-id='cdp_mastery'] .cdp-backdrop-img");
          if (mastery) {
            mastery.style.cssText = `left: ${list[j]["css-left"]}`;
          }
          let progression = document.querySelector("lol-uikit-section[section-id='cdp_progression'] .cdp-backdrop-img");
          if (progression) {
            progression.style.cssText = `left: ${list[j]["css-left"]}`;
          }
          let skinName = document.querySelector(".champion-skin-name.skin-name");
          if (document.querySelector(".cdp-skins-section.ember-view > lol-uikit-section-controller[selected-item='skin_0']")) {
            if (skinName)
              skinName.textContent = list[j]["replace_name"];
          }
          updateDefaultSkinThumbnails(".carousel-track-container .buffer-wrapper", `url(${datapath$3}assets/champs/${list[j]["image_thumbnail"]})`);
          updateDefaultSkinThumbnails(".carousel-track-container .thumbnail-wrapper", `url(${datapath$3}assets/champs/${list[j]["image_thumbnail"]})`);
        }
      }
    }, 100);
  });
  observer.subscribeToElementDeletion(".lockup-champion-name", (element) => {
    window.clearInterval(bgInterval);
    log$1("cleared Interval!");
  });
}

observer.subscribeToElementCreation(".parallax-layer-container", (element) => element.style.backgroundImage = "");
class ApplyUI {
  main = async () => {
    const homePage = new HomePage();
    homePage.main();
    if (ElainaData.get("aram-only")) {
      const aramOnlyMode = new AramOnlyMode();
      aramOnlyMode.removeOtherGamemode();
      aramOnlyMode.removeOtherCustomGamemode();
    }
    const customProfile = new CustomProfile();
    customProfile.customBagde();
    if (ElainaData.get("invisible_banner")) {
      customProfile.invisibleBanner();
    }
    if (ElainaData.get("Custom-profile-hover")) {
      if (ElainaData.get("Custom-mastery-score"))
        customProfile.customMasteryScore();
      if (ElainaData.get("Custom-challenge-crystal"))
        customProfile.customChallengeCrystal();
      if (ElainaData.get("Custom-rank")) {
        window.setTimeout(async () => {
          customProfile.customRank();
          window.customRank = customProfile.customRank;
        }, 1e4);
      }
    }
    if (ElainaData.get("Custom-Rank-Name"))
      customProfile.CustomProfileRankName();
    if (ElainaData.get("Runes-BG")) {
      const customRunesBackground = new CustomRunesBackground();
      customRunesBackground.removeOtherImage();
      customRunesBackground.changeRunesBackground();
    }
    if (ElainaData.get("new-gamesearch-queue")) {
      const customgameSearchCard = new CustomGameSearchCard();
      customgameSearchCard.restyleGamesearchCard();
    }
    if (ElainaData.get("settings-dialogs-transparent")) {
      const transparentSettingsDialogs = new TransparentSettingsDialogs();
      transparentSettingsDialogs.applyStyle();
    }
    if (ElainaData.get("Custom-Icon")) {
      const customIcon = new CustomIcon();
      customIcon.main();
    }
    const hideFriendslist = new HideFriendList();
    hideFriendslist.main();
  };
}

let filtersData = (await cdnImport(`//plugins/${getThemeName()}/config/filters.js`, "Can't import filters data")).default;
class Filters {
  filtersDataMap = {
    "rcp-fe-lol-yourshop": "Yourshop",
    "rcp-fe-lol-home-main": "Homepage",
    "rcp-fe-lol-activity-center-main": "Homepage",
    "rcp-fe-lol-champ-select": "Champ-select",
    "rcp-fe-lol-store": "Store",
    "rcp-fe-lol-collections": "Collections",
    "rcp-fe-lol-profiles-main": "Profiles",
    "rcp-fe-lol-parties": "Parties",
    "rcp-fe-lol-loot": "Loot",
    "rcp-fe-lol-clash-full": "Clash",
    "rcp-fe-lol-postgame": "Postgame",
    "rcp-fe-lol-event-hub": "EventShop",
    "rcp-fe-lol-tft": "TFT"
  };
  addFilterCss = () => {
    utils.addStyle(
      /*css*/
      `
			:root {
				--play-button-filter: ${filtersData["PlayButton"]};
				--find-match-button: ${filtersData["find-match-button"]};
				--PartiesStatusCard: ${filtersData["PartiesStatusCard"]};
			}
		`
    );
  };
  addBackgroundFilter = async (node) => {
    let pagename = "";
    let previous_page = "";
    const elainaBg = document.getElementById("elaina-bg");
    const elainaStaticBg = document.getElementById("elaina-static-bg");
    const brightness_modifiers = Object.keys(this.filtersDataMap);
    pagename = node?.getAttribute("data-screen-name");
    log$1(`%c${pagename}`, "color: #e4c2b3");
    if (elainaBg && elainaStaticBg) {
      if (this.filtersDataMap[pagename]) {
        elainaBg.style.filter = filtersData[this.filtersDataMap[pagename]];
        elainaStaticBg.style.filter = filtersData[this.filtersDataMap[pagename]];
      } else if (brightness_modifiers.indexOf(previous_page) !== -1) {
        elainaBg.style.filter = filtersData["Homepage"];
        elainaStaticBg.style.filter = filtersData["Homepage"];
      }
      if (previous_page !== pagename) {
        previous_page = pagename;
      }
    } else {
      log$1(`Cannot set the filter`);
    }
  };
  main = () => {
    this.addFilterCss();
    utils.mutationObserverAddCallback(this.addBackgroundFilter, ["screen-root"]);
    utils.subscribe_endpoint("/lol-gameflow/v1/gameflow-phase", (message) => {
      let phase = JSON.parse(message["data"])[2]["data"];
      if (phase == "GameStart" || phase == "InProgress") {
        const elainaBg = document.getElementById("elaina-bg");
        elainaBg.style.filter = filtersData["Gamestart"];
      }
    });
  };
}

let icdata$1 = (await import(`//plugins/${getThemeName()}/config/icons.js`)).default;
let datapath$2 = `//plugins/${getThemeName()}/`;
let iconFolder = `${datapath$2}assets/icon/`;
let bgFolder = `${datapath$2}assets/backgrounds/`;
class AddCss {
  cssVar = () => {
    utils.addStyle(
      /*css*/
      `
			:root {
				--classic_def: url("${iconFolder}gamemodes/${icdata$1["classic_def"]}");
				--classic_act: url("${iconFolder}gamemodes/${icdata$1["classic_act"]}");
				--aram_def: url("${iconFolder}gamemodes/${icdata$1["aram_def"]}");
				--aram_act: url("${iconFolder}gamemodes/${icdata$1["aram_act"]}");
				--tft_def: url("${iconFolder}gamemodes/${icdata$1["tft_def"]}");
				--tft_act: url("${iconFolder}gamemodes/${icdata$1["tft_act"]}");
				--cherry_def: url("${iconFolder}gamemodes/${icdata$1["cherry_def"]}");
				--cherry_act: url("${iconFolder}gamemodes/${icdata$1["cherry_act"]}");
				--brawl_def: url("${iconFolder}gamemodes/${icdata$1["brawl_def"]}");
				--brawl_act: url("${iconFolder}gamemodes/${icdata$1["brawl_act"]}");

				--pri8000: url("${bgFolder}runes/${icdata$1["Precision"]}");
				--pri8100: url("${bgFolder}runes/${icdata$1["Domination"]}");
				--pri8200: url("${bgFolder}runes/${icdata$1["Sorcery"]}");
				--pri8300: url("${bgFolder}runes/${icdata$1["Inspiration"]}");
				--pri8400: url("${bgFolder}runes/${icdata$1["Resolve"]}");

				--Loading: url("${iconFolder}${icdata$1["Loading"]}");
				--Avatar: url("${iconFolder}${icdata$1["Avatar"]}");
				--RP-Icon: url("${iconFolder}${icdata$1["RP-icon"]}");
				--BE-Icon: url("${iconFolder}${icdata$1["BE-icon"]}");
				--Rank-Icon: url("${iconFolder}${icdata$1["Rank-icon"]}");
				--Clash-banner: url("${iconFolder}${icdata$1["Class-banner"]}");
				--Ticker: url("${iconFolder}${icdata$1["Ticker"]}");
				--Trophy: url("${iconFolder}${icdata$1["Trophy"]}");
				--Border: url("${iconFolder}${icdata$1["Border"]}");
				--ElainaFly: url("${iconFolder}${icdata$1["Animation-logo"]}");
				--ElainaStatic: url("${iconFolder}${icdata$1["Static-logo"]}");
				--Hover-card-backdrop: url("${iconFolder}${icdata$1["Hover-card"]}");
			}
		`
    );
  };
  mainThemeCss = () => {
    utils.addStyle(
      `
			@import url("${datapath$2}assets/styles/themes/elaina.css");
			@font-face {
				font-family: 'Elaina';
				src: url('${datapath$2}assets/fonts/beaufortforlol-bold.ttf')
			}`
    );
  };
  componentsCss = () => {
    let cssImports = "";
    let addonCssList = {
      "componentsCss": [
        {
          key: "hide-vertical-lines",
          css: "hide-vertical-lines.css",
          altCss: "null.css"
        },
        {
          key: "aram-only",
          css: "aram-only.css",
          altCss: "null.css"
        },
        {
          key: "hide-champions-splash-art",
          css: "hide-champs-splash-art.css",
          altCss: "null.css"
        },
        {
          key: "hide-profile-background",
          css: "hide-profile-background.css",
          altCss: "null.css"
        },
        {
          key: "animate-loading",
          css: "animate-loading-screen.css",
          altCss: "static-loading-screen.css"
        },
        {
          key: "custom-navbar-css",
          css: "customNavbar.css",
          altCss: "null.css"
        },
        {
          key: "lobby-transparent-filter",
          css: "lobby-transparent-filter.css",
          altCss: "null.css"
        },
        {
          key: "sidebar-transparent",
          css: "sidebar-transparent.css",
          altCss: "sidebar-color.css"
        }
      ],
      "iconCss": [
        {
          key: "Custom-Avatar",
          css: "avatar.css",
          altCss: "null.css"
        },
        {
          key: "Custom-RP-Icon",
          css: "riotpoint.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Clash-banner",
          css: "clashbanner.css",
          altCss: "null.css"
        },
        {
          key: "Custom-BE-Icon",
          css: "blueessence.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Rank-Icon",
          css: "rank.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Emblem",
          css: "emblem.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Ticker",
          css: "ticker.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Trophy",
          css: "trophy.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Gamemode-Icon",
          css: "gamemodes.css",
          altCss: "null.css"
        },
        {
          key: "Custom-Loading-Icon",
          css: "loadingIcon.css",
          altCss: "null.css"
        }
      ]
    };
    for (const groupKey in addonCssList) {
      addonCssList[groupKey].forEach(({ key, css, altCss }) => {
        let cssPath = ElainaData.get(key) ? css : altCss;
        if (cssPath && groupKey == "iconCss" && ElainaData.get("Custom-Icon") || cssPath && groupKey == "componentsCss") {
          cssImports += `@import url("${datapath$2}assets/styles/components/${cssPath}");
`;
        }
      });
    }
    utils.addStyle(cssImports);
  };
  customFont = () => {
    utils.addFont(`${datapath$2}assets/fonts/${ElainaData.get("CurrentFont")}`, "Custom-font", "Custom");
  };
  customCursor = () => {
    utils.CustomCursor(`url("${iconFolder}${icdata$1["Mouse-cursor"]}")`, `@import url("${datapath$2}assets/styles/components/cursor.css")`);
  };
  customNicknameColor = () => {
    utils.addStyleWithID(
      "nickname-color-css",
      /*css*/
      `
			span.player-name__force-locale-text-direction, #nickname-color-preview {
				color: ${ElainaData.get("nickname-color-with-opacity")};
			}
		`
    );
  };
}
class LoadCss {
  main = () => {
    const addCss = new AddCss();
    addCss.mainThemeCss();
    addCss.componentsCss();
    addCss.cssVar();
    if (ElainaData.get("Custom-Font"))
      addCss.customFont();
    if (ElainaData.get("Custom-Cursor"))
      addCss.customCursor();
    if (ElainaData.get("change-nickname-color"))
      addCss.customNicknameColor();
  };
}

var commonjsGlobal = typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : typeof global !== 'undefined' ? global : typeof self !== 'undefined' ? self : {};

var lib = {};

var core = {};

(function (exports) {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.h = exports._render = exports.hydrate = exports.render = exports.appendChildren = exports.strToHash = exports.removeAllChildNodes = exports.tick = exports.isSSR = void 0;

	const isSSR = () => typeof _nano !== 'undefined' && _nano.isSSR === true;
	exports.isSSR = isSSR;
	/** Creates a new Microtask using Promise() */
	exports.tick = Promise.prototype.then.bind(Promise.resolve());
	const removeAllChildNodes = (parent) => {
	    while (parent.firstChild) {
	        parent.removeChild(parent.firstChild);
	    }
	};
	exports.removeAllChildNodes = removeAllChildNodes;
	// https://stackoverflow.com/a/7616484/12656855
	const strToHash = (s) => {
	    let hash = 0;
	    for (let i = 0; i < s.length; i++) {
	        const chr = s.charCodeAt(i);
	        hash = (hash << 5) - hash + chr;
	        hash |= 0; // Convert to 32bit integer
	    }
	    return Math.abs(hash).toString(32);
	};
	exports.strToHash = strToHash;
	const appendChildren = (element, children, escape = true) => {
	    // if the child is an html element
	    if (!Array.isArray(children)) {
	        (0, exports.appendChildren)(element, [children], escape);
	        return;
	    }
	    // htmlCollection to array
	    if (typeof children === 'object')
	        children = Array.prototype.slice.call(children);
	    children.forEach(child => {
	        // if child is an array of children, append them instead
	        if (Array.isArray(child))
	            (0, exports.appendChildren)(element, child, escape);
	        else {
	            // render the component
	            const c = (0, exports._render)(child);
	            if (typeof c !== 'undefined') {
	                // if c is an array of children, append them instead
	                if (Array.isArray(c))
	                    (0, exports.appendChildren)(element, c, escape);
	                // apply the component to parent element
	                else {
	                    if ((0, exports.isSSR)() && !escape)
	                        element.appendChild(c.nodeType == null ? c.toString() : c);
	                    else
	                        element.appendChild(c.nodeType == null ? document.createTextNode(c.toString()) : c);
	                }
	            }
	        }
	    });
	};
	exports.appendChildren = appendChildren;
	/**
	 * A simple component for rendering SVGs
	 */
	const SVG = (props) => {
	    const child = props.children[0];
	    const attrs = child.attributes;
	    if ((0, exports.isSSR)())
	        return child;
	    const svg = hNS('svg');
	    for (let i = attrs.length - 1; i >= 0; i--) {
	        svg.setAttribute(attrs[i].name, attrs[i].value);
	    }
	    svg.innerHTML = child.innerHTML;
	    return svg;
	};
	/** Returns the populated parent if available else  one child or an array of children */
	const render = (component, parent = null, removeChildNodes = true) => {
	    let el = (0, exports._render)(component);
	    if (Array.isArray(el)) {
	        el = el.map(e => (0, exports._render)(e));
	        if (el.length === 1)
	            el = el[0];
	    }
	    if (parent) {
	        if (removeChildNodes)
	            (0, exports.removeAllChildNodes)(parent);
	        // if parent and child are the same, we replace the parent instead of appending to it
	        if (el && parent.id && parent.id === el.id && parent.parentElement) {
	            parent.parentElement.replaceChild(el, parent);
	        }
	        else {
	            // append element(s) to the parent
	            if (Array.isArray(el))
	                el.forEach((e) => {
	                    (0, exports.appendChildren)(parent, (0, exports._render)(e));
	                    //parent.appendChild(_render(e))
	                });
	            else
	                (0, exports.appendChildren)(parent, (0, exports._render)(el));
	        }
	        return parent;
	    }
	    // returning one child or an array of children
	    else {
	        if ((0, exports.isSSR)() && !Array.isArray(el))
	            return [el];
	        return el;
	    }
	};
	exports.render = render;
	exports.hydrate = exports.render;
	const _render = (comp) => {
	    // null, false, undefined
	    if (comp === null || comp === false || typeof comp === 'undefined')
	        return [];
	    // string, number
	    if (typeof comp === 'string' || typeof comp === 'number')
	        return comp.toString();
	    // SVGElement
	    if (comp.tagName && comp.tagName.toLowerCase() === 'svg')
	        return SVG({ children: [comp] });
	    // HTMLElement
	    if (comp.tagName)
	        return comp;
	    // TEXTNode (Node.TEXT_NODE === 3)
	    if (comp && comp.nodeType === 3)
	        return comp;
	    // Class Component
	    if (comp && comp.component && comp.component.isClass)
	        return renderClassComponent(comp);
	    // Class Component (Uninitialized)
	    if (comp.isClass)
	        return renderClassComponent({ component: comp, props: {} });
	    // Functional Component
	    if (comp.component && typeof comp.component === 'function')
	        return renderFunctionalComponent(comp);
	    // Array (render each child and return the array) (is probably a fragment)
	    if (Array.isArray(comp))
	        return comp.map(c => (0, exports._render)(c)).flat();
	    // function
	    if (typeof comp === 'function' && !comp.isClass)
	        return (0, exports._render)(comp());
	    // if component is a HTMLElement (rare case)
	    if (comp.component && comp.component.tagName && typeof comp.component.tagName === 'string')
	        return (0, exports._render)(comp.component);
	    // (rare case)
	    if (Array.isArray(comp.component))
	        return (0, exports._render)(comp.component);
	    // (rare case)
	    if (comp.component)
	        return (0, exports._render)(comp.component);
	    // object
	    if (typeof comp === 'object')
	        return [];
	    console.warn('Something unexpected happened with:', comp);
	};
	exports._render = _render;
	const renderFunctionalComponent = (fncComp) => {
	    const { component, props } = fncComp;
	    return (0, exports._render)(component(props));
	};
	const renderClassComponent = (classComp) => {
	    const { component, props } = classComp;
	    // calc hash
	    const hash = (0, exports.strToHash)(component.toString());
	    // make hash accessible in constructor, without passing it to it
	    component.prototype._getHash = () => hash;
	    const Component = new component(props);
	    if (!(0, exports.isSSR)())
	        Component.willMount();
	    let el = Component.render();
	    el = (0, exports._render)(el);
	    Component.elements = el;
	    // pass the component instance as ref
	    if (props && props.ref)
	        props.ref(Component);
	    if (!(0, exports.isSSR)())
	        (0, exports.tick)(() => {
	            Component._didMount();
	        });
	    return el;
	};
	const hNS = (tag) => document.createElementNS('http://www.w3.org/2000/svg', tag);
	// https://stackoverflow.com/a/42405694/12656855
	const h = (tagNameOrComponent, props = {}, ...children) => {
	    // if children is passed as props, merge with ...children
	    if (props && props.children) {
	        if (Array.isArray(children)) {
	            if (Array.isArray(props.children))
	                children = [...props.children, ...children];
	            else
	                children.push(props.children);
	        }
	        else {
	            if (Array.isArray(props.children))
	                children = props.children;
	            else
	                children = [props.children];
	        }
	    }
	    // render WebComponent in SSR
	    if ((0, exports.isSSR)() && _nano.ssrTricks.isWebComponent(tagNameOrComponent)) {
	        const element = _nano.ssrTricks.renderWebComponent(tagNameOrComponent, props, children, exports._render);
	        if (element === null)
	            return `ERROR: "<${tagNameOrComponent} />"`;
	        else
	            return element;
	    }
	    // if tagNameOrComponent is a component
	    if (typeof tagNameOrComponent !== 'string')
	        return { component: tagNameOrComponent, props: Object.assign(Object.assign({}, props), { children: children }) };
	    // custom message if document is not defined in SSR
	    try {
	        if ((0, exports.isSSR)() && typeof tagNameOrComponent === 'string' && !document)
	            throw new Error('document is not defined');
	    }
	    catch (err) {
	        console.log('ERROR:', err.message, '\n > Please read: https://github.com/nanojsx/nano/issues/106');
	    }
	    let ref;
	    const element = tagNameOrComponent === 'svg'
	        ? hNS('svg')
	        : document.createElement(tagNameOrComponent);
	    // check if the element includes the event (for example 'oninput')
	    const isEvent = (el, p) => {
	        // check if the event begins with 'on'
	        if (0 !== p.indexOf('on'))
	            return false;
	        // we return true if SSR, since otherwise it will get rendered
	        if (el._ssr)
	            return true;
	        // check if the event is present in the element as object (null) or as function
	        return typeof el[p] === 'object' || typeof el[p] === 'function';
	    };
	    for (const p in props) {
	        // https://stackoverflow.com/a/45205645/12656855
	        // style object to style string
	        if (p === 'style' && typeof props[p] === 'object') {
	            const styles = Object.keys(props[p])
	                .map(k => `${k}:${props[p][k]}`)
	                .join(';')
	                .replace(/[A-Z]/g, match => `-${match.toLowerCase()}`);
	            props[p] = `${styles};`;
	        }
	        // handel ref
	        if (p === 'ref')
	            ref = props[p];
	        // handle events
	        else if (isEvent(element, p.toLowerCase()))
	            element.addEventListener(p.toLowerCase().substring(2), (e) => props[p](e));
	        // dangerouslySetInnerHTML
	        else if (p === 'dangerouslySetInnerHTML' && props[p].__html) {
	            if (!(0, exports.isSSR)()) {
	                const fragment = document.createElement('fragment');
	                fragment.innerHTML = props[p].__html;
	                element.appendChild(fragment);
	            }
	            else {
	                element.innerHTML = props[p].__html;
	            }
	        }
	        // modern dangerouslySetInnerHTML
	        else if (p === 'innerHTML' && props[p].__dangerousHtml) {
	            if (!(0, exports.isSSR)()) {
	                const fragment = document.createElement('fragment');
	                fragment.innerHTML = props[p].__dangerousHtml;
	                element.appendChild(fragment);
	            }
	            else {
	                element.innerHTML = props[p].__dangerousHtml;
	            }
	        }
	        // className
	        else if (/^className$/i.test(p))
	            element.setAttribute('class', props[p]);
	        // setAttribute
	        else if (typeof props[p] !== 'undefined')
	            element.setAttribute(p, props[p]);
	    }
	    // these tags should not be escaped by default (in ssr)
	    const escape = !['noscript', 'script', 'style'].includes(tagNameOrComponent);
	    (0, exports.appendChildren)(element, children, escape);
	    if (ref)
	        ref(element);
	    return element;
	};
	exports.h = h;
	
} (core));

var component = {};

var helpers = {};

var version = {};

Object.defineProperty(version, "__esModule", { value: true });
version.VERSION = void 0;
// THIS IS AN AUTOGENERATED FILE. DO NOT EDIT THIS FILE DIRECTLY.
version.VERSION = '0.1.0';

Object.defineProperty(helpers, "__esModule", { value: true });
helpers.printVersion = helpers.escapeHtml = helpers.onNodeRemove = helpers.detectSSR = helpers.nodeToString = helpers.task = void 0;
const version_js_1 = version;
/** Creates a new Task using setTimeout() */
const task = (task) => setTimeout(task, 0);
helpers.task = task;
const nodeToString = (node) => {
    const tmpNode = document.createElement('div');
    tmpNode.appendChild(node.cloneNode(true));
    return tmpNode.innerHTML;
};
helpers.nodeToString = nodeToString;
const detectSSR = () => {
    // @ts-ignore
    const isDeno = typeof Deno !== 'undefined';
    const hasWindow = typeof window !== 'undefined' ? true : false;
    return (typeof _nano !== 'undefined' && _nano.isSSR) || isDeno || !hasWindow;
};
helpers.detectSSR = detectSSR;
function isDescendant(desc, root) {
    // @ts-ignore
    return !!desc && (desc === root || isDescendant(desc.parentNode, root));
}
// https://developer.mozilla.org/en-US/docs/Web/API/MutationObserver
const onNodeRemove = (element, callback) => {
    let observer = new MutationObserver(mutationsList => {
        mutationsList.forEach(mutation => {
            mutation.removedNodes.forEach(removed => {
                if (isDescendant(element, removed)) {
                    callback();
                    if (observer) {
                        // allow garbage collection
                        observer.disconnect();
                        // @ts-ignore
                        observer = undefined;
                    }
                }
            });
        });
    });
    observer.observe(document, {
        childList: true,
        subtree: true
    });
    return observer;
};
helpers.onNodeRemove = onNodeRemove;
// https://stackoverflow.com/a/6234804
const escapeHtml = (unsafe) => {
    if (unsafe && typeof unsafe === 'string')
        return unsafe
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    return unsafe;
};
helpers.escapeHtml = escapeHtml;
const printVersion = () => {
    const info = `Powered by nano JSX v${version_js_1.VERSION}`;
    console.log(`%c %c %c %c %c ${info} %c http://nanojsx.io`, 'background: #ff0000', 'background: #ffff00', 'background: #00ff00', 'background: #00ffff', 'color: #fff; background: #000000;', 'background: none');
};
helpers.printVersion = printVersion;

var state = {};

(function (exports) {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports._clearState = exports._state = void 0;
	/** Holds the state of the whole application. */
	exports._state = new Map();
	/** Clears the state of the whole application. */
	const _clearState = () => {
	    exports._state.clear();
	};
	exports._clearState = _clearState;
	
} (state));

Object.defineProperty(component, "__esModule", { value: true });
component.Component = void 0;
const helpers_js_1$1 = helpers;
const core_js_1$a = core;
const state_js_1 = state;
class Component {
    constructor(props) {
        this._elements = [];
        this._skipUnmount = false;
        this._hasUnmounted = false;
        this.props = props || {};
        this.id = this._getHash();
    }
    static get isClass() {
        return true;
    }
    get isClass() {
        return true;
    }
    setState(state, shouldUpdate = false) {
        const isObject = typeof state === 'object' && state !== null;
        // if state is an object, we merge the objects
        if (isObject && this.state !== undefined)
            this.state = Object.assign(Object.assign({}, this.state), state);
        // else, we just overwrite it
        else
            this.state = state;
        if (shouldUpdate)
            this.update();
    }
    set state(state) {
        state_js_1._state.set(this.id, state);
    }
    get state() {
        return state_js_1._state.get(this.id);
    }
    set initState(state) {
        if (this.state === undefined)
            this.state = state;
    }
    /** Returns all currently rendered node elements */
    get elements() {
        return this._elements || [];
    }
    set elements(elements) {
        if (!Array.isArray(elements))
            elements = [elements];
        elements.forEach(element => {
            this._elements.push(element);
        });
    }
    _addNodeRemoveListener() {
        // check if didUnmount is unused
        if (/^[^{]+{\s+}$/gm.test(this.didUnmount.toString()))
            return;
        // listen if the root elements gets removed
        (0, helpers_js_1$1.onNodeRemove)(this.elements[0], () => {
            if (!this._skipUnmount)
                this._didUnmount();
        });
    }
    // @ts-ignore
    _didMount() {
        this._addNodeRemoveListener();
        this.didMount();
    }
    _willUpdate() {
        this.willUpdate();
    }
    _didUpdate() {
        this.didUpdate();
    }
    _didUnmount() {
        if (this._hasUnmounted)
            return;
        this.didUnmount();
        this._hasUnmounted = true;
    }
    willMount() { }
    didMount() { }
    willUpdate() { }
    didUpdate() { }
    didUnmount() { }
    render(_update) { }
    /** Will forceRender the component */
    update(update) {
        this._skipUnmount = true;
        this._willUpdate();
        // get all current rendered node elements
        const oldElements = [...this.elements];
        // clear
        this._elements = [];
        let el = this.render(update);
        el = (0, core_js_1$a._render)(el);
        this.elements = el;
        // console.log('old: ', oldElements)
        // console.log('new: ', this.elements)
        // get valid parent node
        const parent = oldElements[0].parentElement;
        // make sure we have a parent
        if (!parent)
            console.warn('Component needs a parent element to get updated!');
        // add all new node elements
        this.elements.forEach((child) => {
            if (parent)
                parent.insertBefore(child, oldElements[0]);
        });
        // remove all elements
        oldElements.forEach((child) => {
            // wee keep the element if it is the same, for example if passed as a child
            if (!this.elements.includes(child)) {
                child.remove();
                // @ts-ignore
                child = null;
            }
        });
        // listen for node removal
        this._addNodeRemoveListener();
        // @ts-ignore
        (0, core_js_1$a.tick)(() => {
            this._skipUnmount = false;
            if (!this.elements[0].isConnected)
                this._didUnmount();
            else
                this._didUpdate();
        });
    }
    _getHash() { }
}
component.Component = Component;

var components = {};

var helmet = {};

Object.defineProperty(helmet, "__esModule", { value: true });
helmet.Helmet = void 0;
const component_js_1$5 = component;
const core_js_1$9 = core;
class Attributes extends Map {
    toString() {
        let string = '';
        for (const [key, value] of this)
            string += ` ${key}="${value}"`;
        return string.trim();
    }
}
class Helmet extends component_js_1$5.Component {
    static SSR(body) {
        var _a, _b;
        const reg = /(<helmet\b[^>]*>)((.|\r|\n)*?)(<\/helmet>)/gm;
        // collect all elements
        const head = [];
        const footer = [];
        const attributes = {
            html: new Attributes(),
            body: new Attributes()
        };
        // get what's in the head
        if (typeof document !== 'undefined' && document.head) {
            let children = [];
            children = [].slice.call(document.head.children);
            for (let i = 0; i < children.length; i++) {
                // check if the same element already exists
                if (head.indexOf(children[i]) === -1) {
                    head.push(children[i]);
                }
            }
        }
        let result;
        while ((result = reg.exec(body)) !== null) {
            const first = result[1];
            let second = result[2];
            const regHTML = /<html\s([^>]+)><\/html>/gm;
            const regBody = /<body\s([^>]+)><\/body>/gm;
            const regAttr = /(\w+)="([^"]+)"/gm;
            let res = null;
            // extract html attributes
            (_a = body.match(regHTML)) === null || _a === void 0 ? void 0 : _a.forEach(h => {
                second = second.replace(h, '');
                while ((res = regAttr.exec(h)) !== null) {
                    attributes.html.set(res[1], res[2]);
                }
            });
            // extract body attributes
            (_b = body.match(regBody)) === null || _b === void 0 ? void 0 : _b.forEach(b => {
                second = second.replace(b, '');
                while ((res = regAttr.exec(b)) !== null) {
                    attributes.body.set(res[1], res[2]);
                }
            });
            const toHead = first.includes('data-placement="head"');
            // do not add an element if it already exists
            if (toHead && !head.includes(second))
                head.push(second);
            else if (!toHead && !footer.includes(second))
                footer.push(second);
        }
        // clean the body from all matches
        const cleanBody = body.replace(reg, '');
        return {
            body: cleanBody,
            head: head,
            footer: footer,
            attributes
        };
    }
    didMount() {
        this.props.children.forEach((element) => {
            var _a, _b, _c, _d;
            // return if it is not an html element
            if (!(element instanceof HTMLElement))
                return;
            const parent = this.props.footer ? document.body : document.head;
            const tag = element.tagName;
            let attrs = [];
            // get the inner text
            attrs.push(element.innerText);
            // get all attributes
            for (let attr = 0; attr < element.attributes.length; attr++) {
                attrs.push((_a = element.attributes.item(attr)) === null || _a === void 0 ? void 0 : _a.name.toLowerCase());
                attrs.push((_b = element.attributes.item(attr)) === null || _b === void 0 ? void 0 : _b.value.toLowerCase());
            }
            // handle special tags
            if (tag === 'HTML' || tag === 'BODY') {
                const htmlTag = document.getElementsByTagName(tag)[0];
                for (let attr = 1; attr < attrs.length; attr += 2) {
                    htmlTag.setAttribute(attrs[attr], attrs[attr + 1]);
                }
                return;
            }
            else if (tag === 'TITLE') {
                const titleTags = document.getElementsByTagName('TITLE');
                if (titleTags.length > 0) {
                    const e = element;
                    titleTags[0].text = e.text;
                }
                else {
                    const titleTag = (0, core_js_1$9.h)('title', null, element.innerHTML);
                    (0, core_js_1$9.appendChildren)(parent, [titleTag], false);
                }
                return;
            }
            // check if the element already exists
            let exists = false;
            attrs = attrs.sort();
            const el = document.getElementsByTagName(tag);
            for (let i = 0; i < el.length; i++) {
                let attrs2 = [];
                // get the inner text
                attrs2.push(el[i].innerText);
                for (let attr = 0; attr < el[i].attributes.length; attr++) {
                    attrs2.push((_c = el[i].attributes.item(attr)) === null || _c === void 0 ? void 0 : _c.name.toLowerCase());
                    attrs2.push((_d = el[i].attributes.item(attr)) === null || _d === void 0 ? void 0 : _d.value.toLowerCase());
                }
                attrs2 = attrs2.sort();
                if (attrs.length > 0 && attrs2.length > 0 && JSON.stringify(attrs) === JSON.stringify(attrs2))
                    exists = true;
            }
            // add to dom
            if (!exists)
                (0, core_js_1$9.appendChildren)(parent, [element], false);
        });
    }
    render() {
        const placement = this.props.footer ? 'footer' : 'head';
        if ((0, core_js_1$9.isSSR)())
            return (0, core_js_1$9.h)('helmet', { 'data-ssr': true, 'data-placement': placement }, this.props.children);
        else
            return [];
    }
}
helmet.Helmet = Helmet;

var img = {};

var __rest$3 = (commonjsGlobal && commonjsGlobal.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(img, "__esModule", { value: true });
img.Img = void 0;
const component_js_1$4 = component;
const core_js_1$8 = core;
/**
 * A useful Image component
 * Add <Img lazy ..., to lazy load the img source
 * Add <Img width="100" height="100" ..., to specify img element's size.
 * Add <Img placeholder="src or element" ...., to prepare placeholder for img.
 */
class Img extends component_js_1$4.Component {
    constructor(props) {
        super(props);
        const { src, key } = props;
        // id has to be unique
        this.id = `${(0, core_js_1$8.strToHash)(src)}-${(0, core_js_1$8.strToHash)(JSON.stringify(props))}`;
        if (key)
            this.id += `key-${key}`;
        // this could also be done in willMount()
        if (!this.state)
            this.setState({ isLoaded: false, image: undefined });
    }
    didMount() {
        const _a = this.props, { lazy = true, placeholder, children, key, ref } = _a, rest = __rest$3(_a, ["lazy", "placeholder", "children", "key", "ref"]);
        if (typeof lazy === 'boolean' && lazy === false)
            return;
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    this.state.image = (0, core_js_1$8.h)('img', Object.assign({}, rest));
                    if (this.state.image.complete) {
                        this.state.isLoaded = true;
                        this.update();
                    }
                    else {
                        this.state.image.onload = () => {
                            this.state.isLoaded = true;
                            this.update();
                        };
                    }
                }
            });
        }, { threshold: [0, 1] });
        observer.observe(this.elements[0]);
    }
    render() {
        const _a = this.props, { src, placeholder, children, lazy = true, key, ref } = _a, rest = __rest$3(_a, ["src", "placeholder", "children", "lazy", "key", "ref"]);
        // return the img tag if not lazy loaded
        if (typeof lazy === 'boolean' && lazy === false) {
            this.state.image = (0, core_js_1$8.h)('img', Object.assign({ src }, rest));
            return this.state.image;
        }
        // if it is visible and loaded, show the image
        if (this.state.isLoaded) {
            return this.state.image;
            // if the placeholder is an image src
        }
        else if (placeholder && typeof placeholder === 'string') {
            return (0, core_js_1$8.h)('img', Object.assign({ src: placeholder }, rest));
            // if the placeholder is an JSX element
        }
        else if (placeholder && typeof placeholder === 'function') {
            return placeholder();
        }
        else {
            // render a simple box
            const style = {};
            if (rest.width)
                style.width = `${rest.width}px`;
            if (rest.height)
                style.height = `${rest.height}px`;
            const others = __rest$3(rest, ["width", "height"]);
            return (0, core_js_1$8.h)('div', Object.assign({ style }, others));
        }
    }
}
img.Img = Img;

var link = {};

var fragment = {};

Object.defineProperty(fragment, "__esModule", { value: true });
fragment.Fragment = void 0;
const Fragment = (props) => {
    return props.children;
};
fragment.Fragment = Fragment;

var __rest$2 = (commonjsGlobal && commonjsGlobal.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(link, "__esModule", { value: true });
link.Link = void 0;
const component_js_1$3 = component;
const helmet_js_1$1 = helmet;
const core_js_1$7 = core;
const fragment_js_1$1 = fragment;
/**
 * A simple Link component
 * Add <Link prefetch ..., to prefetch the html document
 * Add <Link prefetch="hover" ..., to prefetch the html document on hovering over the link element.
 */
class Link extends component_js_1$3.Component {
    prefetchOnHover() {
        this.elements[0].addEventListener('mouseover', () => this.addPrefetch(), { once: true });
    }
    prefetchOnVisible() {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    this.addPrefetch();
                }
            });
        }, { threshold: [0, 1] });
        observer.observe(this.elements[0]);
    }
    addPrefetch() {
        let doesAlreadyExist = false;
        // check if it is already on the dom
        const links = document.getElementsByTagName('link');
        for (let i = 0; i < links.length; i++) {
            // if it is not already on the dom, add it
            if (links[i].getAttribute('rel') === 'prefetch' && links[i].getAttribute('href') === this.props.href) {
                doesAlreadyExist = true;
            }
        }
        if (!doesAlreadyExist) {
            const prefetch = (0, core_js_1$7.h)('link', { rel: 'prefetch', href: this.props.href, as: 'document' });
            document.head.appendChild(prefetch);
        }
    }
    didMount() {
        const { href, prefetch, delay = 0, back = false } = this.props;
        if (back)
            this.elements[0].addEventListener('click', (e) => {
                e.preventDefault();
                const target = e.target;
                if (target.href === document.referrer)
                    window.history.back();
                else
                    window.location.href = target.href;
            });
        if (delay > 0)
            this.elements[0].addEventListener('click', (e) => {
                e.preventDefault();
                setTimeout(() => (window.location.href = href), delay);
            });
        if (prefetch) {
            if (prefetch === 'hover')
                this.prefetchOnHover();
            else if (prefetch === 'visible')
                this.prefetchOnVisible();
            else
                this.addPrefetch();
        }
    }
    render() {
        // separate children and prefetch from props
        const _a = this.props, { children, prefetch, back, ref } = _a, rest = __rest$2(_a, ["children", "prefetch", "back", "ref"]);
        // some warning messages
        if (!this.props.href)
            console.warn('Please add "href" to <Link>');
        if (children.length !== 1)
            console.warn('Please add ONE child to <Link> (<Link>child</Link>)');
        const a = (0, core_js_1$7.h)('a', Object.assign({}, rest), ...children);
        // if ssr
        if (prefetch === true && !(typeof window !== 'undefined' && window.document)) {
            // <link rel="prefetch" href="/index.html" as="document"></link>
            const link = (0, core_js_1$7.h)('link', { rel: 'prefetch', href: this.props.href, as: 'document' });
            const helmet = (0, core_js_1$7.h)(helmet_js_1$1.Helmet, null, link);
            return (0, core_js_1$7.h)(fragment_js_1$1.Fragment, null, [helmet, a]);
        }
        // if not ssr
        else {
            return a;
        }
    }
}
link.Link = Link;

var router = {};

(function (exports) {
	// inspired by https://codesandbox.io/s/build-own-react-router-v4-mpslz
	var __rest = (commonjsGlobal && commonjsGlobal.__rest) || function (s, e) {
	    var t = {};
	    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
	        t[p] = s[p];
	    if (s != null && typeof Object.getOwnPropertySymbols === "function")
	        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
	            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
	                t[p[i]] = s[p[i]];
	        }
	    return t;
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.parseParamsFromPath = exports.Listener = exports.Link = exports.to = exports.Route = exports.Routes = exports.Switch = exports.matchPath = void 0;
	const component_js_1 = component;
	const core_js_1 = core;
	const instances = [];
	const register = (comp) => instances.push(comp);
	const unregister = (comp) => instances.splice(instances.indexOf(comp), 1);
	const historyPush = (path) => {
	    window.history.pushState({}, '', path);
	    instances.forEach(instance => instance.handleChanges());
	    window.dispatchEvent(new Event('pushstate'));
	};
	const historyReplace = (path) => {
	    window.history.replaceState({}, '', path);
	    instances.forEach(instance => instance.handleChanges());
	    window.dispatchEvent(new Event('replacestate'));
	};
	const matchPath = (pathname, options) => {
	    const { exact = false, regex } = options;
	    let { path } = options;
	    if (!path) {
	        return {
	            path: null,
	            url: pathname,
	            isExact: true,
	            params: {}
	        };
	    }
	    let match;
	    let params = {};
	    // path with params
	    if (path.includes('/:')) {
	        const pathArr = path.split('/');
	        const pathnameArr = pathname.split('/');
	        pathArr.forEach((p, i) => {
	            if (/^:/.test(p)) {
	                const key = p.slice(1);
	                const value = pathnameArr[i];
	                // if a regex is provided, check it it matches
	                if (regex && regex[key]) {
	                    const regexMatch = regex[key].test(value);
	                    if (!regexMatch)
	                        return null;
	                }
	                params = Object.assign(Object.assign({}, params), { [key]: value });
	                pathArr[i] = pathnameArr[i];
	            }
	        });
	        path = pathArr.join('/');
	    }
	    // catch all
	    if (path === '*')
	        match = [pathname];
	    // regular path
	    if (!match)
	        match = new RegExp(`^${path}`).exec(pathname);
	    if (!match)
	        return null;
	    const url = match[0];
	    const isExact = pathname === url;
	    if (exact && !isExact)
	        return null;
	    return {
	        path,
	        url,
	        isExact,
	        params
	    };
	};
	exports.matchPath = matchPath;
	class Switch extends component_js_1.Component {
	    constructor() {
	        super(...arguments);
	        this.index = 0;
	        this.path = '';
	        this.match = { index: -1, path: '' };
	    }
	    didMount() {
	        window.addEventListener('popstate', this.handleChanges.bind(this));
	        register(this);
	    }
	    didUnmount() {
	        window.removeEventListener('popstate', this.handleChanges.bind(this));
	        unregister(this);
	    }
	    handleChanges() {
	        this.findChild();
	        if (this.shouldUpdate())
	            this.update();
	    }
	    findChild() {
	        this.match = { index: -1, path: '' };
	        // flatten children
	        this.props.children = this.props.children.flat();
	        for (let i = 0; i < this.props.children.length; i++) {
	            const child = this.props.children[i];
	            const { path, exact, regex } = child.props;
	            const match = (0, exports.matchPath)((0, core_js_1.isSSR)() ? _nano.location.pathname : window.location.pathname, {
	                path,
	                exact,
	                regex
	            });
	            if (match) {
	                this.match.index = i;
	                this.match.path = path;
	                return;
	            }
	        }
	    }
	    shouldUpdate() {
	        return this.path !== this.match.path || this.index !== this.match.index;
	    }
	    render() {
	        this.findChild();
	        const child = this.props.children[this.match.index];
	        if (this.match.index === -1) {
	            this.path = '';
	            this.index = 0;
	        }
	        if (child) {
	            const { path } = child.props;
	            this.path = path;
	            this.index = this.match.index;
	            const el = (0, core_js_1._render)(child);
	            return (0, core_js_1.h)('div', {}, (0, core_js_1._render)(el));
	        }
	        else if (this.props.fallback) {
	            return (0, core_js_1.h)('div', {}, (0, core_js_1._render)(this.props.fallback));
	        }
	        else {
	            return (0, core_js_1.h)('div', {}, 'not found');
	        }
	    }
	}
	exports.Switch = Switch;
	// alias for <Switch />
	class Routes extends Switch {
	}
	exports.Routes = Routes;
	const Route = ({ path, regex, children }) => {
	    // lookup pathname and parameters
	    const pathname = (0, core_js_1.isSSR)() ? _nano.location.pathname : window.location.pathname;
	    const params = (0, exports.parseParamsFromPath)(path);
	    // pass the route as props to the children
	    children.forEach((child) => {
	        if (child.props)
	            child.props = Object.assign(Object.assign({}, child.props), { route: { path, regex, pathname, params } });
	    });
	    return children;
	};
	exports.Route = Route;
	const to = (to, replace = false) => {
	    replace ? historyReplace(to) : historyPush(to);
	};
	exports.to = to;
	const Link = (_a) => {
	    var { to, replace, children } = _a, rest = __rest(_a, ["to", "replace", "children"]);
	    const handleClick = (event) => {
	        event.preventDefault();
	        replace ? historyReplace(to) : historyPush(to);
	    };
	    return (0, core_js_1.h)('a', Object.assign({ href: to, onClick: (e) => handleClick(e) }, rest), children);
	};
	exports.Link = Link;
	class CListener {
	    constructor() {
	        this._listeners = new Map();
	        if ((0, core_js_1.isSSR)())
	            return;
	        this._route = window.location.pathname;
	        const event = () => {
	            const newRoute = window.location.pathname;
	            this._listeners.forEach(fnc => {
	                fnc(newRoute, this._route);
	            });
	            this._route = newRoute;
	        };
	        window.addEventListener('pushstate', event);
	        window.addEventListener('replacestate', event);
	    }
	    use() {
	        const id = Math.random().toString(36).substring(2);
	        return {
	            subscribe: (fnc) => {
	                this._listeners.set(id, fnc);
	            },
	            cancel: () => {
	                if (this._listeners.has(id))
	                    this._listeners.delete(id);
	            }
	        };
	    }
	}
	let listener;
	const Listener = () => {
	    if (!listener)
	        listener = new CListener();
	    return listener;
	};
	exports.Listener = Listener;
	/** Pass "this.props.route.path" to it. */
	const parseParamsFromPath = (path) => {
	    let params = {};
	    const _pathname = (0, core_js_1.isSSR)() ? _nano.location.pathname.split('/') : window.location.pathname.split('/');
	    path.split('/').forEach((p, i) => {
	        if (p.startsWith(':'))
	            params = Object.assign(Object.assign({}, params), { [p.slice(1)]: _pathname[i] });
	    });
	    return params;
	};
	exports.parseParamsFromPath = parseParamsFromPath;
	
} (router));

var suspense = {};

var __awaiter = (commonjsGlobal && commonjsGlobal.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest$1 = (commonjsGlobal && commonjsGlobal.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(suspense, "__esModule", { value: true });
suspense.Suspense = void 0;
const component_js_1$2 = component;
const core_js_1$6 = core;
class Suspense extends component_js_1$2.Component {
    constructor(props) {
        super(props);
        this.ready = false;
        // get props promises in ...rest
        const _a = this.props, rest = __rest$1(_a, ["children", "fallback", "cache"]);
        // stringify ...rest
        const str = JSON.stringify(rest, function (_key, val) {
            if (typeof val === 'function')
                return `${val}`; // implicitly `toString` it
            return val;
        });
        // create unique id based on ...rest
        this.id = (0, core_js_1$6.strToHash)(JSON.stringify(str));
    }
    didMount() {
        return __awaiter(this, void 0, void 0, function* () {
            // get props promises in ...rest
            const _a = this.props, { children, fallback, cache = false } = _a, rest = __rest$1(_a, ["children", "fallback", "cache"]);
            // set initial state to []
            if (cache)
                this.initState = {};
            // check if we already cached the results in this.state
            if (this.loadFromCache(cache))
                return;
            // resolve the promises
            const promises = Object.values(rest).map(p => p());
            const resolved = yield Promise.all(promises);
            // prepare data
            const data = this.prepareData(rest, resolved, cache);
            // add data to children
            this.addDataToChildren(data);
            // update the component
            this.ready = true;
            this.update();
        });
    }
    ssr() {
        // get props promises in ...rest
        const _a = this.props, rest = __rest$1(_a, ["children", "fallback", "cache"]);
        // execute the functions
        const functions = Object.values(rest).map(p => p());
        // prepare data
        const data = this.prepareData(rest, functions, false);
        // add data to children
        this.addDataToChildren(data);
    }
    loadFromCache(cache) {
        const hasCachedProps = this.state && cache && Object.keys(this.state).length > 0;
        if (hasCachedProps) {
            this.addDataToChildren(this.state);
            this.ready = true;
        }
        return hasCachedProps;
    }
    prepareData(rest, fnc, cache) {
        const data = Object.keys(rest).reduce((obj, item, index) => {
            if (cache)
                this.state = Object.assign(Object.assign({}, this.state), { [item]: fnc[index] });
            return Object.assign(Object.assign({}, obj), { [item]: fnc[index] });
        }, {});
        return data;
    }
    addDataToChildren(data) {
        // add data as props to children
        this.props.children.forEach((child) => {
            if (child.props)
                child.props = Object.assign(Object.assign({}, child.props), data);
        });
    }
    render() {
        if (!(0, core_js_1$6.isSSR)()) {
            const { cache = false } = this.props;
            this.loadFromCache(cache);
            return !this.ready ? this.props.fallback : this.props.children;
        }
        else {
            this.ssr();
            return this.props.children;
        }
    }
}
suspense.Suspense = Suspense;

var visible = {};

Object.defineProperty(visible, "__esModule", { value: true });
visible.Visible = void 0;
const core_js_1$5 = core;
const component_js_1$1 = component;
class Visible extends component_js_1$1.Component {
    constructor() {
        super(...arguments);
        this.isVisible = false;
    }
    didMount() {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    this.isVisible = true;
                    this.update();
                }
            });
        }, { threshold: [0, 1] });
        observer.observe(this.elements[0]);
    }
    render() {
        if (!this.isVisible) {
            return (0, core_js_1$5.h)('div', { 'data-visible': false, visibility: 'hidden' });
        }
        else {
            if (this.props.onVisible)
                this.props.onVisible();
            return (0, core_js_1$5.render)(this.props.component || this.props.children[0]);
        }
    }
}
visible.Visible = Visible;

(function (exports) {
	var __createBinding = (commonjsGlobal && commonjsGlobal.__createBinding) || (Object.create ? (function(o, m, k, k2) {
	    if (k2 === undefined) k2 = k;
	    var desc = Object.getOwnPropertyDescriptor(m, k);
	    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
	      desc = { enumerable: true, get: function() { return m[k]; } };
	    }
	    Object.defineProperty(o, k2, desc);
	}) : (function(o, m, k, k2) {
	    if (k2 === undefined) k2 = k;
	    o[k2] = m[k];
	}));
	var __setModuleDefault = (commonjsGlobal && commonjsGlobal.__setModuleDefault) || (Object.create ? (function(o, v) {
	    Object.defineProperty(o, "default", { enumerable: true, value: v });
	}) : function(o, v) {
	    o["default"] = v;
	});
	var __importStar = (commonjsGlobal && commonjsGlobal.__importStar) || function (mod) {
	    if (mod && mod.__esModule) return mod;
	    var result = {};
	    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
	    __setModuleDefault(result, mod);
	    return result;
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.Visible = exports.Suspense = exports.Router = exports.Link = exports.Img = exports.Helmet = void 0;
	var helmet_js_1 = helmet;
	Object.defineProperty(exports, "Helmet", { enumerable: true, get: function () { return helmet_js_1.Helmet; } });
	var img_js_1 = img;
	Object.defineProperty(exports, "Img", { enumerable: true, get: function () { return img_js_1.Img; } });
	var link_js_1 = link;
	Object.defineProperty(exports, "Link", { enumerable: true, get: function () { return link_js_1.Link; } });
	exports.Router = __importStar(router);
	var suspense_js_1 = suspense;
	Object.defineProperty(exports, "Suspense", { enumerable: true, get: function () { return suspense_js_1.Suspense; } });
	var visible_js_1 = visible;
	Object.defineProperty(exports, "Visible", { enumerable: true, get: function () { return visible_js_1.Visible; } });
	
} (components));

var ssr = {};

var regexDom = {};

Object.defineProperty(regexDom, "__esModule", { value: true });
regexDom.documentSSR = regexDom.DocumentSSR = regexDom.HTMLElementSSR = void 0;
const helpers_js_1 = helpers;
class HTMLElementSSR {
    constructor(tag) {
        this.isSelfClosing = false;
        this.nodeType = null;
        this.tagName = tag;
        const selfClosing = [
            'area',
            'base',
            'br',
            'col',
            'embed',
            'hr',
            'img',
            'input',
            'link',
            'meta',
            'param',
            'source',
            'track',
            'wbr'
        ];
        this.nodeType = 1;
        if (selfClosing.indexOf(tag) >= 0) {
            this._ssr = `<${tag} />`;
            this.isSelfClosing = true;
        }
        else {
            this._ssr = `<${tag}></${tag}>`;
        }
    }
    get outerHTML() {
        return this.toString();
    }
    get innerHTML() {
        return this.innerText;
    }
    set innerHTML(text) {
        this.innerText = text;
    }
    get innerText() {
        var _a;
        const reg = /(^<[^>]+>)(.+)?(<\/[a-z0-9]+>$|\/>$)/gm;
        return ((_a = reg.exec(this._ssr)) === null || _a === void 0 ? void 0 : _a[2]) || '';
    }
    set innerText(text) {
        const reg = /(^<[^>]+>)(.+)?(<\/[a-z0-9]+>$|\/>$)/gm;
        const replacer = (_match, p1, _p2, p3) => [p1, text, p3].join('');
        this._ssr = this._ssr.replace(reg, replacer);
    }
    getAttribute(_name) {
        return null;
    }
    get classList() {
        const element = this._ssr;
        const classesRegex = /^<\w+.+(\sclass=")([^"]+)"/gm;
        return {
            add: (name) => {
                this.setAttribute('class', name);
            },
            entries: {
                get length() {
                    const classes = classesRegex.exec(element);
                    if (classes && classes[2])
                        return classes[2].split(' ').length;
                    return 0;
                }
            }
        };
    }
    toString() {
        return this._ssr;
    }
    setAttributeNS(_namespace, name, value) {
        this.setAttribute(name, value);
    }
    setAttribute(name, value) {
        const replacer1 = (_match, p1, p2) => `${p1}${(0, helpers_js_1.escapeHtml)(name)}="${(0, helpers_js_1.escapeHtml)(value)}" ${p2}`;
        const replacer2 = (_match, p1, p2) => `${p1} ${(0, helpers_js_1.escapeHtml)(name)}="${(0, helpers_js_1.escapeHtml)(value)}"${p2}`;
        if (this.isSelfClosing)
            this._ssr = this._ssr.replace(/(^<[a-z0-9]+ )(.+)/gm, replacer1);
        else
            this._ssr = this._ssr.replace(/(^<[^>]+)(.+)/gm, replacer2);
    }
    append(child) {
        this.appendChild(child);
    }
    appendChild(child) {
        const index = this._ssr.lastIndexOf('</');
        this._ssr = this._ssr.substring(0, index) + child + this._ssr.substring(index);
    }
    get children() {
        const reg = /<([a-z0-9]+)((?!<\/\1).)*<\/\1>/gms;
        const array = [];
        let match;
        while ((match = reg.exec(this.innerHTML)) !== null) {
            array.push(match[0].replace(/[\s]+/gm, ' '));
        }
        return array;
    }
    addEventListener(_type, _listener, _options) { }
}
regexDom.HTMLElementSSR = HTMLElementSSR;
class DocumentSSR {
    constructor() {
        this.body = this.createElement('body');
        this.head = this.createElement('head');
    }
    createElement(tag) {
        return new HTMLElementSSR(tag);
    }
    createElementNS(_URI, tag) {
        return this.createElement(tag);
    }
    createTextNode(text) {
        return (0, helpers_js_1.escapeHtml)(text);
    }
    querySelector(_query) {
        return undefined;
    }
}
regexDom.DocumentSSR = DocumentSSR;
const documentSSR = () => {
    return new DocumentSSR();
};
regexDom.documentSSR = documentSSR;

(function (exports) {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.clearState = exports.renderSSR = exports.initSSR = void 0;
	const core_js_1 = core;
	const regexDom_js_1 = regexDom;
	const state_js_1 = state;
	const helpers_js_1 = helpers;
	// functions that should only be available on the server-side
	const ssrTricks = {
	    isWebComponent: (tagNameOrComponent) => {
	        return (typeof tagNameOrComponent === 'string' &&
	            tagNameOrComponent.includes('-') &&
	            _nano.customElements.has(tagNameOrComponent));
	    },
	    renderWebComponent: (tagNameOrComponent, props, children, _render) => {
	        const customElement = _nano.customElements.get(tagNameOrComponent);
	        const component = _render({ component: customElement, props: Object.assign(Object.assign({}, props), { children: children }) });
	        // get the html tag and the innerText from string
	        // match[1]: HTMLTag
	        // match[2]: innerText
	        const match = component.toString().match(/^<(?<tag>[a-z]+)>(.*)<\/\k<tag>>$/);
	        if (match) {
	            const element = document.createElement(match[1]);
	            element.innerText = match[2];
	            // eslint-disable-next-line no-inner-declarations
	            function replacer(match, p1, _offset, _string) {
	                return match.replace(p1, '');
	            }
	            // remove events like onClick from DOM
	            element.innerText = element.innerText.replace(/<\w+[^>]*(\s(on\w*)="[^"]*")/gm, replacer);
	            return element;
	        }
	        else {
	            return null;
	        }
	    }
	};
	const initGlobalVar = () => {
	    const isSSR = (0, helpers_js_1.detectSSR)() === true ? true : undefined;
	    const location = { pathname: '/' };
	    const document = isSSR ? (0, regexDom_js_1.documentSSR)() : window.document;
	    globalThis._nano = { isSSR, location, document, customElements: new Map(), ssrTricks };
	};
	initGlobalVar();
	const initSSR = (pathname = '/') => {
	    _nano.location = { pathname };
	    globalThis.document = _nano.document = (0, core_js_1.isSSR)() ? (0, regexDom_js_1.documentSSR)() : window.document;
	};
	exports.initSSR = initSSR;
	const renderSSR = (component, options = {}) => {
	    const { pathname, clearState = true } = options;
	    (0, exports.initSSR)(pathname);
	    if (clearState)
	        state_js_1._state.clear();
	    const tmp = (0, core_js_1.render)(component, null, true);
	    if (Array.isArray(tmp))
	        return tmp.join('');
	    else
	        return Array.from(tmp).join('');
	};
	exports.renderSSR = renderSSR;
	const clearState = () => {
	    state_js_1._state.clear();
	};
	exports.clearState = clearState;
	
} (ssr));

var jsx$1 = {};

var htm$1 = {};

var htm = {};

var constants = {};

Object.defineProperty(constants, "__esModule", { value: true });
constants.MINI = void 0;
constants.MINI = false;

var build = {};

(function (exports) {
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.build = exports.evaluate = exports.treeify = void 0;
	const constants_js_1 = constants;
	const MODE_SLASH = 0;
	const MODE_TEXT = 1;
	const MODE_WHITESPACE = 2;
	const MODE_TAGNAME = 3;
	const MODE_COMMENT = 4;
	const MODE_PROP_SET = 5;
	const MODE_PROP_APPEND = 6;
	const CHILD_APPEND = 0;
	const CHILD_RECURSE = 2;
	const TAG_SET = 3;
	const PROPS_ASSIGN = 4;
	const PROP_SET = MODE_PROP_SET;
	const PROP_APPEND = MODE_PROP_APPEND;
	// Turn a result of a build(...) call into a tree that is more
	// convenient to analyze and transform (e.g. Babel plugins).
	// For example:
	// 	treeify(
	//		build'<div href="1${a}" ...${b}><${x} /></div>`,
	//		[X, Y, Z]
	//	)
	// returns:
	// 	{
	// 		tag: 'div',
	//		props: [ { href: ["1", X] },	Y ],
	// 		children: [ { tag: Z, props: [], children: [] } ]
	// 	}
	const treeify = (built, fields) => {
	    const _treeify = (built) => {
	        let tag = '';
	        let currentProps = null;
	        const props = [];
	        const children = [];
	        for (let i = 1; i < built.length; i++) {
	            const type = built[i++];
	            const value = built[i] ? fields[built[i++] - 1] : built[++i];
	            if (type === TAG_SET) {
	                tag = value;
	            }
	            else if (type === PROPS_ASSIGN) {
	                props.push(value);
	                currentProps = null;
	            }
	            else if (type === PROP_SET) {
	                if (!currentProps) {
	                    currentProps = Object.create(null);
	                    props.push(currentProps);
	                }
	                currentProps[built[++i]] = [value];
	            }
	            else if (type === PROP_APPEND) {
	                currentProps[built[++i]].push(value);
	            }
	            else if (type === CHILD_RECURSE) {
	                children.push(_treeify(value));
	            }
	            else if (type === CHILD_APPEND) {
	                children.push(value);
	            }
	        }
	        return { tag, props, children };
	    };
	    const { children } = _treeify(built);
	    return children.length > 1 ? children : children[0];
	};
	exports.treeify = treeify;
	const evaluate = (h, built, fields, args) => {
	    let tmp;
	    // `build()` used the first element of the operation list as
	    // temporary workspace. Now that `build()` is done we can use
	    // that space to track whether the current element is "dynamic"
	    // (i.e. it or any of its descendants depend on dynamic values).
	    built[0] = 0;
	    for (let i = 1; i < built.length; i++) {
	        const type = built[i++];
	        // Set `built[0]`'s appropriate bits if this element depends on a dynamic value.
	        const value = built[i] ? ((built[0] |= type ? 1 : 2), fields[built[i++]]) : built[++i];
	        if (type === TAG_SET) {
	            args[0] = value;
	        }
	        else if (type === PROPS_ASSIGN) {
	            args[1] = Object.assign(args[1] || {}, value);
	        }
	        else if (type === PROP_SET) {
	            (args[1] = args[1] || {})[built[++i]] = value;
	        }
	        else if (type === PROP_APPEND) {
	            args[1][built[++i]] += `${value}`;
	        }
	        else if (type) {
	            // type === CHILD_RECURSE
	            // Set the operation list (including the staticness bits) as
	            // `this` for the `h` call.
	            tmp = h.apply(value, (0, exports.evaluate)(h, value, fields, ['', null]));
	            args.push(tmp);
	            if (value[0]) {
	                // Set the 2nd lowest bit it the child element is dynamic.
	                built[0] |= 2;
	            }
	            else {
	                // Rewrite the operation list in-place if the child element is static.
	                // The currently evaluated piece `CHILD_RECURSE, 0, [...]` becomes
	                // `CHILD_APPEND, 0, tmp`.
	                // Essentially the operation list gets optimized for potential future
	                // re-evaluations.
	                built[i - 2] = CHILD_APPEND;
	                built[i] = tmp;
	            }
	        }
	        else {
	            // type === CHILD_APPEND
	            args.push(value);
	        }
	    }
	    return args;
	};
	exports.evaluate = evaluate;
	const build = function (statics, ...rest) {
	    const fields = [statics, ...rest];
	    // @ts-ignore
	    const h = this;
	    let mode = MODE_TEXT;
	    let buffer = '';
	    let quote = '';
	    let current = [0];
	    let char;
	    let propName;
	    const commit = (field) => {
	        if (mode === MODE_TEXT && (field || (buffer = buffer.replace(/^\s*\n\s*|\s*\n\s*$/g, '')))) {
	            if (constants_js_1.MINI) {
	                current.push(field ? fields[field] : buffer);
	            }
	            else {
	                current.push(CHILD_APPEND, field, buffer);
	            }
	        }
	        else if (mode === MODE_TAGNAME && (field || buffer)) {
	            if (constants_js_1.MINI) {
	                current[1] = field ? fields[field] : buffer;
	            }
	            else {
	                current.push(TAG_SET, field, buffer);
	            }
	            mode = MODE_WHITESPACE;
	        }
	        else if (mode === MODE_WHITESPACE && buffer === '...' && field) {
	            if (constants_js_1.MINI) {
	                current[2] = Object.assign(current[2] || {}, fields[field]);
	            }
	            else {
	                current.push(PROPS_ASSIGN, field, 0);
	            }
	        }
	        else if (mode === MODE_WHITESPACE && buffer && !field) {
	            if (constants_js_1.MINI) {
	                (current[2] = current[2] || {})[buffer] = true;
	            }
	            else {
	                current.push(PROP_SET, 0, true, buffer);
	            }
	        }
	        else if (mode >= MODE_PROP_SET) {
	            if (constants_js_1.MINI) {
	                if (mode === MODE_PROP_SET) {
	                    (current[2] = current[2] || {})[propName] = field
	                        ? buffer
	                            ? buffer + fields[field]
	                            : fields[field]
	                        : buffer;
	                    mode = MODE_PROP_APPEND;
	                }
	                else if (field || buffer) {
	                    current[2][propName] += field ? buffer + fields[field] : buffer;
	                }
	            }
	            else {
	                if (buffer || (!field && mode === MODE_PROP_SET)) {
	                    current.push(mode, 0, buffer, propName);
	                    mode = MODE_PROP_APPEND;
	                }
	                if (field) {
	                    current.push(mode, field, 0, propName);
	                    mode = MODE_PROP_APPEND;
	                }
	            }
	        }
	        buffer = '';
	    };
	    for (let i = 0; i < statics.length; i++) {
	        if (i) {
	            if (mode === MODE_TEXT) {
	                commit();
	            }
	            commit(i);
	        }
	        for (let j = 0; j < statics[i].length; j++) {
	            char = statics[i][j];
	            if (mode === MODE_TEXT) {
	                if (char === '<') {
	                    // commit buffer
	                    commit();
	                    if (constants_js_1.MINI) {
	                        current = [current, '', null];
	                    }
	                    else {
	                        current = [current];
	                    }
	                    mode = MODE_TAGNAME;
	                }
	                else {
	                    buffer += char;
	                }
	            }
	            else if (mode === MODE_COMMENT) {
	                // Ignore everything until the last three characters are '-', '-' and '>'
	                if (buffer === '--' && char === '>') {
	                    mode = MODE_TEXT;
	                    buffer = '';
	                }
	                else {
	                    buffer = char + buffer[0];
	                }
	            }
	            else if (quote) {
	                if (char === quote) {
	                    quote = '';
	                }
	                else {
	                    buffer += char;
	                }
	            }
	            else if (char === '"' || char === "'") {
	                quote = char;
	            }
	            else if (char === '>') {
	                commit();
	                mode = MODE_TEXT;
	            }
	            else if (!mode) ;
	            else if (char === '=') {
	                mode = MODE_PROP_SET;
	                propName = buffer;
	                buffer = '';
	            }
	            else if (char === '/' && (mode < MODE_PROP_SET || statics[i][j + 1] === '>')) {
	                commit();
	                if (mode === MODE_TAGNAME) {
	                    current = current[0];
	                }
	                mode = current;
	                if (constants_js_1.MINI) {
	                    (current = current[0]).push(h(...mode.slice(1)));
	                }
	                else {
	                    (current = current[0]).push(CHILD_RECURSE, 0, mode);
	                }
	                mode = MODE_SLASH;
	            }
	            else if (char === ' ' || char === '\t' || char === '\n' || char === '\r') {
	                // <a disabled>
	                commit();
	                mode = MODE_WHITESPACE;
	            }
	            else {
	                buffer += char;
	            }
	            if (mode === MODE_TAGNAME && buffer === '!--') {
	                mode = MODE_COMMENT;
	                current = current[0];
	            }
	        }
	    }
	    commit();
	    if (constants_js_1.MINI) {
	        return current.length > 2 ? current.slice(1) : current[1];
	    }
	    return current;
	};
	exports.build = build;
	
} (build));

/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
Object.defineProperty(htm, "__esModule", { value: true });
const constants_js_1 = constants;
const build_js_1 = build;
const CACHES = new Map();
const regular = function (statics) {
    let tmp = CACHES.get(this);
    if (!tmp) {
        tmp = new Map();
        CACHES.set(this, tmp);
    }
    tmp = (0, build_js_1.evaluate)(this, tmp.get(statics) || (tmp.set(statics, (tmp = (0, build_js_1.build)(statics))), tmp), arguments, []);
    return tmp.length > 1 ? tmp : tmp[0];
};
// export as htm
htm.default = constants_js_1.MINI ? build_js_1.build : regular;

var __importDefault$1 = (commonjsGlobal && commonjsGlobal.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(htm$1, "__esModule", { value: true });
const index_js_1 = __importDefault$1(htm);
htm$1.default = index_js_1.default;

var __importDefault = (commonjsGlobal && commonjsGlobal.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(jsx$1, "__esModule", { value: true });
jsx$1.jsx = void 0;
const core_js_1$4 = core;
const htm_js_1 = __importDefault(htm$1);
const jsx = htm_js_1.default.bind(core_js_1$4.h);
jsx$1.jsx = jsx;

var lazy = {};

Object.defineProperty(lazy, "__esModule", { value: true });
lazy.hydrateLazy = void 0;
const core_js_1$3 = core;
const visible_js_1 = visible;
const hydrateLazy = (component, parent = null, removeChildNodes = true) => {
    const c = (0, core_js_1$3.h)(visible_js_1.Visible, null, component);
    return (0, core_js_1$3.hydrate)(c, parent, removeChildNodes);
};
lazy.hydrateLazy = hydrateLazy;

var store = {};

Object.defineProperty(store, "__esModule", { value: true });
store.Store = void 0;
const core_js_1$2 = core;
class Store {
    /**
     * Create your own Store.
     * @param defaultState Pass the initial State.
     * @param name The name of the Store (only required if you persist the state in localStorage or sessionStorage).
     * @param storage Pass 'memory', 'local' or 'session'.
     */
    constructor(defaultState, name = '', storage = 'memory') {
        this._listeners = new Map();
        if ((0, core_js_1$2.isSSR)())
            storage = 'memory';
        this._id = name;
        this._storage = storage;
        this._state = this._prevState = defaultState;
        if (storage === 'memory' || !storage)
            return;
        const Storage = storage === 'local' ? localStorage : sessionStorage;
        // get/set initial state of Storage
        const item = Storage.getItem(this._id);
        if (item) {
            this._state = this._prevState = JSON.parse(item);
        }
        else
            Storage.setItem(this._id, JSON.stringify(defaultState));
    }
    persist(newState) {
        if (this._storage === 'memory')
            return;
        const Storage = this._storage === 'local' ? localStorage : sessionStorage;
        Storage.setItem(this._id, JSON.stringify(newState));
    }
    /** Clears the state of the whole store. */
    clear() {
        // @ts-ignore
        this._state = this._prevState = undefined;
        if (this._storage === 'local')
            localStorage.removeItem(this._id);
        else if (this._storage === 'session')
            sessionStorage.removeItem(this._id);
    }
    setState(newState) {
        this.state = newState;
    }
    set state(newState) {
        this._prevState = this._state;
        this._state = newState;
        this.persist(newState);
        this._listeners.forEach(fnc => {
            fnc(this._state, this._prevState);
        });
    }
    get state() {
        return this._state;
    }
    use() {
        const id = Math.random().toString(36).substring(2, 9);
        const _this = this;
        return {
            get state() {
                return _this.state;
            },
            setState: (newState) => {
                this.state = newState;
            },
            subscribe: (fnc) => {
                this._listeners.set(id, fnc);
            },
            cancel: () => {
                if (this._listeners.has(id))
                    this._listeners.delete(id);
            }
        };
    }
}
store.Store = Store;

var context = {};

Object.defineProperty(context, "__esModule", { value: true });
context.useContext = context.createContext = void 0;
const createContext = (ctx) => {
    let _ctx = ctx;
    return {
        Provider: (props) => {
            if (props.value)
                _ctx = props.value;
            return props.children;
        },
        Consumer: (props) => {
            return { component: props.children[0](_ctx), props: Object.assign(Object.assign({}, props), { context: _ctx }) };
        },
        get: () => _ctx,
        set: (ctx) => (_ctx = ctx)
    };
};
context.createContext = createContext;
const useContext = (ctx) => {
    const _ctx = ctx;
    if (_ctx && typeof _ctx.get === 'function') {
        return _ctx.get();
    }
};
context.useContext = useContext;

var withStyles$1 = {};

var __rest = (commonjsGlobal && commonjsGlobal.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
Object.defineProperty(withStyles$1, "__esModule", { value: true });
withStyles$1.withStyles = void 0;
const core_js_1$1 = core;
const component_js_1 = component;
const fragment_js_1 = fragment;
const helmet_js_1 = helmet;
const withStyles = (...styles) => (WrappedComponent) => {
    return class extends component_js_1.Component {
        render() {
            const _a = this.props, { children } = _a, rest = __rest(_a, ["children"]);
            const helmets = [];
            styles.forEach(style => {
                var _a;
                if (typeof style === 'string') {
                    helmets.push((0, core_js_1$1.h)(helmet_js_1.Helmet, null, (0, core_js_1$1.h)('style', null, style)));
                }
                else if (typeof style === 'function') {
                    const _style = style();
                    if (typeof _style === 'string') {
                        helmets.push((0, core_js_1$1.h)(helmet_js_1.Helmet, null, (0, core_js_1$1.h)('style', null, _style)));
                    }
                }
                else if (typeof style === 'object') {
                    const _style = (_a = style.toString) === null || _a === void 0 ? void 0 : _a.call(style);
                    if (typeof _style === 'string') {
                        helmets.push((0, core_js_1$1.h)(helmet_js_1.Helmet, null, (0, core_js_1$1.h)('style', null, _style)));
                    }
                }
            });
            const component = children && children.length > 0
                ? (0, core_js_1$1.h)(WrappedComponent, Object.assign({}, rest), children)
                : (0, core_js_1$1.h)(WrappedComponent, Object.assign({}, this.props));
            return (0, core_js_1$1.h)(fragment_js_1.Fragment, null, ...helmets, component);
        }
    };
};
withStyles$1.withStyles = withStyles;

var customElementsMode = {};

Object.defineProperty(customElementsMode, "__esModule", { value: true });
customElementsMode.defineAsCustomElements = void 0;
const core_js_1 = core;
const defineAsCustomElementsSSR = (component, componentName, _publicProps = [], _options = {}) => {
    if (!/^[a-zA-Z0-9]+-[a-zA-Z0-9]+$/.test(componentName))
        console.log(`Error: WebComponent name "${componentName}" is invalid.`);
    else
        _nano.customElements.set(componentName, component);
};
const defineAsCustomElements = function (component, componentName, publicProps, shadow) {
    if ((0, core_js_1.isSSR)()) {
        defineAsCustomElementsSSR(component, componentName, publicProps);
        return;
    }
    customElements.define(componentName, class extends HTMLElement {
        constructor() {
            super();
            if (shadow) {
                this.attachShadow(shadow);
                this.$root = this.shadowRoot;
            }
            else {
                this.$root = this;
            }
            let ref;
            const el = this.buildEl((0, core_js_1._render)({
                component,
                props: {
                    ref: (r) => (ref = r),
                    children: Array.from(this.children).map(c => (0, core_js_1.render)(c))
                }
            }));
            // ------------------------------ first render
            this.component = ref;
            this.isFunctionalComponent = !component.isClass;
            this.functionalComponentsProps = {};
            this.appendEl(el);
            // ------------------------------------------
            if (!this.isFunctionalComponent) {
                this.component.updatePropsValue = (name, value) => {
                    // @ts-ignore
                    if (!this.component.props)
                        this.component.props = {};
                    this.component.props[name] = value;
                    this.component[name] = value;
                };
            }
        }
        static get observedAttributes() {
            return publicProps;
        }
        buildEl(contents) {
            // because nano-jsx update needs parentElement, we need
            // to wrap the element in a div when using shadow mode
            return (0, core_js_1.h)(this.shadowRoot ? 'div' : 'template', null, contents);
        }
        appendEl(el) {
            if (this.shadowRoot) {
                // el.dataset.wcRoot = true
                this.$root.append(el);
            }
            else {
                this.$root.append(...el.childNodes);
            }
        }
        removeChildren() {
            var _a;
            if (this.$root) {
                const children = Array.from((_a = this.$root) === null || _a === void 0 ? void 0 : _a.children) || [];
                for (const el of children) {
                    el.remove();
                }
            }
        }
        attributeChangedCallback(name, _, newValue) {
            if (!this.isFunctionalComponent) {
                this.component.updatePropsValue(name, newValue);
                this.component.update();
            }
            else {
                this.removeChildren();
                this.functionalComponentsProps[name] = newValue;
                const el = this.buildEl((0, core_js_1._render)({
                    component,
                    props: Object.assign({ children: [], ref: (r) => (this.component = r) }, this.functionalComponentsProps)
                }));
                this.appendEl(el);
            }
        }
    });
};
customElementsMode.defineAsCustomElements = defineAsCustomElements;

(function (exports) {
	var __createBinding = (commonjsGlobal && commonjsGlobal.__createBinding) || (Object.create ? (function(o, m, k, k2) {
	    if (k2 === undefined) k2 = k;
	    var desc = Object.getOwnPropertyDescriptor(m, k);
	    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
	      desc = { enumerable: true, get: function() { return m[k]; } };
	    }
	    Object.defineProperty(o, k2, desc);
	}) : (function(o, m, k, k2) {
	    if (k2 === undefined) k2 = k;
	    o[k2] = m[k];
	}));
	var __exportStar = (commonjsGlobal && commonjsGlobal.__exportStar) || function(m, exports) {
	    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
	};
	Object.defineProperty(exports, "__esModule", { value: true });
	exports.VERSION = exports.printVersion = exports.defineAsCustomElements = exports.withStyles = exports.useContext = exports.createContext = exports.Store = exports.Fragment = exports.renderSSR = exports.task = exports.nodeToString = exports.hydrateLazy = exports.jsx = exports.isSSR = exports.Component = exports.tick = exports.hydrate = exports.render = exports.h = void 0;
	// core
	var core_js_1 = core;
	Object.defineProperty(exports, "h", { enumerable: true, get: function () { return core_js_1.h; } });
	Object.defineProperty(exports, "render", { enumerable: true, get: function () { return core_js_1.render; } });
	Object.defineProperty(exports, "hydrate", { enumerable: true, get: function () { return core_js_1.hydrate; } });
	Object.defineProperty(exports, "tick", { enumerable: true, get: function () { return core_js_1.tick; } });
	// component
	var component_js_1 = component;
	Object.defineProperty(exports, "Component", { enumerable: true, get: function () { return component_js_1.Component; } });
	// built-in Components
	__exportStar(components, exports);
	// export some defaults (Nano)
	const core_js_2 = core;
	Object.defineProperty(exports, "isSSR", { enumerable: true, get: function () { return core_js_2.isSSR; } });
	const ssr_js_1 = ssr;
	exports.default = { h: core_js_2.h, render: core_js_2.render, hydrate: core_js_2.hydrate, renderSSR: ssr_js_1.renderSSR, isSSR: core_js_2.isSSR };
	var jsx_js_1 = jsx$1;
	Object.defineProperty(exports, "jsx", { enumerable: true, get: function () { return jsx_js_1.jsx; } });
	var lazy_js_1 = lazy;
	Object.defineProperty(exports, "hydrateLazy", { enumerable: true, get: function () { return lazy_js_1.hydrateLazy; } });
	var helpers_js_1 = helpers;
	Object.defineProperty(exports, "nodeToString", { enumerable: true, get: function () { return helpers_js_1.nodeToString; } });
	Object.defineProperty(exports, "task", { enumerable: true, get: function () { return helpers_js_1.task; } });
	var ssr_js_2 = ssr;
	Object.defineProperty(exports, "renderSSR", { enumerable: true, get: function () { return ssr_js_2.renderSSR; } });
	var fragment_js_1 = fragment;
	Object.defineProperty(exports, "Fragment", { enumerable: true, get: function () { return fragment_js_1.Fragment; } });
	var store_js_1 = store;
	Object.defineProperty(exports, "Store", { enumerable: true, get: function () { return store_js_1.Store; } });
	var context_js_1 = context;
	Object.defineProperty(exports, "createContext", { enumerable: true, get: function () { return context_js_1.createContext; } });
	Object.defineProperty(exports, "useContext", { enumerable: true, get: function () { return context_js_1.useContext; } });
	var withStyles_js_1 = withStyles$1;
	Object.defineProperty(exports, "withStyles", { enumerable: true, get: function () { return withStyles_js_1.withStyles; } });
	var customElementsMode_js_1 = customElementsMode;
	Object.defineProperty(exports, "defineAsCustomElements", { enumerable: true, get: function () { return customElementsMode_js_1.defineAsCustomElements; } });
	// version
	var helpers_js_2 = helpers;
	Object.defineProperty(exports, "printVersion", { enumerable: true, get: function () { return helpers_js_2.printVersion; } });
	var version_js_1 = version;
	Object.defineProperty(exports, "VERSION", { enumerable: true, get: function () { return version_js_1.VERSION; } });
	
} (lib));

const icdata = (await import(`//plugins/${window.getThemeName()}/config/icons.js`)).default;
const datapath$1 = `//plugins/${window.getThemeName()}/`;
function openConfigs() {
  window.openPluginsFolder(`${getThemeName()}/config`);
}
function openAssets() {
  window.openPluginsFolder(`${getThemeName()}/assets`);
}
class ThemePresetSettings {
  createThemeMenu = async (root) => {
    const l_reload_client = await getString("reload-client");
    const l_open_assets = await getString("l.open_assets");
    const l_open_configs = await getString("l.open_configs");
    const l_theme_releases = await getString("l.theme_releases");
    const l_open_settings = await getString("l.open_settings");
    class LoaderMenu extends lib.Component {
      visible = false;
      frame = null;
      opener = null;
      didMount() {
        this.opener = document.querySelector("div[action=settings]");
        this.opener?.addEventListener("click", (e) => {
          if (!this.visible) {
            e.stopImmediatePropagation();
            this.show(true);
          }
        });
      }
      show(on) {
        this.visible = on;
        this.update();
        if (this.visible) {
          this.frame?.shadowRoot?.querySelector("lol-uikit-close-button")?.addEventListener("click", () => this.show(false));
        }
      }
      showDefaultSettings() {
        this.opener?.click();
        this.show(false);
      }
      render() {
        return lib.jsx`
					<div style="position: absolute; inset: 0px; z-index: 8500" hidden=${!this.visible || void 0}>
						<lol-uikit-full-page-backdrop style="display: flex; align-items: center; justify-content: center; position: absolute; inset: 0px; background: linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.8) 93%);" />
						<div class="dialog-confirm" style="display: flex; align-items: center; justify-content: center; position: absolute; inset: 0px">
							<lol-uikit-dialog-frame ref=${(el) => this.frame = el} class="dialog-frame" orientation="bottom" close-button="false">
								<div class="dialog-content">
									<lol-uikit-content-block class="app-controls-exit-dialog" type="dialog-medium" style="position: relative; overflow: hidden">
										<div style="position: absolute; top: 60px">
											<img src="${datapath$1}assets/Icon/Plugins-icons/${icdata["LL_Settings"]}" style="object-fit: cover; width: 290px; transform: scale(2.5); margin-left: 100px; filter: brightness(0.7)">
										</div>
										</div>
										<div style="position: relative">
											<div style="margin-bottom: 24px"> 
												<h4 style="padding: 6px 0">Elaina-V4</h4>
											</div>
											<hr class="heading-spacer" />
											<div style="display: flex; flex-direction: column; align-items: center; gap: 12px">
												<lol-uikit-flat-button-secondary style="display:inline-block; width: 250px" onClick=${() => window.restartClient()}>
													${l_reload_client} (Ctrl-Shift-R)
												</lol-uikit-flat-button-secondary>
												<lol-uikit-flat-button-secondary style="display:inline-block; width: 250px" onClick=${() => openAssets()}>
													${l_open_assets}
												</lol-uikit-flat-button-secondary>
												<lol-uikit-flat-button-secondary style="display:inline-block; width: 250px" onClick=${() => openConfigs()}>
													${l_open_configs}
												</lol-uikit-flat-button-secondary>
											</div>
											<hr class="heading-spacer" />
											<p style="padding: 20px 0" class="lol-settings-code-of-conduct-link lol-settings-window-size-text">
												<a href="https://github.com/Elaina69/Elaina-V4/releases" target="_blank">${l_theme_releases}</a>
											</p>
										</div>
									</lol-uikit-content-block>
								</div>
								<lol-uikit-flat-button-group type="dialog-frame">
									<lol-uikit-flat-button tabindex="1" class="button-accept" onClick=${() => this.showDefaultSettings()}>${l_open_settings}</lol-uikit-flat-button>
								</lol-uikit-flat-button-group>
							</lol-uikit-dialog-frame>
						</div>
					</div>
				`;
      }
    }
    lib.render(lib.jsx`<${LoaderMenu} />`, root);
  };
  main = async () => {
    const manager = () => document.getElementById("lol-uikit-layer-manager-wrapper");
    const root = document.createElement("div");
    if (ElainaData.get("Old-League-Loader-Settings")) {
      while (!manager())
        await utils.stop(300);
      await this.createThemeMenu(root);
      manager()?.prepend(root);
    }
  };
}

const text = await (await fetch(`//plugins/${getThemeName()}/config/customStatus.txt`)).text();
class CustomStatus {
  i = 0;
  sendCustomStatus = async () => {
    let statusMessage = JSON.stringify(text);
    statusMessage = statusMessage.replaceAll("\n", "\\n");
    statusMessage = statusMessage.replaceAll("\r", "\\r");
    statusMessage = statusMessage.replaceAll('"', "");
    let MultiStatus = statusMessage.split("\\r\\n(end status)\\r\\n");
    if (this.i == MultiStatus.length - 1) {
      this.i = 0;
    } else {
      this.i++;
    }
    await fetch("/lol-chat/v1/me", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: `{"statusMessage": "${MultiStatus[this.i]}"}`
    });
  };
  sendLocalStatus = async () => {
    const statusCard = document.querySelector(".hover-card-status-message");
    let MultiStatus = text.split("(end status)");
    if (statusCard) {
      if (this.i == MultiStatus.length - 1) {
        this.i = 0;
      } else {
        this.i++;
      }
      statusCard.textContent = MultiStatus[this.i];
    }
  };
  main = () => {
    if (!ElainaData.get("Custom-Status-Local")) {
      window.setInterval(async () => {
        await this.sendCustomStatus();
      }, ElainaData.get("status-delay"));
    } else {
      window.setInterval(async () => {
        await this.sendLocalStatus();
      }, ElainaData.get("status-delay"));
    }
  };
}

let queue_accepted = false;
class AutoAccept {
  autoAcceptQueueButtonSelect() {
    const element = document.getElementById("autoAcceptQueueButton");
    if (element?.attributes.selected != void 0) {
      ElainaData.set("auto_accept", false);
      element.removeAttribute("selected");
    } else {
      element?.setAttribute("selected", "true");
      ElainaData.set("auto_accept", true);
    }
  }
  fetch_or_create_champselect_buttons_container() {
    try {
      document.querySelector(".cs-buttons-container")?.remove();
    } catch {
    }
    const div = document.createElement("div");
    div.className = "cs-buttons-container";
    let nor = document.querySelector(".v2-footer-notifications.ember-view");
    let tft = document.querySelector(".parties-footer-notifications.ember-view");
    if (nor) {
      nor.append(div);
      return div;
    } else if (tft) {
      tft?.append(div);
      return div;
    }
  }
  acceptMatchmaking = async () => {
    await fetch("/lol-matchmaking/v1/ready-check/accept", { method: "POST" });
  };
  autoAcceptCallback = async (message) => {
    utils.phase = JSON.parse(message["data"])[2]["data"];
    if (utils.phase == "ReadyCheck" && ElainaData.get("auto_accept") && !queue_accepted) {
      await this.acceptMatchmaking(), queue_accepted = true;
    } else if (utils.phase != "ReadyCheck") {
      queue_accepted = false;
    }
  };
  createButton = async (element) => {
    const newOption = document.createElement("lol-uikit-radio-input-option");
    const container = this.fetch_or_create_champselect_buttons_container();
    const Option2 = document.createElement("div");
    newOption.setAttribute("id", "autoAcceptQueueButton");
    newOption.setAttribute("onclick", "window.autoAcceptQueueButtonSelect()");
    Option2.classList.add("auto-accept-button-text");
    Option2.innerHTML = await getString("auto_accept");
    if (ElainaData.get("auto_accept")) {
      newOption.setAttribute("selected", "");
    }
    if (element && !document.getElementById("autoAcceptQueueButton")) {
      if (ElainaData.get("auto_accept_button")) {
        container?.append(newOption);
        newOption.append(Option2);
      }
    }
  };
  main = (auto_accept_button = true) => {
    window.autoAcceptQueueButtonSelect = this.autoAcceptQueueButtonSelect;
    observer.subscribeToElementCreation(".v2-lobby-root-component.ember-view .v2-footer-notifications.ember-view", async (element) => {
      await this.createButton(element);
    });
    observer.subscribeToElementCreation(".tft-footer-container.ember-view .parties-footer-notifications.ember-view", async (element) => {
      await this.createButton(element);
    });
    if (auto_accept_button) {
      utils.subscribe_endpoint("/lol-gameflow/v1/gameflow-phase", this.autoAcceptCallback);
    }
  };
}

class CustomBeRp {
  RP = () => {
    let RP = document.querySelector(".currency-rp-top-up-enabled");
    let RPMac = document.querySelector(".currency-rp");
    if (RP) {
      RP.innerHTML = `${ElainaData.get("RP-data")}`;
    } else if (RPMac) {
      RPMac.innerHTML = `${ElainaData.get("RP-data")}`;
    }
  };
  BE = () => {
    let BE = document.querySelector(".currency-be-component.ember-view");
    if (BE) {
      BE.innerHTML = /* html */
      `
				<div class="currency-be-icon-container">
					<div class="currency-be-icon-static"></div>
					<lol-uikit-video type="intro" src="/fe/lol-navigation/add-blue-essence.webm" class="animation-add-blue-essence"></lol-uikit-video>
					<lol-uikit-video type="intro" src="/fe/lol-navigation/remove-blue-essence.webm" class="animation-remove-blue-essence"></lol-uikit-video>
				</div>
				${ElainaData.get("BE")}
			`;
    }
  };
}

class DodgeButton {
  async exitClient() {
    await fetch(
      "/process-control/v1/process/quit",
      { method: "POST" }
    );
  }
  async dodgeQueue() {
    try {
      await fetch('/lol-login/v1/session/invoke?destination=lcdsServiceProxy&method=call&args=["","teambuilder-draft","quitV2",""]', {
        body: '["","teambuilder-draft","quitV2",""]',
        method: "POST"
      });
    } catch {
    }
    try {
      await fetch("/lol-lobby/v1/lobby/custom/cancel-champ-select", {
        method: "POST"
      });
    } catch {
    }
  }
  async generateDodgeButton(siblingDiv) {
    window.dodgeQueue = this.dodgeQueue;
    const div = document.createElement("div");
    const parentDiv = document.createElement("div");
    parentDiv.setAttribute("class", "dodge-button-container");
    parentDiv.setAttribute("style", "position: absolute; right: 10px; bottom: 57px; display: flex; align-items: flex-end;");
    div.setAttribute("class", "quit-button ember-view");
    div.setAttribute("onclick", "window.dodgeQueue()");
    div.setAttribute("id", "dodgeButton");
    const button = document.createElement("lol-uikit-flat-button");
    button.innerHTML = await getString("dodge");
    div.appendChild(button);
    parentDiv.appendChild(div);
    siblingDiv?.parentNode?.insertBefore(parentDiv, siblingDiv);
  }
  async generateExitButton(siblingDiv) {
    window.exitClient = this.exitClient;
    const div = document.createElement("div");
    const parentDiv = document.createElement("div");
    parentDiv.setAttribute("class", "exit-button-container");
    parentDiv.setAttribute("style", "position: absolute; right: 10px; bottom: 57px; display: flex; align-items: flex-end;");
    div.setAttribute("class", "quit-button ember-view");
    div.setAttribute("id", "exitButton");
    div.setAttribute("onclick", "window.exitClient()");
    const button = document.createElement("lol-uikit-flat-button");
    button.innerHTML = await getString("exit");
    div.appendChild(button);
    parentDiv.appendChild(div);
    siblingDiv?.parentNode?.insertBefore(parentDiv, siblingDiv);
  }
  main = () => {
    observer.subscribeToElementCreation(".bottom-right-buttons", (element) => {
      if (utils.phase == "ChampSelect" && element && !document.querySelector(".dodge-button-container")) {
        if (ElainaData.get("dodge-button")) {
          this.generateDodgeButton(element);
        }
      }
    });
  };
}

let datapath = `//plugins/${getThemeName()}/`;
function AddElement(parent, tag, params = [], classes = [], content = null) {
  let element = document.createElement(tag);
  params.forEach((param) => element.setAttribute(param.name, param.value));
  classes.forEach((className) => element.classList.add(className));
  if (content)
    element.innerHTML = content;
  parent.append(element);
  return element;
}
async function GetLoot() {
  let loot = {
    championShards: [],
    championSkinShards: [],
    shopTokens: [],
    chests: [],
    blueEssence: 0
  };
  await fetch("/lol-loot/v1/player-loot-map").then((response) => response.json()).then((data) => {
    Object.entries(data).forEach((item) => {
      let [key, value] = item;
      if (value.lootId === "CURRENCY_champion")
        loot.blueEssence = value.count;
      if (value.redeemableStatus !== "CHAMPION_NOT_OWNED" || value.upgradeEssenceValue !== 0) {
        if (value.lootId.includes("CHEST") && value.localizedName !== "") {
          loot.chests.push({
            name: value.localizedName,
            id: value.lootId,
            data: value
          });
        }
        if (value.localizedRecipeTitle.includes("Shop")) {
          loot.shopTokens.push({
            name: value.localizedName,
            id: value.lootId,
            data: value
          });
        }
        for (let i = 0; i < value.count; i++) {
          switch (value.displayCategories) {
            case "CHAMPION":
              loot.championShards.push({
                name: value.itemDesc,
                id: value.lootId,
                data: value
              });
              break;
            case "SKIN":
              loot.championSkinShards.push({
                name: value.itemDesc,
                id: value.lootId,
                data: value
              });
              break;
          }
        }
      }
    });
  }).catch((error) => {
    error(error);
  });
  return loot;
}
function Sum(items, prop, propMultiply = null) {
  return items.reduce(function(a, b) {
    let sum = 0;
    if (propMultiply != null)
      sum = a + prop.split(".").reduce((x, c) => x[c], b) * propMultiply.split(".").reduce((x, c) => x[c], b);
    else
      sum = a + prop.split(".").reduce((x, c) => x[c], b);
    return sum;
  }, 0);
}
function AddContextMenu(title, subTitle, items = []) {
  let container = AddElement(document.body, "div", [
    {
      name: "style",
      value: "position: absolute; z-index: 10000; left: 63px; top: 310px;"
    }
  ], ["niice-loot-helper-context-menu"]);
  let contextMenu = AddElement(container, "div", [], ["context-menu", "loot-context-menu", "context-menu-root"]);
  let header = AddElement(contextMenu, "div", [], ["context-menu-header", "disabled"]);
  AddElement(header, "div", [], ["title"], "<h5>" + title + "</h5>");
  AddElement(header, "div", [], [], subTitle);
  AddElement(header, "hr", [], ["separator"]);
  items.forEach((item) => {
    let menuItem = AddElement(contextMenu, "div", [], ["context-menu-item"]);
    if (item.actionIcon != null && item.actionIcon !== "")
      AddElement(menuItem, "div", [{
        name: "style",
        value: 'background-image: url("' + item.actionIcon + '");'
      }], ["action-icon"]);
    AddElement(menuItem, "div", [], [], '<span class="action-name">' + item.title + "</span> " + item.subTitle);
    if (item.essenceIcon != null && item.essenceIcon !== "")
      AddElement(menuItem, "div", [], ["essence-icon", "pull-right"], '<img src="' + item.essenceIcon + '"/>');
    let essenceTextClasses = ["pull-right", "essence-container", "essence-text"];
    if (item.essenceText != null && item.essenceText.toString().includes("-"))
      essenceTextClasses.push("negative-text");
    AddElement(menuItem, "div", [], essenceTextClasses, item.essenceText);
    AddElement(menuItem, "div", [], ["disabled-overlay"]);
    if (item.clickEvent != null)
      menuItem.addEventListener("click", item.clickEvent);
  });
}
function OnClickRefreshButton() {
  try {
    document.querySelectorAll(".loot-category-information").forEach((elem) => {
      elem.remove();
    });
  } catch {
  }
  CreateChapmsInformation();
  CreateSkinsInformation();
}
function OnClickOpenChestsButton() {
  let contextMenu = document.querySelector(".niice-loot-helper-context-menu");
  if (contextMenu != null)
    return;
  GetLoot().then(async (loot) => {
    let items = [];
    loot.chests.forEach(async (chest) => {
      items.push({
        title: `${await getString("open")}`,
        subTitle: chest.name,
        essenceText: chest.data.count,
        clickEvent: async () => {
          if (window.confirm(`${await getString("open-chest-prom")} ` + chest.name + "?")) {
            await fetch("/lol-loot/v1/recipes/" + chest.id + "_OPEN/craft?repeat=" + chest.data.count, {
              method: "POST",
              body: JSON.stringify([chest.id]),
              headers: {
                "Content-Type": "application/json"
              }
            }).then(async (response) => {
              if (response.status === 500) {
                await fetch("/lol-loot/v1/recipes/" + chest.id + "_OPEN/craft?repeat=" + chest.data.count, {
                  method: "POST",
                  body: JSON.stringify([chest.id, "MATERIAL_key"]),
                  headers: {
                    "Content-Type": "application/json"
                  }
                });
              }
            });
          }
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      });
    });
    items.push({
      title: `${await getString("close")}`,
      subTitle: "",
      actionIcon: "",
      essenceIcon: "",
      essenceText: "",
      clickEvent: () => {
        let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
        if (contextMenu2 != null)
          contextMenu2.remove();
      }
    });
    AddContextMenu(`${await getString("materials")}`, `${await getString("open-chest")}`, items);
  });
}
function OnClickBlueEssenceButton() {
  let contextMenu = document.querySelector(".niice-loot-helper-context-menu");
  if (contextMenu != null)
    return;
  GetLoot().then(async (loot) => {
    let keyMaps = {};
    let alreadyOwned = [];
    let duplicates = [];
    loot.championShards.forEach((item) => {
      if (item.data.itemStatus === "OWNED")
        alreadyOwned.push(item);
      let { id } = item;
      keyMaps[id] = keyMaps[id] ?? [];
      keyMaps[id].push(item);
    });
    Object.keys(keyMaps).forEach((key) => {
      if (keyMaps[key].length >= 2) {
        for (let i = 1; i < keyMaps[key].length; i++) {
          duplicates.push(keyMaps[key][i]);
        }
      }
    });
    let upgradableChampions = [];
    let championShards = loot.championShards.sort((a, b) => a.data.upgradeEssenceValue > b.data.upgradeEssenceValue ? 1 : b.data.upgradeEssenceValue > a.data.upgradeEssenceValue ? -1 : 0);
    let blueEssence = loot.blueEssence;
    championShards.forEach((item) => {
      if (item.data.itemStatus === "FREE" && blueEssence >= item.data.upgradeEssenceValue) {
        upgradableChampions.push(item);
        blueEssence -= item.data.upgradeEssenceValue;
      }
    });
    AddContextMenu(`${await getString("BE")}`, `${await getString("Champ-shards")}`, [
      {
        title: `${await getString("disenchant")}`,
        subTitle: `${await getString("duplicates")}`,
        actionIcon: "/fe/lol-loot/assets/context_menu/disenchant.png",
        essenceIcon: "/fe/lol-loot/assets/context_menu/currency_champion.png",
        essenceText: "+" + Sum(duplicates, "data.disenchantValue"),
        clickEvent: async () => {
          if (window.confirm(`${await getString("dis-dup-prom")}`)) {
            duplicates.forEach(async (item) => {
              await fetch("/lol-loot/v1/recipes/CHAMPION_RENTAL_disenchant/craft?repeat=1", {
                method: "POST",
                body: JSON.stringify([item.id]),
                headers: {
                  "Content-Type": "application/json"
                }
              });
            });
          }
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      },
      {
        title: `${await getString("disenchant")}`,
        subTitle: `${await getString("already-owned")}`,
        actionIcon: "/fe/lol-loot/assets/context_menu/disenchant.png",
        essenceIcon: "/fe/lol-loot/assets/context_menu/currency_champion.png",
        essenceText: "+" + Sum(alreadyOwned, "data.disenchantValue"),
        clickEvent: async () => {
          if (window.confirm(`${await getString("dis-owned-prom")}`)) {
            alreadyOwned.forEach(async (item) => {
              await fetch("/lol-loot/v1/recipes/CHAMPION_RENTAL_disenchant/craft?repeat=1", {
                method: "POST",
                body: JSON.stringify([item.id]),
                headers: {
                  "Content-Type": "application/json"
                }
              });
            });
          }
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      },
      {
        title: `${await getString("disenchant")}`,
        subTitle: `${await getString("all")}`,
        actionIcon: "/fe/lol-loot/assets/context_menu/disenchant.png",
        essenceIcon: "/fe/lol-loot/assets/context_menu/currency_champion.png",
        essenceText: "+" + Sum(loot.championShards, "data.disenchantValue"),
        clickEvent: async () => {
          if (window.confirm(`${await getString("dis-all-prom")}`)) {
            loot.championShards.forEach(async (item) => {
              await fetch("/lol-loot/v1/recipes/CHAMPION_RENTAL_disenchant/craft?repeat=1", {
                method: "POST",
                body: JSON.stringify([item.id]),
                headers: {
                  "Content-Type": "application/json"
                }
              });
            });
          }
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      },
      {
        title: `${await getString("upgrade")}`,
        subTitle: `${await getString("all")}`,
        actionIcon: "/fe/lol-loot/assets/context_menu/upgrade.png",
        essenceIcon: "/fe/lol-loot/assets/context_menu/currency_champion.png",
        essenceText: "-" + Sum(upgradableChampions, "data.upgradeEssenceValue"),
        clickEvent: async () => {
          if (window.confirm(`${await getString("up-all-prom")}`)) {
            upgradableChampions.forEach(async (item) => {
              await fetch("/lol-loot/v1/recipes/CHAMPION_upgrade/craft?repeat=1", {
                method: "POST",
                body: JSON.stringify([item.id, "CURRENCY_champion"]),
                headers: {
                  "Content-Type": "application/json"
                }
              });
            });
          }
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      },
      {
        title: `${await getString("close")}`,
        subTitle: "",
        actionIcon: "",
        essenceIcon: "",
        essenceText: "",
        clickEvent: () => {
          let contextMenu2 = document.querySelector(".niice-loot-helper-context-menu");
          if (contextMenu2 != null)
            contextMenu2.remove();
        }
      }
    ]);
  });
}
function CreateBlueEssenceButton() {
  let tabs = document.querySelector(".loot-display-category-tabs-container");
  if (tabs == null)
    return;
  if (document.querySelector(".blue-essence-button-container") != null)
    return;
  let container = AddElement(tabs, "div", [], ["blue-essence-button-container"]);
  let button = AddElement(container, "div", [], ["blue-essence-button"]);
  button.addEventListener("click", OnClickBlueEssenceButton);
}
function CreateRefreshButton() {
  let tabs = document.querySelector(".loot-display-category-tabs-container");
  if (tabs == null)
    return;
  if (document.querySelector(".refresh-button-container") != null)
    return;
  let container = AddElement(tabs, "div", [], ["refresh-button-container"]);
  let button = AddElement(container, "div", [], ["refresh-button"]);
  button.addEventListener("click", OnClickRefreshButton);
}
function CreateOpenChestsButton() {
  let tabs = document.querySelector(".loot-display-category-tabs-container");
  if (tabs == null)
    return;
  if (document.querySelector(".open-chests-button-container") != null)
    return;
  let container = AddElement(tabs, "div", [], ["open-chests-button-container"]);
  let button = AddElement(container, "div", [], ["open-chests-button"]);
  button.addEventListener("click", OnClickOpenChestsButton);
}
function CreateChapmsInformation() {
  let categories = document.querySelectorAll(".display-category-section");
  if (categories == null || categories.length === 0)
    return;
  if (document.querySelector(".loot-category-information") != null)
    return;
  GetLoot().then(async (loot) => {
    AddElement(categories[1].querySelector(".title-text"), "span", [
      {
        name: "style",
        value: "margin-left: 5px;"
      }
    ], ["loot-category-information"], "(" + loot.championShards.length + " " + await getString("shards") + " | " + await getString("worth") + " " + Sum(loot.championShards, "data.disenchantValue", "data.count") + ' <img style="margin-bottom: -4px;" src="/fe/lol-loot/assets/context_menu/currency_champion.png"/>)');
  });
}
function CreateSkinsInformation() {
  let categories = document.querySelectorAll(".display-category-section");
  if (categories == null || categories.length === 0)
    return;
  if (document.querySelector(".loot-category-information") != null)
    return;
  GetLoot().then(async (loot) => {
    AddElement(categories[2].querySelector(".title-text"), "span", [
      {
        name: "style",
        value: "margin-left: 5px;"
      }
    ], ["loot-category-information"], "(" + loot.championSkinShards.length + " " + await getString("shards") + " | " + await getString("worth") + " " + Sum(loot.championSkinShards, "data.disenchantValue", "data.count") + ' <img style="margin-bottom: -4px;" src="/fe/lol-loot/assets/context_menu/currency_cosmetic.png"/>)');
  });
}
class LootHelper {
  main = () => {
    utils.addStyle(
      /*css*/
      `
            @import url("${datapath}assets/styles/components/loothelper.css");
            :root {
                --OC_button:url("${datapath}assets/icon/plugins-icons/button-open-chests.png");
                --BE_button:url("${datapath}assets/icon/plugins-icons/button-blue-essence.png");
                --BE_hover:url("${datapath}assets/icon/plugins-icons/button-blue-essence-hover.png");
                --BE_active:url("${datapath}assets/icon/plugins-icons/button-blue-essence-click.png");
                --rbutton:url("${datapath}assets/icon/plugins-icons/button-refresh.png");
                --rhover:url("${datapath}assets/icon/plugins-icons/button-refresh-hover.png");
                --ractive:url("${datapath}assets/icon/plugins-icons/button-refresh-click.png");
                --OC_hover:url("${datapath}assets/icon/plugins-icons/button-open-chests-hover.png");
                --OC_active:url("${datapath}assets/icon/plugins-icons/button-open-chests-click.png");
            }
        `
    );
    observer.subscribeToElementCreation(".loot-inventory-grid ", (element) => {
      log$1("%cLoot helper loaded", "color: #e4c2b3");
      OnClickRefreshButton();
      window.setTimeout(() => {
        OnClickRefreshButton();
      }, 2e3);
    });
    observer.subscribeToElementCreation(".loot-display-category-tabs-container", (element) => {
      CreateRefreshButton();
      CreateOpenChestsButton();
      CreateBlueEssenceButton();
    });
    observer.subscribeToElementCreation(".loot-tray.ember-view", (element) => {
      element.setAttribute("style", "margin-top: 0px;");
    });
  };
}

const SELECTORS = `
    .banner-summoner-name,
    .chat-gnt,
    .chat-name,
    .conversation-title,
    .custom-member-name,
    .hover-card-game-name,
    .hover-card-game-tag,
    .hover-card-name,
    .lol-leagues-list-col-3.lol-leagues-list-col,
    .lol-leagues-list-item.me.current.ember-view .rank-standing-row-component,
    .match-details-team-list .player-history-mode,
    .member-name,
    .name,
    .name-text,
    .parties-player-name,
    .player-name,
    .prompted-voting-candidate-name,
    .scoreboard-row-player-name,
    .style-profile-search-trail-summoner-name,
    .style-profile-summoner-name,
    .message-name,
    .system-message,
    .invite-info-name,
    .lol_parties__invite_dialog_name-and-context,
    .chat-name,
    .chat-gnt,
    .message-box-messages-system-message,
    .reform-card-chat-log-name,
    .hover-card-name,
    .hover-card-game-name,
    .hover-card-game-tag,
    .create-panel-summoner-name,
    .create-panel-game-name
`;
class NameSpoofer {
  updateNames(root = document) {
    const Name = ElainaData.get("Spoof-name");
    const spoof = ElainaData.get("Name-Spoofer");
    if (!spoof)
      return;
    const elements = root.querySelectorAll(SELECTORS);
    elements.forEach((element) => {
      if (element.textContent !== Name) {
        element.textContent = Name;
      }
    });
    const systemMessages = root.querySelectorAll(".system-message");
    systemMessages.forEach((sysMessage) => {
      if (sysMessage.textContent !== "🐱‍👤") {
        sysMessage.textContent = "🐱‍👤";
      }
    });
  }
  observeChanges(target) {
    new MutationObserver(() => this.updateNames(target)).observe(target, {
      childList: true,
      subtree: true
    });
  }
  main = () => {
    const manager = document.getElementById("rcp-fe-viewport-root");
    if (manager) {
      this.observeChanges(manager);
    }
    const myMessageBox = document.getElementById("embedded-messages-frame");
    if (myMessageBox && myMessageBox.contentDocument) {
      this.observeChanges(myMessageBox.contentDocument);
    }
    setInterval(this.updateNames, 100);
  };
}

let covert_status = "chat";
class OfflineMode {
  possible_status = ["dnd", "chat", "away", "offline", "mobile"];
  get_status_by_icon() {
    let element = document.querySelector(".availability-icon");
    if (element) {
      for (let elem of this.possible_status) {
        if (element.classList.contains(elem)) {
          return elem;
        }
      }
    }
    return "chat";
  }
  switch_between_status = async () => {
    let status = this.get_status_by_icon();
    let availability = status == "chat" ? "mobile" : status == "mobile" ? "dnd" : status == "dnd" ? "away" : status == "away" ? "offline" : status == "offline" ? "chat" : "chat";
    log$1(`Changed status to ${availability}`);
    await fetch("/lol-chat/v1/me", {
      "headers": {
        "content-type": "application/json"
      },
      "body": `{"availability":"${availability}"${availability == "offline" || availability == "away" ? `,"lol":{"gameStatus":"outOfGame"}` : availability == "dnd" ? `,"lol":{"gameStatus":"inGame"}` : ``}}`,
      "method": "PUT"
    });
    for (let i = 0; i < this.possible_status.length; i++) {
      document.querySelector(".availability-icon")?.classList.remove(this.possible_status[i]);
    }
    document.querySelector(".availability-icon")?.classList.add(availability);
    covert_status = availability;
  };
  async patchStatus() {
    await fetch("/lol-chat/v1/me", {
      "headers": {
        "content-type": "application/json"
      },
      "body": `{"availability":"${covert_status}","lol":{"gameStatus":"outOfGame"}}`,
      "method": "PUT"
    });
  }
  champSelectPatchStatus = async (message) => {
    let phase = JSON.parse(message["data"])[2]["data"];
    if (phase == "ChampSelect" && (covert_status == "offline" || covert_status == "away")) {
      await this.patchStatus();
    }
  };
  main = () => {
    window.switch_between_status = this.switch_between_status;
    let availabilityButtonMutationObserver = async () => {
      let circle_status = document.querySelector(".availability-hitbox:not(.offline-mode-available), .availability-hitbox:not([onclick])");
      let circle_status_custom = document.querySelectorAll(".availability-hitbox.offline-mode-available");
      if (circle_status) {
        circle_status.classList.add("offline-mode-available");
        circle_status.outerHTML = circle_status.outerHTML;
        document.querySelector(".availability-hitbox")?.setAttribute("onclick", "window.switch_between_status()");
        let status = (await (await fetch("/lol-chat/v1/me")).json()).availability;
        let status_icon = this.get_status_by_icon();
        if (this.get_status_by_icon() !== status) {
          document.querySelector(".availability-icon")?.classList.remove(status_icon);
          document.querySelector(".availability-icon")?.classList.add(status);
        }
      }
      if (covert_status == "offline") {
        await this.patchStatus();
      }
      if (circle_status_custom.length > 1) {
        circle_status_custom.forEach((elem, index) => {
          if (index) {
            elem.remove();
          }
        });
      }
    };
    utils.subscribe_endpoint("/lol-gameflow/v1/gameflow-phase", this.champSelectPatchStatus);
    utils.routineAddCallback(availabilityButtonMutationObserver, ["availability-hitbox", "status-message"]);
  };
}

class Practice5vs5 {
  createButton = (element) => {
    let button = document.createElement("lol-uikit-flat-button");
    button.id = "prac-button";
    button.textContent = "5v5 Practice";
    button.style.marginRight = "10px";
    button.onclick = async () => {
      await fetch("/lol-lobby/v2/lobby", {
        method: "POST",
        body: JSON.stringify(
          { "customGameLobby": { "configuration": { "gameMode": "PRACTICETOOL", "gameMutator": "", "gameServerRegion": "", "mapId": 11, "mutators": { "id": 1 }, "spectatorPolicy": "AllAllowed", "teamSize": 5 }, "lobbyName": "Elaina Practice room", "lobbyPassword": null }, "isCustom": true }
        ),
        headers: { "Content-Type": "application/json" }
      });
    };
    element.insertBefore(button, element.children[1]);
  };
  main = () => {
    observer.subscribeToElementCreation(".parties-game-navs.ember-view", (element) => {
      if (document.getElementById("prac-button"))
        return;
      else
        this.createButton(element);
    });
  };
}

class InviteAllFriends {
  setDefaultFriendsListData = () => {
    if (!ElainaData.has("frGroupName")) {
      ElainaData.set("frGroupName", 0);
    }
    if (!ElainaData.has("grouplist")) {
      ElainaData.set("grouplist", []);
    }
    if (!ElainaData.has("friendslist")) {
      ElainaData.set("friendslist", []);
    }
  };
  refreshFriendsList = async () => {
    try {
      const [friends, groups] = await Promise.all([
        fetch("/lol-chat/v1/friends").then((res) => res.json()),
        fetch("/lol-chat/v1/friend-groups").then((res) => res.json())
      ]);
      if (ElainaData.get("grouplist").length !== groups.length || ElainaData.get("friendslist").length !== friends.length) {
        ElainaData.set("friendslist", friends.map((friend) => ({
          summonerId: friend.summonerId,
          groupId: friend.groupId,
          availability: friend.availability
        })));
        ElainaData.set("grouplist", groups.map((group) => ({
          id: group.id,
          name: group.name
        })));
        document.getElementById("inviteAllDiv")?.remove();
        this.addInviteAllButton();
        log$1("Friends list refreshed.");
      }
    } catch (error) {
      log$1("Error refreshing friends list:", error);
    }
  };
  addInviteAllButton = async () => {
    if (document.querySelector(".lobby-header-buttons-container") != null) {
      let groupList = { "name": [], "id": [] };
      for (let i = 0; i < ElainaData.get("grouplist").length; i++) {
        groupList["id"].push(ElainaData.get("grouplist")[i]["id"]);
        groupList["name"].push(ElainaData.get("grouplist")[i]["name"]);
      }
      const mainDiv = document.createElement("div");
      mainDiv.id = "inviteAllDiv";
      mainDiv.style.display = "flex";
      let button = document.createElement("lol-uikit-flat-button");
      button.textContent = "Invite all";
      button.onclick = async () => {
        await this.refreshFriendsList();
        let Invited = 0;
        let fakerun = new Promise(() => {
        });
        window.Toast.promise(fakerun, {
          loading: "Inviting all...",
          success: "",
          error: ""
        });
        for (let i = 0; i < ElainaData.get("friendslist").length; i++) {
          if (ElainaData.get("frGroupName") == ElainaData.get("friendslist")[i]["groupId"] && ElainaData.get("friendslist")[i]["availability"] == "chat") {
            let invite = await fetch("/lol-lobby/v2/lobby/invitations", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify([{ "toSummonerId": ElainaData.get("friendslist")[i]["summonerId"] }])
            });
            if (invite.status == 200)
              Invited++;
          }
        }
        window.Toast.success(`Invited ${Invited} friends`);
      };
      let div = document.createElement("div");
      div.classList.add("Dropdown-div");
      let dropdown = document.createElement("lol-uikit-framed-dropdown");
      dropdown.classList.add("lol-settings-general-dropdown");
      dropdown.style.cssText = "margin-right: 10px; width: 198px;";
      for (let i = 0; i < groupList["id"].length; i++) {
        let el = document.createElement("lol-uikit-dropdown-option");
        el.setAttribute("slot", "lol-uikit-dropdown-option");
        el.innerText = groupList["name"][i];
        el.onclick = () => {
          ElainaData.set("frGroupName", groupList["id"][i]);
        };
        if (ElainaData.get("frGroupName") == groupList["id"][i]) {
          el.setAttribute("selected", "true");
        }
        dropdown.appendChild(el);
      }
      div.append(dropdown);
      mainDiv.append(div, button);
      let gameBar = document.querySelector(".lobby-header-buttons-container");
      if (!document.querySelector("#inviteAllDiv")) {
        gameBar?.insertBefore(mainDiv, gameBar.children[1]);
      }
    }
  };
  main = () => {
    this.setDefaultFriendsListData();
    observer.subscribeToElementCreation(".v2-header-component.ember-view", (element) => {
      this.refreshFriendsList();
      this.addInviteAllButton();
    });
  };
}

class ForceJungLane {
  async forceJungle() {
    await fetch("/lol-champ-select/v1/session/my-selection", {
      "headers": {
        "content-type": "application/json"
      },
      "body": '{"spell1Id":11,"spell2Id":4}',
      "method": "PATCH"
    });
  }
  async forceLane() {
    await fetch("/lol-champ-select/v1/session/my-selection", {
      "headers": {
        "content-type": "application/json"
      },
      "body": '{"spell1Id":7,"spell2Id":4}',
      "method": "PATCH"
    });
  }
  main = () => {
    window.addEventListener("keydown", async (event) => {
      let key = event.key;
      if (event.altKey && key == "j") {
        await this.forceJungle();
      }
      if (event.altKey && key == "l") {
        await this.forceLane();
      }
    });
  };
}

async function subscribe_endpoint(endpoint, callback) {
  const getUri = document.querySelector('link[rel="riot:plugins:websocket"]');
  const uri = getUri.href;
  const ws = new WebSocket(uri, "wamp");
  log$1(uri);
  ws.onopen = () => ws.send(JSON.stringify([5, "OnJsonApiEvent" + endpoint.replace(/\//g, "_")]));
  ws.onmessage = callback;
}
async function fetch_riotclient_credentials() {
  await fetch("/riotclient/command-line-args", {
    "method": "GET"
  }).then((response) => response.json()).then((data) => {
    data.forEach((elem) => {
    });
  });
}
let debugLogEndpoints = async (message) => {
  if (ElainaData.get("Debug-mode")) {
    console.log(
        JSON.parse(message["data"])[2]["uri"],
        JSON.parse(message["data"])[2]["data"]
      );
  }
};
window.addEventListener("load", () => {
  fetch_riotclient_credentials();
  if (ElainaData.get("Debug-mode")) {
    subscribe_endpoint("", debugLogEndpoints);
  }
});

log$1("By %cElaina Da Catto", "color: #e4c2b3");
log$1("%cMeow ~~~", "color: #e4c2b3");
log$1("Importing theme contents");
function init(context) {
  log$1("Initializing theme");
  Settings(context);
  transparentLobby(context);
  AutoQueue(context);
  skipHonor(context);
}
class ElainaTheme {
  async main() {
    const checkUpdate = new CheckUpdate();
    checkUpdate.main();
    const applyUI = new ApplyUI();
    await applyUI.main();
    const filters = new Filters();
    filters.main();
    const loadCss = new LoadCss();
    loadCss.main();
    const themePresetSettings = new ThemePresetSettings();
    themePresetSettings.main();
    const customBeRp = new CustomBeRp();
    const autoAccept = new AutoAccept();
    autoAccept.main(ElainaData.get("auto_accept_button"));
    const customStatus = new CustomStatus();
    if (ElainaData.get("Custom-Status") && ElainaData.get("Custom-profile-hover"))
      customStatus.main();
    const dodgeButton = new DodgeButton();
    dodgeButton.main();
    const forceJungleLane = new ForceJungLane();
    forceJungleLane.main();
    const inviteAllFriends = new InviteAllFriends();
    if (ElainaData.get("Enable-Invite-Fr"))
      inviteAllFriends.main();
    const lootHelper = new LootHelper();
    if (ElainaData.get("loot-helper"))
      lootHelper.main();
    const nameSpoofer = new NameSpoofer();
    nameSpoofer.main();
    const practice5vs5 = new Practice5vs5();
    if (!ElainaData.get("aram-only"))
      practice5vs5.main();
    const offlineMode = new OfflineMode();
    offlineMode.main();
    window.setInterval(() => {
      if (ElainaData.get("Custom_RP"))
        customBeRp.RP();
      if (ElainaData.get("Custom_BE"))
        customBeRp.BE();
    }, 1e3);
  }
}
const elainaTheme = new ElainaTheme();
window.addEventListener("load", async () => {
  await elainaTheme.main();
  if (ElainaData.get("Dev-mode"))
    window.upl = upl;
});

export { init };
