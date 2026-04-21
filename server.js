const express = require("express");
const fs = require("fs");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

/* =========================
   CONFIG
========================= */

app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 3000;

/* =========================
   DATABASE SIMPLĂ (JSON)
========================= */

const DB_FILE = "users.json";

function loadUsers(){
    if(!fs.existsSync(DB_FILE)){
        fs.writeFileSync(DB_FILE, "{}");
    }
    return JSON.parse(fs.readFileSync(DB_FILE));
}

function saveUsers(data){
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

/* =========================
   REGISTER
========================= */

app.post("/register", (req, res) => {
    let { user, pass } = req.body;

    let users = loadUsers();

    if(users[user]){
        return res.send("EXISTS");
    }

    users[user] = {
        pass: pass,
        score: 0
    };

    saveUsers(users);

    res.send("OK");
});

/* =========================
   LOGIN
========================= */

app.post("/login", (req, res) => {
    let { user, pass } = req.body;

    let users = loadUsers();

    if(users[user] && users[user].pass === pass){
        return res.send("OK");
    }

    res.send("FAIL");
});

/* =========================
   CHAT LIVE (SOCKET.IO)
========================= */

io.on("connection", (socket) => {
    console.log("User conectat");

    socket.on("msg", (data) => {
        io.emit("msg", data);
    });

    socket.on("disconnect", () => {
        console.log("User deconectat");
    });
});

/* =========================
   START SERVER
========================= */

server.listen(PORT, () => {
    console.log("🔥 Server pornit pe portul " + PORT);
});
