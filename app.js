### Файл 3: `app.js` (Логика сайта, лайков, переходов и чата)
Этот файл связывает всё воедино. Он проверяет, пришел ли пользователь по ссылке из письма (`?chat=alisa`), сразу открывает переписку с Алисой, позволяет лайкать анкеты, получать взаимные симпатии и общаться с имитацией живого ответа собеседника.

```javascript
// База анкет
const profiles = [
  {
    id: 'alisa',
    name: 'Алиса',
    age: 24,
    city: 'Москва • 2 км от вас',
    bio: 'Обожаю утренний раф, спонтанные поездки к морю и вечерние прогулки по центру.',
    tags: ['☕ Кофе', '✈️ Путешествия', '🎨 Искусство'],
    img: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    autoReply: 'Как здорово, что ты ответил! Чем планируешь заняться на выходных? 😊'
  },
  {
    id: 'elena',
    name: 'Елена',
    age: 23,
    city: 'Москва • 4 км от вас',
    bio: 'Фотограф. Покажу тебе самые красивые крыши города. Ищу компанию для походов в кино.',
    tags: ['📸 Фотография', '🎬 Кино', '🍷 Ужины'],
    img: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    autoReply: 'Привет! Спасибо за лайк ✨ Какой твой любимый фильм?'
  },
  {
    id: 'sofia',
    name: 'София',
    age: 25,
    city: 'Москва • 1 км от вас',
    bio: 'Занимаюсь йогой, читаю психологию и пеку лучшие круассаны. Давай знакомиться!',
    tags: ['🧘‍♀️ Йога', '📚 Книги', '🥐 Выпечка'],
    img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    autoReply: 'Привет! Рада познакомиться! Как проходит твой день?'
  },
  {
    id: 'victoria',
    name: 'Виктория',
    age: 24,
    city: 'Москва • 5 км от вас',
    bio: 'Маркетолог днем, меломан ночью. Люблю живые концерты и настольные игры.',
    tags: ['🎵 Музыка', '🎲 Настолки', '🐶 Собаки'],
    img: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=600&q=80',
    autoReply: 'Хей! Классные фото в профиле! Какую музыку слушаешь?'
  }
];

// Загрузка сохраненного состояния или создание начального (с Алисой из письма)
let state = JSON.parse(localStorage.getItem('vibe_state')) || {
  swipedIds: ['alisa'], // Алиса уже поставила лайк и написала
  matches: ['alisa'],
  chats: {
    alisa: [
      { sender: 'them', text: 'Привет! Увидела, что ты тоже любишь путешествия и кофе. Как проходит твой день? 😊' }
    ]
  }
};

let activeChatUserId = null;

function saveState() {
  localStorage.setItem('vibe_state', JSON.stringify(state));
  document.getElementById('stat-matches').innerText = state.matches.length;
}

// Переключение страниц
function switchPage(pageName) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  if (pageName === 'chat') {
    document.getElementById('chat-room').classList.add('active');
    document.getElementById('nav-matches').classList.add('active');
  } else {
    document.getElementById(`page-${pageName}`).classList.add('active');
    document.getElementById(`nav-${pageName}`).classList.add('active');
  }

  if (pageName === 'discover') renderCard();
  if (pageName === 'matches') renderMatches();
}

// Отрисовка текущей анкеты
function renderCard() {
  const container = document.getElementById('card-container');
  const actions = document.getElementById('action-buttons');
  const nextProfile = profiles.find(p => !state.swipedIds.includes(p.id));

  if (!nextProfile) {
    container.innerHTML = `
      <div style="text-align:center; padding: 80px 20px; background: #f9fafb; border-radius: 24px;">
        <div style="font-size: 50px; margin-bottom: 16px;">🎉</div>
        <h3>Анкеты закончились!</h3>
        <p style="color: #6b7280; font-size: 14px; margin-top: 8px;">Перейдите во вкладку «Чаты», чтобы пообщаться с теми, кто вам понравился.</p>
      </div>`;
    actions.style.display = 'none';
    return;
  }

  actions.style.display = 'flex';
  container.innerHTML = `
    <div class="card">
      <img src="${nextProfile.img}" alt="${nextProfile.name}">
      <div class="card-overlay">
        <div class="badge-online">● Онлайн</div>
        <h2>${nextProfile.name}, ${nextProfile.age}</h2>
        <p style="font-size: 13px; opacity: 0.85;">${nextProfile.city}</p>
        <p>${nextProfile.bio}</p>
        <div class="tags">
          ${nextProfile.tags.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
}

