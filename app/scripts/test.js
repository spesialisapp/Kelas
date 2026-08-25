const str = `
-- Jumlah invoice per customer
SELECT customer_id, COUNT(*) AS jumlah, SUM(total) AS total_nilai
FROM invoices
GROUP BY customer_id
ORDER BY total_nilai DESC;

-- Invoice dengan nama customer
SELECT i.invoice_number, c.name, i.total
FROM invoices i
JOIN customers c ON i.customer_id = c.customer_id
LIMIT 10;
`;

const lines = str.split('\n');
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
        if (c.includes('.')) c = c.split('.')[1].trim();
        if (!c.includes('(') && c !== '*') cols.add(c);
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

console.log(newLines.join('\n'));
