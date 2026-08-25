const fs = require('fs');
const path = require('path');

const filesToProcess = [
  {
    in: '/Users/tuankrab/Desktop/Temp/Materi/panduan-sql-bikeshop.md',
    out: '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/sql-slides.json'
  },
  {
    in: '/Users/tuankrab/Desktop/Temp/Materi/panduan-docker-lengkap.md',
    out: '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/docker-slides.json'
  },
  {
    in: '/Users/tuankrab/Desktop/Temp/Lab/neo4j/03-cases-neo4j.md',
    out: '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/neo4j-slides.json'
  },
  {
    in: '/Users/tuankrab/Desktop/Temp/Materi/panduan-oracle-xe.md',
    out: '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/oracle-slides.json'
  },
  {
    in: '/Users/tuankrab/Desktop/Temp/Materi/panduan-metabase.md',
    out: '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/metabase-slides.json'
  }
];

filesToProcess.forEach(file => {
  const content = fs.readFileSync(file.in, 'utf8');
  const parts = content.split(/^## /gm);
  const slides = [];

  if (parts[0].trim()) {
    slides.push({
      id: 'intro',
      title: 'Intro',
      content: parts[0].trim()
    });
  }

  for (let i = 1; i < parts.length; i++) {
    const lines = parts[i].split('\n');
    const titleLine = lines[0].trim();
    const restContent = lines.slice(1).join('\n').trim();
    
    slides.push({
      id: `slide-${i}`,
      title: titleLine,
      content: `## ${titleLine}\n\n${restContent}`
    });
  }

  const dir = path.dirname(file.out);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(file.out, JSON.stringify(slides, null, 2));
  console.log(`Successfully parsed ${slides.length} slides into ${file.out}`);
});
