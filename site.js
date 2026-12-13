const menu = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  navigation.classList.toggle('open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

const orb = document.querySelector('#orb');
const orbWord = document.querySelector('#orb-word');
const orbLayout = document.querySelector('#orb-layout');
const orbLabels = document.querySelector('#orb-labels');
const orbDots = [...orb.querySelectorAll('i')];
const orbStart = document.querySelector('#orb-start');
const orbEnd = document.querySelector('#orb-end');
const feed = document.querySelector('#feed');
const leads = document.querySelector('#leads');
const orbHint = document.querySelector('#orb-hint');
const orbStates = [
  ['—', '—', 'Три нажатия — и посмотрим, что под ней.'],
  ['Новый пост', '0', 'Публикация в ленте. Попробуйте ещё раз.'],
  ['+1 лайк', '0', 'А потом — тишина. Осталось одно нажатие.'],
];
let orbPresses = 0;

orb.addEventListener('click', () => {
  orbPresses = (orbPresses + 1) % 4;
  const finished = orbPresses === 3;
  orb.classList.toggle('done', finished);
  orbLayout.classList.toggle('complete', finished);
  orbLabels.hidden = !finished;
  orbWord.textContent = finished ? '4П' : 'ПОПРЁТ';
  orbStart.hidden = finished;
  orbEnd.hidden = !finished;
  orbDots.forEach((dot, index) => dot.classList.toggle('lit', index < orbPresses));
  const labels = ['Попробовать кнопку, три нажатия', 'Нажать второй раз', 'Нажать третий раз', 'Повторить эксперимент'];
  orb.setAttribute('aria-label', labels[orbPresses]);
  if (!finished) {
    [feed.textContent, leads.textContent, orbHint.textContent] = orbStates[orbPresses];
  }
});

const layers = [...document.querySelectorAll('#layers li')].reverse();
const layerButtons = [...document.querySelectorAll('#choices button')];
const layerStatus = document.querySelector('#layer-status');
const resetLayers = document.querySelector('#reset-layers');
const layerOrder = ['Фундамент', 'Смыслы', 'Система', 'Продажи'];
const buildPrompt = document.querySelector('#build-prompt');
const buildAnswer = document.querySelector('#build-answer');
let layerCount = 0;

layerButtons.forEach(button => button.addEventListener('click', () => {
  if (button.textContent !== layerOrder[layerCount]) {
    layerStatus.textContent = 'Попробуйте другой этап.';
    return;
  }
  const layer = layers[layerCount];
  layer.textContent = button.textContent;
  layer.classList.add('filled');
  layerCount += 1;
  button.disabled = true;
  resetLayers.hidden = false;
  const finished = layerCount === layerOrder.length;
  layerStatus.textContent = finished ? 'Готово! Вы собрали все этапы. Посмотрите пояснение рядом или ниже.' : 'Верно. Выберите следующий этап.';
  buildPrompt.hidden = finished;
  buildAnswer.hidden = !finished;
}));

resetLayers.addEventListener('click', () => {
  layerCount = 0;
  layers.forEach(layer => {
    layer.textContent = '';
    layer.classList.remove('filled');
  });
  layerButtons.forEach(button => { button.disabled = false; });
  layerStatus.textContent = 'Выберите этапы по порядку, начиная с нижней плашки.';
  buildPrompt.hidden = false;
  buildAnswer.hidden = true;
  resetLayers.hidden = true;
  layerButtons[0].focus();
});

const quizOptions = document.querySelector('#quiz-options');
const quizResult = document.querySelector('#quiz-result');
const quizAction = document.querySelector('#quiz-action');
const quizHints = [
  'П₁ · Привлечение. Начните с того, как новые люди узнают о вас.',
  'П₂ · Позиционирование. Сформулируйте, за чем клиенты идут именно к вам.',
  'П₃ · Продвижение. Выберите темы и форматы, в которых виден ваш опыт.',
  'П₄ · Продажи. Отработайте структуру встречи и предложение для клиента.',
];
quizOptions.addEventListener('change', () => {
  const selected = new Set([...quizOptions.querySelectorAll(':checked')].map(input => Number(input.value)));
  const messages = quizHints.filter((hint, index) => selected.has(index));
  const paragraphs = (messages.length ? messages : ['Отметьте хотя бы одно утверждение.']).map(message => {
    const paragraph = document.createElement('p');
    paragraph.textContent = message;
    return paragraph;
  });
  quizResult.replaceChildren(...paragraphs);
  quizAction.hidden = selected.size === 0;
});

const journeyTrack = document.querySelector('#journey-track');
const journeyControls = document.querySelector('.journey-controls');
const [previousStage, nextStage] = journeyControls.querySelectorAll('button');

function updateJourneyControls() {
  const maximum = journeyTrack.scrollWidth - journeyTrack.clientWidth;
  journeyControls.hidden = maximum < 2;
  previousStage.disabled = journeyTrack.scrollLeft < 2;
  nextStage.disabled = journeyTrack.scrollLeft >= maximum - 2;
}

journeyControls.addEventListener('click', event => {
  const button = event.target.closest('[data-journey]');
  if (!button) return;
  const [first, second] = journeyTrack.children;
  journeyTrack.scrollBy({ left: Number(button.dataset.journey) * (second.offsetLeft - first.offsetLeft) });
});
journeyTrack.addEventListener('scroll', updateJourneyControls, { passive: true });
new ResizeObserver(updateJourneyControls).observe(journeyTrack);
