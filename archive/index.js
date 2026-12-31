const translations = {
    "en-us": {
        "title": "Internet Forums Archive",
        "iconAlt": "Icon",
        "header": " Internet Forums Archive",
        "intro": "I have archived some forums' pages here:",
        "klp": "KLPBBS (klpbbs.com):",
        "klp:": "KLPBBS: ",
        "klpbbs": "Minecraft Creeper Forum",
        "period": ".",
        "beautyPrefix": "KLPBBS (With ",
        "beauty": "KLPBBS Beauty Script",
        "beautySuffix": "): ",
        "NGA": "NGA (ngabbs.com):",
        "nga_tid18212465": "[Exam] [Civil Service] [Aptitude Test + Interview] A potentially quite detailed and unique post sharing personal experience — NGA Player Community",
        "backPrefix": "Back to ",
        "home": "Homepage",
        "backSuffix": ".",
        "localTime": "Local Time",
        "hour12": "12H",
        "hour24": "24H",
        "seconds": "Show/Hide Seconds",
        "copyright": "© 2026 My own website, all rights reserved.",
        "credit1": "√ The Safi'jiiva and Xeno'jiiva background image comes from ",
        "credit2": " and was created by ",
        "credit3": ". This site has obtained ",
        "permission": "permission",
        "credit4": " to use it."
    },
    "zh-hans": {
        "title": "网络论坛档案馆",
        "iconAlt": "图标",
        "header": " 网络论坛档案馆",
        "intro": "我在这里保存了一些网络论坛的页面：",
        "klp": "苦力怕论坛（klpbbs.com）:",
        "klp:": "苦力怕论坛：",
        "klpbbs": "Minecraft苦力怕论坛",
        "period": "。",
        "beautyPrefix": "KLPBBS（使用",
        "beauty": "KLPBBS Beauty脚本",
        "beautySuffix": "）：",
        "NGA": "艾泽拉斯国家地理（ngabbs.com）：",
        "nga_tid18212465": "[考试] [公务员] [行测+面试] 可能是一篇比较详细而独特的经验帖 NGA玩家社区",
        "backPrefix": "返回",
        "home": "首页",
        "backSuffix": "。",
        "localTime": "本地时间",
        "hour12": "12小时制",
        "hour24": "24小时制",
        "seconds": "显示/隐藏秒",
        "copyright": "© 2026 我的个人网站，保留所有权利。",
        "credit1": "√ 冥赤龙和冥灯龙背景图片来自",
        "credit2": "，作者为",
        "credit3": "。本站已获得其",
        "permission": "授权",
        "credit4": "使用该图片。"
    },
    "zh-hant": {
        "title": "網絡論壇檔案館",
        "iconAlt": "圖標",
        "header": " 網絡論壇檔案館",
        "intro": "我在這裏保存了一些網絡論壇的頁面：",
        "klp": "苦力怕論壇（klpbbs.com）:",
        "klp:": "苦力怕論壇：",
        "klpbbs": "Minecraft苦力怕論壇",
        "period": "。",
        "beautyPrefix": "KLPBBS（使用",
        "beauty": "KLPBBS Beauty指令碼",
        "beautySuffix": "）：",
        "NGA": "艾澤拉斯國家地理（ngabbs.com）：",
        "nga_tid18212465": "[考試] [公務員] [行測+面試] 可能是一篇比較詳細而獨特的經驗帖 NGA玩家社區",
        "backPrefix": "返回",
        "home": "首頁",
        "backSuffix": "。",
        "localTime": "本地時間",
        "hour12": "12小時制",
        "hour24": "24小時制",
        "seconds": "顯示／隱藏秒數",
        "copyright": "© 2026 我的個人網站，保留所有權利。",
        "credit1": "√ 冥赤龍與冥燈龍背景圖片來自",
        "credit2": "，作者為",
        "credit3": "。本站已獲得其",
        "permission": "授權",
        "credit4": "使用該圖片。"
    }
};

function changeLanguage(lang) {
    if (!Object.hasOwn(translations, lang)) lang = 'en-us';
    document.querySelectorAll('[data-key]').forEach(element => {
        element.textContent = translations[lang][element.dataset.key];
    });
    document.querySelectorAll('[data-key-alt]').forEach(element => {
        element.alt = translations[lang][element.dataset.keyAlt];
    });
    document.documentElement.lang = lang;
    document.getElementById('languageSelect').value = lang;
    document.getElementById('homeLink').href = `https://flashdragon.top/?lang=${lang}`;
    if (typeof updateDateDisplay === 'function') updateDateDisplay(new Date());
}
window.addEventListener('DOMContentLoaded', () => {
    changeLanguage(siteLanguage.resolve());
    document.getElementById('languageSelect').addEventListener('change', event => {
        siteLanguage.save(event.target.value);
        changeLanguage(event.target.value);
    });
});
