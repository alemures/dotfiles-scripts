import os from 'os';
import { getEnvVar, run } from './utils';

const terminal = getEnvVar('TERMINAL');
const editor = getEnvVar('EDITOR');

const configs: Record<string, string | undefined> = {
  'dhcpcd.conf': '/etc/dhcpcd.conf',
  'resolv.conf': '/etc/resolv.conf',
  'sources.list': '/etc/apt/sources.list',
  fstab: '/etc/fstab',
  hosts: '/etc/hosts',
  interfaces: '/etc/network/interfaces',
  passwd: '/etc/passwd',
  shadow: '/etc/shadow',
  sudoers: '/etc/sudoers',
};

const dmenuResult = run({
  command: 'dmenu',
  args: ['-i', '-p', 'Edit system config file:'],
  options: { input: Object.keys(configs).join(os.EOL), silentExit: true },
});

const configPath = configs[dmenuResult.stdout.trim()];
if (!configPath) throw new Error('Invalid config option');

// Root requires full path to editor as it was installed via mise
const editorFullPathOutput = run({
  command: 'which',
  args: [editor],
});

run({
  command: terminal,
  args: [
    '-e',
    'env',
    `SUDO_EDITOR=${editorFullPathOutput.stdout.trim()}`,
    'sudoedit',
    configPath,
  ],
});