// Обработка лайка или пропуска
function swipe(action) {
  const currentProfile = profiles.find(p => !state.swipedIds.includes(p.id));
  if (!currentProfile) return;

  state.swipedIds.push(currentProfile.id);

  if (action === 'like') {
    state.matches.push(currentProfile.id);
    if (!state.chats[currentProfile.id]) {
      state.chats[currentProfile.id] = [
        { sender: 'them', text: currentProfile.autoReply }
      ];
    }
    showMatchModal(currentProfile);
  }

  saveState();
  renderCard();
}

// Окно взаимной симпатии
function showMatchModal(profile) {
  const modal = document.getElementById('match-modal');
  document.getElementById('match-text').innerText = `Вы и ${profile.name} понравились друг другу!`;
  document.getElementById('match-img').src = profile.img;
  document.getElementById('match-chat-btn').onclick = () => {
    closeMatchModal();
    openChat(profile.id);
  };
  modal.classList.add('show');
}

function closeMatchModal() {
  document.getElementById('match-modal').classList.remove('show');
}

// Список чатов
function renderMatches() {
  const list = document.getElementById('matches-list');
  if (state.matches.length === 0) {
    list.innerHTML = '<p style="color:#6b7280; text-align:center; margin-top:40px;">Пока нет взаимных симпатий. Поставьте лайк кому-нибудь!</p>';
    return;
  }

  list.innerHTML = state.matches.map(id => {
    const user = profiles.find(p => p.id === id);
    const history = state.chats[id] || [];
    const lastMsg = history.length ? history[history.length - 1].text : 'Начните общение!';
    return `
      <div class="chat-list-item" onclick="openChat('${user.id}')">
        <img src="${user.img}" alt="${user.name}">
        <div class="chat-info">
          <h4>${user.name}, ${user.age}</h4>
          <p>${lastMsg}</p>
        </div>
      </div>
    `;
  }).join('');
}

// Открытие переписки с конкретным человеком
function openChat(userId) {
  activeChatUserId = userId;
  const user = profiles.find(p => p.id === userId);
  if (!user) return;

  document.getElementById('chat-user-img').src = user.img;
  document.getElementById('chat-user-name').innerText = `${user.name}, ${user.age}`;
  
  renderMessages();
  switchPage('chat');
}

// Отрисовка сообщений
function renderMessages() {
  const box = document.getElementById('messages-box');
  const history = state.chats[activeChatUserId] || [];
  box.innerHTML = history.map(m => `
    <div class="msg ${m.sender}">${m.text}</div>
  `).join('');
  box.scrollTop = box.scrollHeight;
}

// Отправка сообщения и автоответ
function sendMessage() {
  const input = document.getElementById('msg-input');
  const text = input.value.trim();
  if (!text || !activeChatUserId) return;

  state.chats[activeChatUserId].push({ sender: 'me', text });
  input.value = '';
  saveState();
  renderMessages();

  // Имитация ответа собеседника через 1.2 секунды
  const currentTarget = activeChatUserId;
  setTimeout(() => {
    const replies = [
      'Звучит очень круто! Расскажи подробнее 😄',
      'Я как раз об этом думала! Может сходим выпить кофе на днях?',
      'Полностью с тобой согласна ❤️',
      'Ого, мне это очень близко! А чем ты увлекаешься в свободное время?'
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    state.chats[currentTarget].push({ sender: 'them', text: randomReply });
    saveState();
    if (activeChatUserId === currentTarget) renderMessages();
  }, 1200);
}

// Сброс для тестирования заново
function resetDemo() {
  localStorage.removeItem('vibe_state');
  location.href = 'index.html';
}

// Инициализация при загрузке страницы (проверка перехода из письма)
window.onload = () => {
  saveState();
  const urlParams = new URLSearchParams(window.location.search);
  const chatTarget = urlParams.get('chat');

  if (chatTarget && profiles.some(p => p.id === chatTarget)) {
    openChat(chatTarget);
  } else {
    renderCard();
  }
};
