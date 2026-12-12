import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const STEAM_ID = '76561199654646467';
const imageOverrides = new Map([
    [2852190, 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2852190/d42ab41c29c230c2e855c32f6669f37043187b70/capsule_184x69.jpg']
]);
const apiKey = process.env.STEAM_API_KEY;
const outputPath = path.resolve('json/steam-data.json');

if (!apiKey) {
    throw new Error('STEAM_API_KEY is required. Add it as a GitHub Actions repository secret.');
}

async function steamApi(iface, method, version, params = {}) {
    const url = new URL(`https://api.steampowered.com/${iface}/${method}/v${version}/`);
    url.searchParams.set('key', apiKey);
    Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, String(value)));

    const response = await fetch(url, { headers: { 'user-agent': 'flashdragons.github.io Steam card updater' } });
    if (!response.ok) throw new Error(`${method} failed with HTTP ${response.status}`);
    return response.json();
}

const [ownedResult, summaryResult] = await Promise.all([
    steamApi('IPlayerService', 'GetOwnedGames', '0001', {
        steamid: STEAM_ID,
        include_appinfo: true,
        include_played_free_games: true,
        format: 'json'
    }),
    steamApi('ISteamUser', 'GetPlayerSummaries', '0002', { steamids: STEAM_ID, format: 'json' })
]);

const ownedGames = ownedResult.response?.games ?? [];
const player = summaryResult.response?.players?.[0];
if (!ownedGames.length) throw new Error('Steam returned no owned games. Confirm that Game details are public.');
if (!player) throw new Error('Steam returned no player summary.');

const playedGames = ownedGames.filter((game) => game.playtime_forever > 0);
const hours = playedGames.reduce((total, game) => total + game.playtime_forever, 0) / 60;
const round = (number) => Math.round(number * 10) / 10;
const games = {};
for (const game of ownedGames) {
    const [details, achievementResult] = await Promise.all([
        fetch(`https://store.steampowered.com/api/appdetails?appids=${game.appid}&l=english`)
            .then((response) => response.ok ? response.json() : null)
            .catch(() => null),
        steamApi('ISteamUserStats', 'GetPlayerAchievements', '0001', {
            steamid: STEAM_ID,
            appid: game.appid,
            l: 'english'
        }).catch(() => null)
    ]);

    const store = details?.[game.appid]?.data;
    const achievements = achievementResult?.playerstats?.achievements;
    games[game.appid] = {
        ...game,
        hours: round(game.playtime_forever / 60),
        image: imageOverrides.get(game.appid) ?? store?.header_image,
        store,
        playerstats: achievementResult?.playerstats,
        achievements: achievements?.length ? {
            unlocked: achievements.filter(item => item.achieved === 1).length,
            total: achievements.length
        } : undefined
    };
}

const data = {
    updatedAt: new Date().toISOString(),
    profile: {
        // Only publish public card fields, excluding real name, location and live status.
        steamid: player.steamid,
        name: player.personaname,
        avatar: player.avatarfull,
        url: player.profileurl
    },
    summary: {
        owned: ownedResult.response.game_count ?? ownedGames.length,
        played: playedGames.length,
        hours: round(hours),
        average: playedGames.length ? round(hours / playedGames.length) : 0
    },
    games
};

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await fs.writeFile(outputPath, JSON.stringify(data, null, 2) + '\n');
console.log(`Updated ${outputPath} with ${ownedGames.length} games.`);
