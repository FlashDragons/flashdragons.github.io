const labels = {
    title: ['Online Toolbox', '在线工具箱', '線上工具箱'],
    privacy: ['Processed in your browser. Your text stays on this device.', '所有转换都在浏览器中完成，输入内容不会上传。', '所有轉換都在瀏覽器中完成，輸入內容不會上傳。'],
    input: ['Input', '输入', '輸入'],
    output: ['Result', '结果', '結果'],
    clear: ['Clear', '清空', '清空'],
    copy: ['Copy', '复制', '複製'],
    copied: ['Copied', '已复制', '已複製'],
    manual: ['Copy the selected text manually', '请手动复制选中的内容', '請手動複製選取的內容'],
    format: ['Format', '格式化', '格式化'],
    minify: ['Minify', '压缩', '壓縮'],
    encode: ['Encode', '编码', '編碼'],
    decode: ['Decode', '解码', '解碼'],
    stats: ['Text stats', '文本统计', '文字統計'],
    chars: ['Code points', '字符数（码点）', '字元數（碼點）'],
    lines: ['Lines', '行数', '行數'],
    bytes: ['UTF-8 bytes', 'UTF-8 字节数', 'UTF-8 位元組數'],
    error: ['Invalid input for this operation', '输入格式有误，请检查后重试', '輸入格式有誤，請檢查後重試']
};

function encode64(text) {
    let binary = '';
    for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
    return btoa(binary);
}

function decode64(text) {
    const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

const byId = id => document.getElementById(id);
const input = byId('input'), output = byId('output'), message = byId('message');
const first = byId('first'), second = byId('second'), lang = byId('lang');
const tabs = document.querySelectorAll('nav button');
const t = key => labels[key][lang.selectedIndex];
const operations = [
    [s => JSON.stringify(JSON.parse(s), null, 2), s => JSON.stringify(JSON.parse(s))],
    [encodeURIComponent, decodeURIComponent],
    [encode64, decode64]
];
const hints = ['{"name":"FlashDragon","tools":4}', 'hello world & 你好', 'FlashDragon 🐉', ''];
let active = 0;

function refresh() {
    message.textContent = '';
    const s = input.value;
    output.value = active === 3 ? [
        t('chars') + '  ' + Array.from(s).length,
        t('lines') + '  ' + (s ? s.split('\n').length : 0),
        t('bytes') + '  ' + new TextEncoder().encode(s).length
    ].join('\n') : '';
}

function selectTool(index) {
    active = index;
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === index)));
    input.placeholder = hints[index];
    first.hidden = second.hidden = index === 3;
    first.textContent = t(index ? 'encode' : 'format');
    second.textContent = t(index ? 'decode' : 'minify');
    refresh();
}

function translate() {
    document.documentElement.lang = lang.value;
    document.title = t('title') + ' · FlashDragon';
    byId('home').href = 'https://flashdragon.top/?lang=' + lang.value;
    document.querySelectorAll('[data-label]').forEach(el => el.textContent = t(el.dataset.label));
    selectTool(active);
}

tabs.forEach((tab, i) => tab.onclick = () => selectTool(i));
[first, second].forEach((button, i) => button.onclick = () => {
    refresh();
    try {
        output.value = operations[active][i](input.value);
    } catch {
        message.textContent = t('error');
    }
});
input.oninput = refresh;
byId('clear').onclick = () => {
    input.value = '';
    refresh();
    input.focus();
};
byId('copy').onclick = async () => {
    if (!output.value) return;
    try {
        await navigator.clipboard.writeText(output.value);
        message.textContent = t('copied');
    } catch {
        output.select();
        message.textContent = t('manual');
    }
};
lang.onchange = () => {
    siteLanguage.save(lang.value);
    const url = new URL(location.href);
    url.searchParams.set('lang', lang.value);
    history.replaceState(null, '', url);
    translate();
};
lang.value = siteLanguage.resolve();
translate();
