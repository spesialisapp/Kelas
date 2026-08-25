const fs = require('fs');
const path = require('path');

const soalLabPath = path.join(__dirname, '../src/data/soal-lab.md');
const soalPesertaPath = path.join(__dirname, '../src/data/soal-peserta.md');

let content = fs.readFileSync(soalLabPath, 'utf-8');

// Replace everything inside ```sql ... ``` EXCEPT the comments.
// We can use a regex to match ```sql block and replace the non-comment lines.
content = content.replace(/```sql\n([\s\S]*?)\n```/g, (match, code) => {
  const lines = code.split('\n');
  const newLines = [];
  let currentComments = [];
  let currentQueries = [];

  const flush = () => {
    if (currentComments.length > 0 || currentQueries.length > 0) {
      newLines.push(...currentComments);
      
      let tables = new Set();
      let cols = new Set();
      let isShow = false;

      let fullQuery = currentQueries.join(' ');

      if (fullQuery.match(/SHOW\s+/i) || fullQuery.match(/DESCRIBE\s+/i)) isShow = true;
      
      let fromMatches = fullQuery.matchAll(/FROM\s+([a-zA-Z0-9_.]+)/gi);
      for (const m of fromMatches) tables.add(m[1]);
      
      let joinMatches = fullQuery.matchAll(/JOIN\s+([a-zA-Z0-9_.]+)/gi);
      for (const m of joinMatches) tables.add(m[1]);
      
      let selectMatch = fullQuery.match(/SELECT\s+(.*?)\s+FROM/i);
      if (selectMatch) {
        let rawCols = selectMatch[1].split(',');
        for (let c of rawCols) {
          c = c.trim();
          if (c.toLowerCase().includes(' as ')) c = c.split(/ as /i)[0].trim();
          
          let originalC = c;
          if (c.includes('.')) c = c.split('.')[1].trim();
          c = c.replace(/\)/g, '');
          
          if (!originalC.includes('(') && c !== '*' && !c.toLowerCase().includes('case ') && !c.toLowerCase().includes('when ')) {
             cols.add(c);
          } else if (originalC.includes('(') && !originalC.toLowerCase().includes('count(') && !originalC.toLowerCase().includes('sum(')) {
             // Just ignore complex functions
          } else if (originalC.includes('(') && !c.toLowerCase().includes('case ')) {
             // For COUNT(i.invoice_number), originalC is COUNT(i.invoice_number)
             // c is invoice_number
             if (c !== '*') cols.add(c);
          }
        }
      }
      
      if (tables.size > 0) {
        let clueStr = `-- [CLUE: Gunakan tabel ${Array.from(tables).join(', ')}`;
        if (cols.size > 0) clueStr += ` | Kolom: ${Array.from(cols).join(', ')}`;
        clueStr += `]`;
        newLines.push(clueStr);
      } else if (isShow) {
        newLines.push('-- [CLUE: Gunakan perintah metadata seperti SHOW/DESCRIBE]');
      } else if (currentQueries.length > 0) {
        newLines.push('-- [CLUE: Tuliskan query di sini]');
      }
      newLines.push('');
      
      currentComments = [];
      currentQueries = [];
    }
  };

  for (let line of lines) {
    if (line.trim().startsWith('--')) {
      if (currentQueries.length > 0) {
        flush();
      }
      currentComments.push(line);
    } else if (line.trim() !== '') {
      currentQueries.push(line);
    }
  }
  flush();
  
  if (newLines.length > 0 && newLines[newLines.length - 1] === '') {
      newLines.pop();
  }

  return `\`\`\`sql\n${newLines.join('\n')}\n\`\`\``;
});

// For bash commands, we can leave them or strip them. The user only mentioned "querynnya". 
// But let's check ```bash too. Misi 1 has ssh and mysql login. That's fine to leave.

fs.writeFileSync(soalPesertaPath, content);
console.log('soal-peserta.md created successfully.');
