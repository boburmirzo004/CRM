const fs = require('fs');
const execSync = require('child_process').execSync;

try {
  const lintOutput = execSync('npx eslint . --format json', { encoding: 'utf-8' });
} catch (e) {
  const data = JSON.parse(e.stdout);
  for (const file of data) {
    if (file.errorCount > 0) {
      let content = fs.readFileSync(file.filePath, 'utf-8');
      let lines = content.split('\n');
      
      const unusedVars = file.messages
        .filter(m => m.ruleId === '@typescript-eslint/no-unused-vars' && m.message.includes('is defined but never used'))
        .map(m => m.message.match(/'([^']+)'/)[1]);

      if (unusedVars.length > 0) {
        console.log(`Fixing ${file.filePath} for vars: ${unusedVars.join(', ')}`);
        for (let i = 0; i < lines.length; i++) {
          if (lines[i].includes('import ')) {
            let line = lines[i];
            for (const v of unusedVars) {
              const regex = new RegExp(`\\b${v}\\b\\s*,?`, 'g');
              line = line.replace(regex, '');
            }
            // Clean up empty braces and dangling commas
            line = line.replace(/,\s*}/g, ' }').replace(/{\s*,/g, '{ ').replace(/{\s*}/g, '');
            line = line.replace(/import\s*from/g, ''); // if it becomes empty
            if (line.trim() === '') line = '// removed empty import';
            lines[i] = line;
          }
        }
        fs.writeFileSync(file.filePath, lines.join('\n'));
      }
    }
  }
}
