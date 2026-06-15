import { app, shell, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import icon from '../../resources/icon.png?asset';

const isDetailWindowUrl = (url: string): boolean => {
  try {
    const targetUrl = new URL(url);
    const rendererUrl = process.env['ELECTRON_RENDERER_URL'];
    const isInternalUrl = rendererUrl
      ? targetUrl.origin === new URL(rendererUrl).origin
      : targetUrl.protocol === 'file:';

    return isInternalUrl && targetUrl.hash === '#/detail';
  } catch {
    return false;
  }
};

const setupWindowOpenHandler = (window: BrowserWindow): void => {
  window.webContents.setWindowOpenHandler((details) => {
    if (isDetailWindowUrl(details.url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          width: 800,
          height: 600,
          autoHideMenuBar: true,
          ...(process.platform === 'linux' ? { icon } : {}),
          webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false
          }
        }
      };
    }

    shell.openExternal(details.url);
    return { action: 'deny' };
  });
};

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 1050,
    height: 720,
    show: false,
    // resizable: false, // 设置为false,无法调整窗口大小
    // frame: false, // 设置为false,左上角的放大、缩小、关闭按钮都不显示,窗口无法进行拖动
    // titleBarStyle: 'hidden', // 隐藏标题,隐藏后,窗口无法拖动
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  });

  // 在windows环境下启动项目,默认打开开发者调试模式
  mainWindow.webContents.openDevTools();

  mainWindow.on('ready-to-show', () => {
    mainWindow.show();
  });

  // 在主线程中接收渲染线程消息,实现窗口拖拽功能
  ipcMain.handle('customDrop', (_event, data) => {
    console.log('data', data);
    const { x, y } = data;
    mainWindow.setPosition(x, y);
  });

  // list窗口对象
  const child: {
    allowQuitting: boolean;
    isShow: boolean;
    listWindow: BrowserWindow | null;
  } = {
    // 整体应用是否已经退出
    allowQuitting: false,
    isShow: false,
    listWindow: null
  };
  const showWindow = () => {
    if (child.listWindow && !child.listWindow.isDestroyed()) {
      child.isShow = true;
      child.listWindow.show();
    }
  };
  const hideWindow = () => {
    if (child.listWindow && !child.listWindow.isDestroyed()) {
      child.isShow = false;
      child.listWindow.hide();
    }
  };

  const createListWindow = () => {
    child.listWindow = new BrowserWindow({
      width: 400,
      height: 100,
      show: false,
      frame: false, // 设置为false,左上角的放大、缩小、关闭按钮都不显示,窗口无法进行拖动
      autoHideMenuBar: true,
      ...(process.platform === 'linux' ? { icon } : {}),
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        sandbox: false
      }
    });
    setupWindowOpenHandler(child.listWindow);
    child.listWindow.on('ready-to-show', () => {
      child.listWindow.show();
    });
    child.isShow = true;
    // 监听窗口的关闭事件
    child.listWindow.on('close', () => {
      console.log('listWindow子窗口已经被关闭');
      if (child.allowQuitting == false) {
        hideWindow();
      } else {
        child.listWindow = null;
      }
    });
    child.listWindow.loadURL(process.env['ELECTRON_RENDERER_URL'] + '/#/list');
  };

  // 在主线程中接收渲染线程消息
  ipcMain.handle('funcName', (_event, msg) => {
    console.log('在主线程中接收渲染线程消息', msg);
    // 接收到msg.name == 'list',然后在新的窗口中打开指定的路由
    if (msg.name == 'list') {
      if (child.listWindow == null) {
        createListWindow();
      } else {
        if (child.isShow) {
          hideWindow();
        } else {
          showWindow();
        }
      }
    } else {
      console.log('22');
    }
  });

  setupWindowOpenHandler(mainWindow);

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron');

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window);
  });

  // IPC test
  ipcMain.on('ping', () => console.log('pong'));

  createWindow();

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app"s specific main process
// code. You can also put them in separate files and require them here.
