const updateSteamCard = (() => {
    let request;
    let currentLang;

    async function loadData() {
        const response = await fetch('/json/steam-data.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error('Steam data HTTP ' + response.status);
        return response.json();
    }

    return async function (lang, t) {
        currentLang = lang;
        document.getElementById('updated').textContent = t.steamPending;
        request ??= loadData();
        let data;
        try {
            data = await request;
        } catch (error) {
            request = undefined;
            console.error(error);
            return;
        }
        if (lang !== currentLang) return;

        const formatNumber = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
        const profileLinks = [document.getElementById('profile-link-avatar'), document.getElementById('profile-name')];

        profileLinks.forEach((link) => { link.href = data.profile.url; });
        document.getElementById('profile-name').textContent = data.profile.name;
        document.getElementById('avatar').src = data.profile.avatar;
        document.getElementById('owned').textContent = formatNumber.format(data.summary.owned);
        document.getElementById('played').textContent = formatNumber.format(data.summary.played);
        document.getElementById('hours').textContent = `${formatNumber.format(data.summary.hours)}h`;
        document.getElementById('average').textContent = `${formatNumber.format(data.summary.average)}h`;

        if (data.updatedAt) {
            const updated = new Date(data.updatedAt);
            const time = document.getElementById('updated');
            time.dateTime = updated.toISOString();
            // 使用访客系统时区显示数据实际更新时刻（包括夏令时）。
            time.textContent = updated.toLocaleString(lang, {
                year: 'numeric', month: '2-digit', day: '2-digit',
                hour: '2-digit', minute: '2-digit', second: '2-digit',
                hourCycle: 'h23', timeZoneName: 'shortOffset'
            });
        }

        const games = Object.values(data.games)
            .filter(game => (game.playtime_forever ?? game.hours) > 0)
            .sort((a, b) => (b.playtime_forever ?? b.hours * 60) - (a.playtime_forever ?? a.hours * 60))
            .slice(0, 6);
        const gamesRoot = document.getElementById('games');

        gamesRoot.replaceChildren();
        games.forEach((game) => {
            const link = document.createElement('a');
            link.className = 'game';
            link.href = `https://store.steampowered.com/app/${game.appid}/`;
            link.target = '_blank';
            link.rel = 'noopener';

            const image = document.createElement('img');
            image.src = game.image || `https://cdn.cloudflare.steamstatic.com/steam/apps/${game.appid}/header.jpg`;
            image.alt = '';
            image.loading = 'lazy';

            const info = document.createElement('div');
            info.className = 'game-info';
            const name = document.createElement('div');
            name.className = 'game-name';
            name.textContent = game.name;
            name.title = game.name;
            const playtime = document.createElement('div');
            playtime.className = 'playtime';
            const strong = document.createElement('strong');
            strong.textContent = game.hours == null ? t.steamPending : `${formatNumber.format(game.hours)} ${t.steamHours}`;
            playtime.append(t.steamPlaytime, strong);
            info.append(name, playtime);

            if (game.achievements?.total > 0) {
                const achievements = document.createElement('div');
                achievements.className = 'achievements';
                const achievementCount = document.createElement('strong');
                achievementCount.textContent = `${formatNumber.format(game.achievements.unlocked)}/${formatNumber.format(game.achievements.total)}`;
                achievements.append(t.steamAchievements, achievementCount);
                info.append(achievements);
            }
            link.append(image, info);
            gamesRoot.append(link);
        });
    };
})();
