const input = document.getElementById('images');
const generateBtn = document.getElementById('generateBtn');
const timeline = document.getElementById('timeline');
const fusion = document.getElementById('fusion');
const summary = document.getElementById('summary');
const tags = document.getElementById('tags');

const MAX_SIZE = 10 * 1024 * 1024;
const MAX_COUNT = 20;

function inferTag(fileName) {
  const map = [
    ['coffee', '#咖啡'],
    ['run', '#跑步'],
    ['work', '#工作'],
    ['cat', '#宠物'],
    ['book', '#阅读'],
  ];
  const lower = fileName.toLowerCase();
  const hit = map.find(([k]) => lower.includes(k));
  return hit ? hit[1] : '#生活';
}

generateBtn.addEventListener('click', () => {
  const files = [...input.files];
  if (!files.length) {
    alert('请先选择图片');
    return;
  }
  if (files.length > MAX_COUNT) {
    alert(`最多上传 ${MAX_COUNT} 张`);
    return;
  }
  if (files.some((f) => f.size > MAX_SIZE)) {
    alert('存在超过 10MB 的图片，请压缩后重试');
    return;
  }

  timeline.innerHTML = '';
  fusion.innerHTML = '';
  tags.innerHTML = '';

  const pickedTags = new Set();

  files.forEach((file, idx) => {
    const url = URL.createObjectURL(file);
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `<img src="${url}" alt="${file.name}" /><div class="t">#${idx + 1} · ${file.name}</div>`;
    timeline.appendChild(item);

    if (idx < 4) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = file.name;
      fusion.appendChild(img);
    }

    pickedTags.add(inferTag(file.name));
  });

  [...pickedTags].slice(0, 6).forEach((t) => {
    const el = document.createElement('span');
    el.className = 'tag';
    el.textContent = t;
    tags.appendChild(el);
  });

  const date = document.getElementById('entryDate').value || new Date().toISOString().slice(0, 10);
  summary.textContent = `${date}：今天共记录 ${files.length} 张图片，系统已生成时间轴卡片与融合图预览。下一步可接入 AI 图像理解、OCR、去重和重绘模型。`;
});
