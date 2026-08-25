import json
import re

md_path = '/Users/tuankrab/Desktop/Temp/Lab/docker/ROLEPLAY_AKUISISI_DOCKER.md'
json_path = '/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-akuisisi-docker.json'

with open(md_path, 'r', encoding='utf-8') as f:
    content = f.read()

slides = []
pattern = re.compile(r'^(#{2,3})\s+(.*)$', re.MULTILINE)
matches = list(pattern.finditer(content))

intro_content = content[:matches[0].start()].strip()
if intro_content:
    slides.append({
        "id": "docker-slide-0",
        "title": "Roleplay: Akuisisi Docker Bike Shop",
        "content": intro_content
    })

slide_index = 1
for i in range(len(matches)):
    match = matches[i]
    start_pos = match.start()
    
    if i < len(matches) - 1:
        end_pos = matches[i+1].start()
    else:
        end_pos = len(content)
        
    slide_content = content[start_pos:end_pos].strip()
    title = match.group(2).strip()
    
    # Check if the slide has content other than the heading itself
    lines = [line.strip() for line in slide_content.split('\n') if line.strip()]
    if len(lines) <= 1:
        # It's an empty slide (only heading), skip it
        continue
        
    slides.append({
        "id": f"docker-slide-{slide_index}",
        "title": title,
        "content": slide_content
    })
    slide_index += 1

with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(slides, f, indent=2, ensure_ascii=False)

print(f"Generated {len(slides)} slides to {json_path}")
