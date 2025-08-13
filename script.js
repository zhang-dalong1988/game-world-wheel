// 词库数据
const wordLibrary = {
  idioms: [
    '小鸟依人',
    '含情脉脉',
    '画饼充饥',
    '对牛弹琴',
    '狼吞虎咽',
    '隔山打牛',
    '井底之蛙',
    '闻鸡起舞',
    '见钱眼开',
    '水中捞月',
    '闭月羞花',
    '回眸一笑',
    '翩翩起舞',
    '牛头马面',
    '亡羊补牢',
    '哄堂大笑',
    '颠三倒四',
    '笨鸟先飞',
    '纸上谈兵',
    '指手画脚',
    '三长两短',
    '蛇鼠一窝',
    '大鹏展翅',
  ],
  actions: [
    '打呼噜',
    '抛媚眼',
    '狗刨',
    '肚皮舞',
    '抽筋',
    '涂口红',
    '踢足球',
    '大猩猩骑自行车',
    '孙悟空擦玻璃',
    '广场舞',
    '数钞票',
    '金鸡独立',
    '抓耳挠腮',
    '翘二郎腿',
    '吃西瓜',
    '袋鼠跳',
  ],
  popular: [
    '大猪蹄子',
    '蜜雪冰城',
    '干饭人',
    '孤勇者',
    '猪八戒背媳妇',
    '小拳拳捶你胸口',
    '迈克尔杰克逊',
    '蔡徐坤',
    '炒鱿鱼',
    '消防员',
    '押钞车',
    '绵阳米粉',
    '沈腾',
    '小白兔吃胡萝卜',
    '人民银行',
    '摆龙门阵',
    '世界杯',
    'C罗',
    '老婆饼',
    '夫妻肺片',
    '大熊猫',
    '南来北往',
    '吃瓜群众',
    '螺丝刀',
  ],
};

// 合并所有词库
const allWords = [
  ...wordLibrary.idioms,
  ...wordLibrary.actions,
  ...wordLibrary.popular,
];

// 获取DOM元素
const wordElement = document.getElementById('word');
const generateBtn = document.getElementById('generate-btn');
const showLibraryBtn = document.getElementById('show-library-btn');
const modal = document.getElementById('library-modal');
const closeBtn = document.querySelector('.close');
const wordWheel = document.querySelector('.word-wheel');
const tabBtns = document.querySelectorAll('.tab-btn');
const wordLists = document.querySelectorAll('.word-list');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');
const themeToggle = document.getElementById('theme-toggle');
const backToTopBtn = document.getElementById('back-to-top');

// 轮转状态
let isRotating = false;
let rotationTimer = null;
const rotationSpeed = 80; // 词语轮转速度（毫秒），从150ms减少到80ms，使轮转更快

// 记录历史
let wordHistory = [];
const maxHistoryItems = 50; // 最大历史记录数量

// 主题设置
function initializeTheme() {
  // 检查本地存储中是否有保存的主题偏好
  const savedTheme = localStorage.getItem('wordWheelTheme');

  // 如果有保存的主题偏好，应用它
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
  }

  // 主题切换按钮事件监听
  themeToggle.addEventListener('click', toggleTheme);
}

// 切换主题
function toggleTheme() {
  // 切换body上的dark-theme类
  document.body.classList.toggle('dark-theme');

  // 保存主题偏好到本地存储
  if (document.body.classList.contains('dark-theme')) {
    localStorage.setItem('wordWheelTheme', 'dark');
  } else {
    localStorage.setItem('wordWheelTheme', 'light');
  }
}

// 处理返回顶部按钮的显示和隐藏
function handleScroll() {
  // 当页面滚动超过300px时显示按钮
  if (window.scrollY > 300) {
    backToTopBtn.classList.add('visible');
  } else {
    backToTopBtn.classList.remove('visible');
  }
}

// 返回顶部函数
function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth',
  });
}

// 随机获取词语
function getRandomWord() {
  const randomIndex = Math.floor(Math.random() * allWords.length);
  return allWords[randomIndex];
}

// 更新显示的词语（单次更新）
function updateWord() {
  const newWord = getRandomWord();
  wordElement.textContent = newWord;

  // 确保轮转过程中词语保持模糊状态
  if (isRotating) {
    wordElement.style.filter = 'blur(8px)';
    wordElement.style.opacity = '0.7';
  }
}

// 开始轮转词语
function startRotation() {
  isRotating = true;
  generateBtn.textContent = '停止';
  generateBtn.classList.add('active');

  // 添加动画类
  wordWheel.classList.add('spin');

  // 轮转开始时先将文字模糊
  wordElement.style.filter = 'blur(8px)';
  wordElement.style.opacity = '0.7';

  // 设置定时器，持续更新词语
  rotationTimer = setInterval(updateWord, rotationSpeed);
}

// 停止轮转词语
function stopRotation() {
  isRotating = false;
  generateBtn.textContent = '抽取词语';
  generateBtn.classList.remove('active');

  // 移除动画类
  wordWheel.classList.remove('spin');

  // 清除定时器
  clearInterval(rotationTimer);

  // 最后再更新一次词语
  const finalWord = getRandomWord();
  wordElement.textContent = finalWord;

  // 恢复文字清晰度
  wordElement.style.filter = 'blur(0)';
  wordElement.style.opacity = '1';

  // 添加到历史记录
  addToHistory(finalWord);

  // 播放停止动画
  wordWheel.classList.add('stop');
  setTimeout(() => {
    wordWheel.classList.remove('stop');
  }, 500);
}

// 切换轮转状态
function toggleRotation() {
  if (isRotating) {
    stopRotation();
  } else {
    startRotation();
  }
}

