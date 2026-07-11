const { app, BrowserWindow, dialog } = require("electron");
const { spawn } = require("child_process");
const path = require("path");

let mainWindow = null;
let serverProcess = null;

const PORT = 3000;
const SERVER_URL = `http://localhost:${PORT}`;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    title: "Mini POS",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  mainWindow.loadURL(SERVER_URL);
  mainWindow.on("closed", () => { mainWindow = null; });
}

function startServer() {
  return new Promise((resolve, reject) => {
    const serverPath = path.join(__dirname, "..", "dist", "server.js");
    serverProcess = spawn(process.execPath, [serverPath], {
      cwd: path.join(__dirname, ".."),
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, PORT: String(PORT) },
    });

    let started = false;

    serverProcess.stdout.on("data", (data) => {
      const output = data.toString();
      process.stdout.write(output);
      if (!started && output.includes("berjalan di")) {
        started = true;
        resolve();
      }
    });

    serverProcess.stderr.on("data", (data) => {
      process.stderr.write(data.toString());
    });

    serverProcess.on("error", (err) => {
      if (!started) reject(err);
    });

    serverProcess.on("close", (code) => {
      if (!started) reject(new Error(`Server gagal start (exit code ${code})`));
    });
  });
}

function stopServer() {
  if (serverProcess && !serverProcess.killed) {
    serverProcess.kill("SIGTERM");
    serverProcess = null;
  }
}

app.whenReady().then(async () => {
  try {
    await startServer();
    createWindow();
  } catch (err) {
    dialog.showErrorBox("Mini POS — Error", `Server gagal dimulai:\n${err.message}`);
    app.quit();
  }
});

app.on("window-all-closed", () => { stopServer(); app.quit(); });
app.on("activate", () => { if (mainWindow === null) createWindow(); });
app.on("before-quit", () => { stopServer(); });
