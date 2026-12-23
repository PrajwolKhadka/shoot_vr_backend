VR Shooting Game backend

What it does
It receives the player name and score that the game sends at game over,
keeps them in a file, and shows a leaderboard page for the class screen.

Files
server.js      the server
package.json   the list of what it needs (only express)
test_post.js   sends one fake score so you can test without the headset

Start it
1. Install Node.js from nodejs.org (the LTS version), once.
2. Open Terminal inside this folder.
3. Type: npm install        (only the first time)
4. Type: node server.js
5. Leave that Terminal window open while the game is used.

The server prints one or more addresses like this:
   http://192.168.1.25:4000/api/sessions
Pick the one that belongs to the Wi Fi your Quest is on.

Connect Unity
1. Select GameManager. In TargetMode tick Send To Backend.
2. Paste the address into Backend Url.
3. Edit > Project Settings > Player > Other Settings:
   Allow downloads over HTTP must be Always allowed.
4. Rebuild the app.

The Quest and the laptop must be on the same Wi Fi. College Wi Fi often
blocks devices from talking to each other, so a phone hotspot or a small
router is the safe choice for class. If macOS asks whether node may accept
incoming connections, choose Allow.

Check that it works
1. In a second Terminal window type: node test_post.js
   It should print 201 and the saved entry.
2. Open http://localhost:4000 in a browser. The leaderboard page shows the
   best score of each player and refreshes every 3 seconds.
3. Play a round in the headset until game over. The server window prints
   the name and score.

Addresses
POST /api/sessions     saves a score, body: {"playerName":"ANNA","score":5}
GET  /api/sessions     every round, newest first
GET  /api/leaderboard  best score per player, top 10
GET  /                 the leaderboard page

Rules the server applies
The name is turned into capital letters, 12 at most, other characters are
removed. The score must be a whole number from 0 to 1000000.

Start fresh before a new class
Stop the server (Ctrl+C), delete the data folder, start it again.

Safety
This server has no password. Use it on your own network only. Do not put
it on the internet.