// 添加词语到历史记录
function addToHistory(word) {
  // 创建历史记录对象，包含词语和时间
  const now = new Date();

  // 格式化为 "年-月-日 时:分:秒" 格式
  const dateTimeString = `${now.getFullYear()}-${(now.getMonth() + 1)
    .toString()
    .padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')} ${now
    .getHours()
    .toString()
    .padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now
    .getSeconds()
    .toString()
    .padStart(2, '0')}`;

  const historyItem = {
    word: word,
    dateTime: dateTimeString,
    timestamp: now.getTime(),
  };

  // 添加到历史数组前端
  wordHistory.unshift(historyItem);

  // 如果超过最大数量，删除最早的记录
  if (wordHistory.length > maxHistoryItems) {
    wordHistory.pop();
  }

  // 更新历史显示
  updateHistoryDisplay();

  // 保存到本地存储
  saveHistoryToLocalStorage();
}

// 更新历史记录显示
function updateHistoryDisplay() {
  // 清空当前显示
  historyList.innerHTML = '';

  // 如果没有历史记录，显示提示
  if (wordHistory.length === 0) {
    const emptyItem = document.createElement('p');
    emptyItem.className = 'empty-history';
    emptyItem.textContent = '暂无记录';
    historyList.appendChild(emptyItem);
    return;
  }

  // 添加所有历史记录
  wordHistory.forEach((item) => {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';

    const wordText = document.createElement('span');
    wordText.className = 'word-text';
    wordText.textContent = item.word;

    const dateTimeSpan = document.createElement('span');
    dateTimeSpan.className = 'date-time';
    dateTimeSpan.textContent = item.dateTime || '-----';

    historyItem.appendChild(wordText);
    historyItem.appendChild(dateTimeSpan);
    historyList.appendChild(historyItem);
  });
}

// 清空历史记录
function clearHistory() {
  wordHistory = [];
  updateHistoryDisplay();
  saveHistoryToLocalStorage();
}

// 保存历史记录到本地存储
function saveHistoryToLocalStorage() {
  const historyData = JSON.stringify(wordHistory);
  localStorage.setItem('wordWheelHistory', historyData);
}

// 从本地存储加载历史记录
function loadHistoryFromLocalStorage() {
  const historyData = localStorage.getItem('wordWheelHistory');
  if (historyData) {
    try {
      wordHistory = JSON.parse(historyData);

      // 兼容旧版历史记录格式，将日期和时间合并为一个字段
      wordHistory = wordHistory.map((item) => {
        // 如果是旧版格式（有单独的date和time字段）
        if (item.date && item.time && !item.dateTime) {
          item.dateTime = `${item.date} ${item.time}`;
        }
        // 如果有时间戳但没有格式化的日期时间
        else if (!item.dateTime && item.timestamp) {
          const date = new Date(item.timestamp);
          item.dateTime = `${date.getFullYear()}-${(date.getMonth() + 1)
            .toString()
            .padStart(2, '0')}-${date
            .getDate()
            .toString()
            .padStart(2, '0')} ${date
            .getHours()
            .toString()
            .padStart(2, '0')}:${date
            .getMinutes()
            .toString()
            .padStart(2, '0')}:${date
            .getSeconds()
            .toString()
            .padStart(2, '0')}`;
        }
        // 如果没有可用信息
        else if (!item.dateTime) {
          item.dateTime = '----/--/-- --:--:--';
        }
        return item;
      });

      updateHistoryDisplay();
    } catch (e) {
      console.error('解析历史记录时出错:', e);
      wordHistory = [];
    }
  }
}

// 初始化词库显示
function initializeWordLibrary() {
  // 成语类
  const idiomsContainer = document.getElementById('idioms');
  wordLibrary.idioms.forEach((word) => {
    const wordElement = document.createElement('p');
    wordElement.textContent = word;
    idiomsContainer.appendChild(wordElement);
  });

  // 动作表演类
  const actionsContainer = document.getElementById('actions');
  wordLibrary.actions.forEach((word) => {
    const wordElement = document.createElement('p');
    wordElement.textContent = word;
    actionsContainer.appendChild(wordElement);
  });

  // 流行文化类
  const popularContainer = document.getElementById('popular');
  wordLibrary.popular.forEach((word) => {
    const wordElement = document.createElement('p');
    wordElement.textContent = word;
    popularContainer.appendChild(wordElement);
  });
}

// 初始化标签页切换
function initializeTabs() {
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      // 移除所有活动状态
      tabBtns.forEach((b) => b.classList.remove('active'));
      wordLists.forEach((list) => list.classList.remove('active'));

      // 设置当前选中标签页为活动状态
      btn.classList.add('active');
      const category = btn.dataset.category;
      document.getElementById(category).classList.add('active');
    });
  });
}

// 事件监听
generateBtn.addEventListener('click', toggleRotation);

showLibraryBtn.addEventListener('click', () => {
  // 如果词轮正在旋转，先停止
  if (isRotating) {
    stopRotation();
  }
  modal.style.display = 'block';
});

closeBtn.addEventListener('click', () => {
  modal.style.display = 'none';
});

// 点击模态框外部关闭
window.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.style.display = 'none';
  }
});

clearHistoryBtn.addEventListener('click', clearHistory);

// 监听滚动事件
window.addEventListener('scroll', handleScroll);

// 返回顶部按钮点击事件
backToTopBtn.addEventListener('click', scrollToTop);

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  // 初始化主题
  initializeTheme();

  // 初始化词库显示
  initializeWordLibrary();

  // 初始化标签页
  initializeTabs();

  // 加载历史记录
  loadHistoryFromLocalStorage();

  // 设置页脚年份
  const year = new Date().getFullYear();
  document.getElementById('current-year').textContent = year;

  // 初始检查滚动位置
  handleScroll();
});
