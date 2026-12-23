const { execFileSync } = require('child_process');

function commandExists(cmd, platform = process.platform) {
  try {
    const checker = platform === 'win32' ? 'where' : 'which';
    execFileSync(checker, [cmd], { stdio: 'ignore', windowsHide: true });
    return true;
  } catch (_error) {
    return false;
  }
}

function isWaylandSession(env = process.env) {
  return Boolean(
    (env && env.WAYLAND_DISPLAY)
    || String((env && env.XDG_SESSION_TYPE) || '').toLowerCase() === 'wayland'
  );
}

function detectLinuxInputTool({ probe = commandExists, env = process.env } = {}) {
  if (isWaylandSession(env)) {
    if (probe('wtype', 'linux')) return 'wtype';
    if (probe('xdotool', 'linux')) return 'xdotool';
    return '';
  }
  if (probe('xdotool', 'linux')) return 'xdotool';
  if (probe('wtype', 'linux')) return 'wtype';
  return '';
}

function buildCopyShortcutCommand({ platform = process.platform, linuxTool = '' } = {}) {
  if (platform === 'win32') {
    const command = [
      'Add-Type -AssemblyName System.Windows.Forms',
      'Start-Sleep -Milliseconds 80',
      "[System.Windows.Forms.SendKeys]::SendWait('^c')"
    ].join('; ');
    return {
      command: 'powershell.exe',
      args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', command],
      delayMs: 0
    };
  }

  if (platform === 'darwin') {
    return {
      command: 'osascript',
      args: ['-e', 'tell application "System Events" to keystroke "c" using {command down}'],
      delayMs: 80
    };
  }

  if (platform === 'linux') {
    if (linuxTool === 'xdotool') {
      return {
        command: 'xdotool',
        args: ['key', '--clearmodifiers', 'ctrl+c'],
        delayMs: 80
      };
    }
    if (linuxTool === 'wtype') {
      return {
        command: 'wtype',
        args: ['-M', 'ctrl', 'c', '-m', 'ctrl'],
        delayMs: 80
      };
    }
  }

  return null;
}

function buildPasteShortcutCommand({ platform = process.platform, linuxTool = '' } = {}) {
  if (platform === 'win32') {
    const command = [
      'Add-Type -AssemblyName System.Windows.Forms',
      'Start-Sleep -Milliseconds 150',
      "[System.Windows.Forms.SendKeys]::SendWait('^v')"
    ].join('; ');
    return {
      command: 'powershell.exe',
      args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', command],
      delayMs: 0
    };
  }

  if (platform === 'darwin') {
    return {
      command: 'osascript',
      args: ['-e', 'tell application "System Events" to keystroke "v" using {command down}'],
      delayMs: 160
    };
  }

  if (platform === 'linux') {
    if (linuxTool === 'xdotool') {
      return {
        command: 'xdotool',
        args: ['key', '--clearmodifiers', 'ctrl+v'],
        delayMs: 160
      };
    }
    if (linuxTool === 'wtype') {
      return {
        command: 'wtype',
        args: ['-M', 'ctrl', 'v', '-m', 'ctrl'],
        delayMs: 160
      };
    }
  }

  return null;
}

function getPasteFailureMessage(platform = process.platform, { missingTool = false } = {}) {
  if (platform === 'darwin') {
    return '自动替换需开启 macOS「系统设置 → 隐私与安全性 → 辅助功能」权限；译文已复制到剪贴板，可直接 Cmd+V 粘贴。';
  }
  if (platform === 'linux') {
    if (missingTool) {
      return '译文已复制到剪贴板，可直接 Ctrl+V 粘贴（安装 xdotool 或 wtype 后支持一键自动替换）。';
    }
    return '自动替换失败，译文已保留在剪贴板，可直接 Ctrl+V 粘贴。';
  }
  return '自动替换失败，译文已保留在剪贴板，可直接 Ctrl+V 粘贴。';
}

function getShortcutHints(platform = process.platform) {
  if (platform === 'darwin') {
    return {
      quickInvoke: 'Cmd+Shift+L',
      copyResult: 'Cmd+Shift+C',
      speakResult: 'Option+S',
      submit: 'Cmd+Enter'
    };
  }
  return {
    quickInvoke: 'Ctrl+Shift+L',
    copyResult: 'Ctrl+Shift+C',
    speakResult: 'Alt+S',
    submit: 'Ctrl+Enter'
  };
}

module.exports = {
  commandExists,
  isWaylandSession,
  detectLinuxInputTool,
  buildCopyShortcutCommand,
  buildPasteShortcutCommand,
  getPasteFailureMessage,
  getShortcutHints
};
