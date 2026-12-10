const fs = require('fs');
const os = require('os');
const path = require('path');
const recursive = require('recursive-readdir');
const minimatch = require('minimatch');
const expand = require('brace-expansion');

test('updated glob dependencies preserve ordinary file matching and recursive exclusions', async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'metawallet-glob-'));
  try {
    fs.mkdirSync(path.join(directory, 'nested'));
    fs.writeFileSync(path.join(directory, 'nested', 'demo.js'), 'synthetic fixture');
    fs.writeFileSync(path.join(directory, 'nested', 'skip.txt'), 'synthetic fixture');
    const files = await recursive(directory, ['*.txt']);
    expect(files.map((file) => path.relative(directory, file))).toEqual([path.join('nested', 'demo.js')]);
    expect(minimatch('src/demo.js', 'src/*.js')).toBe(true);
    expect(minimatch('src/demo.css', 'src/*.js')).toBe(false);
    expect(expand('file{a,b}.js')).toEqual(['filea.js', 'fileb.js']);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
